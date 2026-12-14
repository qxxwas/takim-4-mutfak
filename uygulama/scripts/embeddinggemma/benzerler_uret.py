#!/usr/bin/env python3
"""EmbeddingGemma 2 ile 1000 tarifin her biri için en benzer 3 tarifi hesaplar.

Kullanım (uygulama klasöründe):  python scripts/embeddinggemma/benzerler_uret.py
Gerekenler: pip install -U sentence-transformers  (ücretsiz; model ~3 GB, ilk çalıştırmada indirilir)

Kılavuz gereği:
- Model: google/embeddinggemma-2 (Apache 2.0, Hugging Face'te kapısız)
- Float32 zorunlu: float16'da model hata vermeden bozuk vektör üretebilir.
- Belgeler prompt_name="Document" ile kodlanır; benzerlik model.similarity (kosinüs) ile hesaplanır.

Çıktılar:
- src/data/benzerler.json            (uygulamanın "Benzer Tarifler" bölümü bunu okur)
- src/data/benzerler-bilgi.json      (hangi yöntemle, ne zaman, kaç saniyede üretildiği)
- scripts/embeddinggemma/olcum.json  (eski malzeme-örtüşmesi yöntemiyle karşılaştırma)
Önceki (malzeme örtüşmesi / Jaccard) sonuç src/data/benzerler-jaccard.json olarak saklanır.
"""
import glob, json, os, platform, sys, time

KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
VERI = os.path.join(KOK, 'src', 'data')
MODEL_ADI = 'google/embeddinggemma-2'


def oku(p):
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def yaz(p, v):
    with open(p, 'w', encoding='utf-8') as f:
        json.dump(v, f, ensure_ascii=False, indent=1)


def main():
    t0 = time.time()
    import torch
    from sentence_transformers import SentenceTransformer

    tarifler = oku(os.path.join(VERI, 'tarifler.json'))['tarifler']
    katalog = {m['id']: m['ad'] for m in oku(os.path.join(VERI, 'malzemeler.json'))['malzemeler']}
    aciklama = {}
    for p in sorted(glob.glob(os.path.join(KOK, 'public', 'tarif-detay', '*.json'))):
        for tid, d in oku(p).items():
            aciklama[tid] = d.get('aciklama', '')

    TEMEL = {'M005', 'M006'}  # tuz ve karabiber her tarifte var; benzerliği bozmasın diye metne yazılmaz
    def metin(t):
        malz = ', '.join(katalog.get(m, m) for m, _ in t['m'] if m not in TEMEL)
        return f"title: {t['ad']} | text: {t['kategori']}, {t['mutfak']} mutfağı. Malzemeler: {malz}. {aciklama.get(t['id'], '')}".strip()

    metinler = [metin(t) for t in tarifler]
    ids = [t['id'] for t in tarifler]
    print(f'{len(ids)} tarif, örnek metin: {metinler[0][:160]}')

    t1 = time.time()
    model = SentenceTransformer(MODEL_ADI, model_kwargs={'torch_dtype': torch.float32})
    yukleme = time.time() - t1
    print(f'Model yüklendi: {MODEL_ADI} ({yukleme:.1f} sn)')

    t2 = time.time()
    emb = model.encode(metinler, batch_size=16, show_progress_bar=True, convert_to_tensor=True)
    kodlama = time.time() - t2
    if not torch.isfinite(emb).all():
        print('HATA: vektörlerde NaN/sonsuz değer var (float16 kullanılmış olabilir). Dosyalar yazılmadı.')
        sys.exit(1)
    benz = model.similarity(emb, emb)
    benz.fill_diagonal_(-1)
    en_iyi = torch.topk(benz, k=3, dim=1)
    sonuc = {ids[i]: [ids[j] for j in en_iyi.indices[i].tolist()] for i in range(len(ids))}
    skorlar = en_iyi.values.tolist()

    # Eski yöntemle karşılaştırma
    eski_yol = os.path.join(VERI, 'benzerler.json')
    eski = oku(eski_yol)
    bilgi_yol = os.path.join(VERI, 'benzerler-bilgi.json')
    eski_yontem = oku(bilgi_yol).get('yontem') if os.path.exists(bilgi_yol) else 'malzeme örtüşmesi (Jaccard) + kategori/mutfak bonusu'
    if 'EmbeddingGemma' not in str(eski_yontem):
        yaz(os.path.join(VERI, 'benzerler-jaccard.json'), eski)
        eski_ref = eski
    else:
        jy = os.path.join(VERI, 'benzerler-jaccard.json')
        eski_ref = oku(jy) if os.path.exists(jy) else {}
    tur = {t['id']: t['kategori'] for t in tarifler}
    def ayni_tur_orani(s):
        toplam = sum(len(v) for v in s.values())
        return round(sum(1 for k, v in s.items() for x in v if tur.get(x) == tur.get(k)) / max(1, toplam), 4)
    ortak = [len(set(sonuc[k]) & set(eski_ref.get(k, []))) for k in ids]
    olcum = {
        'tarih': time.strftime('%Y-%m-%d %H:%M'),
        'tarif_sayisi': len(ids),
        'model_yukleme_sn': round(yukleme, 2),
        'kodlama_sn': round(kodlama, 2),
        'tarif_basina_ms': round(kodlama / len(ids) * 1000, 2),
        'ortalama_en_yakin_kosinus': round(sum(s[0] for s in skorlar) / len(skorlar), 4),
        'ayni_tur_orani_embeddinggemma': ayni_tur_orani(sonuc),
        'ayni_tur_orani_jaccard': ayni_tur_orani(eski_ref) if eski_ref else None,
        'jaccard_ile_ortak_ortalama_3te': round(sum(ortak) / len(ortak), 3) if eski_ref else None,
        'jaccard_ile_hic_ortak_olmayan': sum(1 for o in ortak if o == 0) if eski_ref else None,
        'ornekler': {ids[i]: {'ad': tarifler[i]['ad'], 'embeddinggemma': [next(t['ad'] for t in tarifler if t['id'] == x) for x in sonuc[ids[i]]],
                              'jaccard': [next((t['ad'] for t in tarifler if t['id'] == x), x) for x in eski_ref.get(ids[i], [])]} for i in (0, 4, 9, 120, 501, 700, 999)},
        'ortam': {'python': platform.python_version(), 'torch': torch.__version__, 'cihaz': str(emb.device), 'dtype': str(emb.dtype)},
    }
    yaz(eski_yol, sonuc)
    yaz(bilgi_yol, {'yontem': 'EmbeddingGemma 2 anlamsal benzerlik', 'model': MODEL_ADI, 'dtype': 'float32', 'uretildi': olcum['tarih'], 'tarif_sayisi': len(ids),
                    'metin': 'title: ad | text: tür, mutfak, malzemeler (tuz/karabiber hariç), açıklama', 'betik': 'scripts/embeddinggemma/benzerler_uret.py'})
    yaz(os.path.join(KOK, 'scripts', 'embeddinggemma', 'olcum.json'), olcum)
    print(json.dumps({k: v for k, v in olcum.items() if k != 'ornekler'}, ensure_ascii=False, indent=1))
    print(f'TAMAM: {len(sonuc)} tarif, toplam {time.time() - t0:.1f} sn')


if __name__ == '__main__':
    main()
