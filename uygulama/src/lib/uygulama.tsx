// Uygulama durumu: stok, hareketler, fiyatlar (Migros + manuel), favoriler, satış fiyatları, tema, alışveriş seçimi.
// Tüm ekranlar aynı kaynağı kullanır; böylece bir ekrandaki değişiklik diğerlerinde anında görünür.
import { createContext, startTransition, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Text, View, useColorScheme, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import veriJson from '../data/veri.json';
import { ornekStok } from './ornekStok';
import { RENKLER_ACIK, RENKLER_KOYU, YAZI, type Renkler } from './tema';
import { manuelBirlestir, manuelNormalize, type FiyatHaritasi, type ManuelFiyat } from './fiyatMotoru';
import {
  stokDegistir, stokNormalize, tarifPisir, israfRiski, stokSeviye, sktDurum,
  type Hareket, type HareketTuru, type StokKaydi, type IsrafRiski,
} from './stokIslem';
import { KATALOG, KATALOG_DONUSUM, TARIF_LISTESI, type Tarif } from './tarifVeri';
import type { AlisverisSecimi } from './alisveris';

export const ANAHTAR = {
  stok: 'mutfak_stok_v1',
  hareket: 'mutfak_hareket_v1',
  manuel: 'mutfak_manuel_v1',
  favori: 'mutfak_fav_v1',
  satis: 'mutfak_satis_v1',
  tema: 'mutfak_tema_v1',
  liste: 'mutfak_liste_v1',
  fiyatOnbellek: 'mutfak_fiyat_onbellek_v1',
};
const YENILEME_MS = 60 * 60 * 1000;
const API = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

/** 100 tariflik arşiv (tek kaynak: src/lib/tarifVeri.ts) */
export const TARIFLER: Tarif[] = TARIF_LISTESI;
/** Malzeme kategorileri: önce katalog, sonra stok listesi (kullanıcının eklediği eski kayıtlar için) */
export const KATEGORI_BY_ID: Record<string, string> = {
  ...Object.fromEntries((veriJson.stok as { malzemeId: string; kategori: string }[]).map((s) => [s.malzemeId, s.kategori])),
  ...Object.fromEntries(KATALOG.map((m) => [m.id, m.kategori])),
};
/** Malzeme kimliği -> görünen ad (katalog + stok + tarifler) */
export const MALZEME_ADLARI: Record<string, string> = (() => {
  const h: Record<string, string> = {};
  for (const m of KATALOG) h[m.id] = m.ad;
  for (const s of veriJson.stok as { malzemeId: string; malzeme: string }[]) h[s.malzemeId] ??= s.malzeme;
  for (const t of TARIFLER) for (const m of t.malzemeler) h[m.malzemeId] ??= m.ad;
  return h;
})();

export type TemaTercihi = 'sistem' | 'acik' | 'koyu';
export interface FiyatDurumBilgisi {
  yukleniyor: boolean;
  hata: string | null;
  sonGuncelleme: string | null;
  sonDeneme: string | null;
  bayat: boolean;
  eslesmeSayisi: number;
  /** Veri yerel önbellekten mi geliyor (ağ/sunucu yanıtı alınamadı)? */
  onbellekten: boolean;
  mesaj: string | null;
}
export type BildirimTuru = 'bilgi' | 'basari' | 'uyari' | 'hata';
export interface Uyari { id: string; tur: 'skt' | 'kritik'; metin: string; seviye: 'uyari' | 'hata' }

interface Baglam {
  hazir: boolean;
  R: Renkler;
  koyu: boolean;
  temaTercihi: TemaTercihi;
  temaDegistir: (t: TemaTercihi) => void;

  stok: StokKaydi[];
  hareketler: Hareket[];
  stokKaydet: (yeni: StokKaydi[], hareket?: Hareket[]) => Promise<void>;
  stokMiktarDegistir: (malzemeId: string, deltaKg: number, tur: HareketTuru, not?: string) => Promise<void>;
  tarifPisirOnayla: (tarifId: string, porsiyon: number) => Promise<{ yetmeyen: { ad: string; eksikGram: number }[] } | null>;

  migrosFiyatlar: FiyatHaritasi;
  fiyatlar: FiyatHaritasi; // Migros + manuel birleşik
  manuel: ManuelFiyat[];
  /** Manuel fiyat: "fiyat TL / miktar birim" (+ isteğe bağlı bölge ve Migros sayfası) */
  manuelKaydet: (malzemeId: string, kayit: Omit<ManuelFiyat, 'malzemeId' | 'girildi' | 'kgFiyat'>) => Promise<void>;
  manuelSil: (malzemeId: string) => Promise<void>;
  fiyatDurum: FiyatDurumBilgisi;
  fiyatYenile: () => Promise<void>;

  favoriler: string[];
  favoriDegistir: (id: string) => Promise<void>;
  satisFiyatlari: Record<string, number>;
  satisKaydet: (tarifId: string, fiyat: number | null) => Promise<void>;
  secimler: AlisverisSecimi[];
  secimlerKaydet: (s: AlisverisSecimi[]) => Promise<void>;

  uyarilar: Uyari[];
  israf: IsrafRiski[];
  bildir: (metin: string, tur?: BildirimTuru) => void;
}

const Ctx = createContext<Baglam | null>(null);
export function useUygulama(): Baglam {
  const c = useContext(Ctx);
  if (!c) throw new Error('UygulamaSaglayici bulunamadı');
  return c;
}
export const useRenkler = (): Renkler => useUygulama().R;

async function oku<T>(anahtar: string, varsayilan: T): Promise<T> {
  try {
    const v = await AsyncStorage.getItem(anahtar);
    return v ? (JSON.parse(v) as T) : varsayilan;
  } catch {
    return varsayilan;
  }
}
const yaz = (anahtar: string, v: unknown) => AsyncStorage.setItem(anahtar, JSON.stringify(v)).catch(() => {});

export function UygulamaSaglayici({ children }: { children: ReactNode }) {
  const sistemTema = useColorScheme();
  const [hazir, setHazir] = useState(false);
  const [temaTercihi, setTemaTercihi] = useState<TemaTercihi>('acik');
  const [stok, setStok] = useState<StokKaydi[]>([]);
  const [hareketler, setHareketler] = useState<Hareket[]>([]);
  const [manuel, setManuel] = useState<ManuelFiyat[]>([]);
  const [favoriler, setFavoriler] = useState<string[]>([]);
  const [satisFiyatlari, setSatis] = useState<Record<string, number>>({});
  const [secimler, setSecimler] = useState<AlisverisSecimi[]>([]);
  const [migros, setMigros] = useState<FiyatHaritasi>({});
  const [fiyatDurum, setFiyatDurum] = useState<FiyatDurumBilgisi>({
    yukleniyor: true, hata: null, sonGuncelleme: null, sonDeneme: null, bayat: false, eslesmeSayisi: 0, onbellekten: false, mesaj: null,
  });
  const [toast, setToast] = useState<{ metin: string; tur: BildirimTuru } | null>(null);
  const toastOpa = useRef(new Animated.Value(0)).current;
  const toastZaman = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Eşzamanlı güncellemelerde (ör. tarif pişirme) en güncel değerleri okumak için
  const stokRef = useRef<StokKaydi[]>([]);
  const hareketRef = useRef<Hareket[]>([]);
  stokRef.current = stok;
  hareketRef.current = hareketler;

  // Web'de statik çıktı (SSG) açık temayla üretilir. İlk istemci render'ı da aynı olmalıdır; aksi halde React hydration
  // sırasında farklı stil özniteliklerini düzeltmez ve alt menü gibi bileşenler koyu temada açık kalır.
  // Bu yüzden web'de tema, kayıtlı tercih okunduktan (hazir) sonra uygulanır.
  const temaUygulanabilir = Platform.OS !== 'web' || hazir;
  const koyu = temaUygulanabilir && (temaTercihi === 'koyu' || (temaTercihi === 'sistem' && sistemTema === 'dark'));
  const R = koyu ? RENKLER_KOYU : RENKLER_ACIK;

  // Web: tarayıcının kendi çizdiği parçalar (kaydırma çubuğu, form kontrolleri, sayfa zemini) da temaya uysun.
  // Koyu temada beyaz kaydırma çubuğu görünmesinin nedeni buydu; CSS kuralları +html.tsx içinde [data-tema] seçicisine bağlıdır.
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const kok = document.documentElement;
    kok.dataset.tema = koyu ? 'koyu' : 'acik';
    kok.style.colorScheme = koyu ? 'dark' : 'light';
    kok.style.backgroundColor = R.arkaplan;
    document.body.style.backgroundColor = R.arkaplan;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', R.arkaplan);
  }, [koyu, R.arkaplan]);

  const bildir = useCallback((metin: string, tur: BildirimTuru = 'bilgi') => {
    setToast({ metin, tur });
    toastOpa.setValue(0);
    Animated.timing(toastOpa, { toValue: 1, duration: 180, useNativeDriver: Platform.OS !== 'web' }).start();
    if (toastZaman.current) clearTimeout(toastZaman.current);
    toastZaman.current = setTimeout(() => {
      Animated.timing(toastOpa, { toValue: 0, duration: 220, useNativeDriver: Platform.OS !== 'web' }).start(() => setToast(null));
    }, 3200);
  }, [toastOpa]);

  // ── Açılışta yerel verileri yükle ──
  useEffect(() => {
    (async () => {
      const [t, hamStok, h, m, f, s, l] = await Promise.all([
        oku<TemaTercihi>(ANAHTAR.tema, 'acik'),
        oku<unknown>(ANAHTAR.stok, null),
        oku<Hareket[]>(ANAHTAR.hareket, []),
        oku<ManuelFiyat[]>(ANAHTAR.manuel, []),
        oku<string[]>(ANAHTAR.favori, []),
        oku<Record<string, number>>(ANAHTAR.satis, {}),
        oku<AlisverisSecimi[]>(ANAHTAR.liste, []),
      ]);
      // Kayıtlı stok varsa ona dokunulmaz (yalnızca eski sürümden kalan sentetik fiyat alanı ayıklanır).
      let s0: StokKaydi[];
      if (hamStok === null) {
        // İlk açılış: örnek stok, son kullanma tarihleri bugüne taşınarak yüklenir (kayıtlı stok varsa dokunulmaz).
        s0 = stokNormalize(ornekStok());
        await yaz(ANAHTAR.stok, s0);
      } else {
        s0 = stokNormalize(hamStok);
        if (JSON.stringify(hamStok).includes('"kg_fiyat"')) await yaz(ANAHTAR.stok, s0);
      }
      // Tüm durum tek bir geçiş (transition) içinde uygulanır: sayfa henüz hidrasyon aşamasındayken gelen bağlam güncellemesi
      // React'in "Suspense sınırı hidrasyondan önce güncellendi" (#421) hatasına yol açıp sayfayı istemcide yeniden çizdirmesin.
      startTransition(() => {
        setTemaTercihi(t === 'koyu' || t === 'sistem' ? t : 'acik');
        setStok(s0);
        setHareketler(Array.isArray(h) ? h : []);
        setManuel(Array.isArray(m) ? m.filter((x) => x && manuelNormalize(x) !== null) : []);
        setFavoriler(Array.isArray(f) ? f : []);
        setSatis(s && typeof s === 'object' ? s : {});
        setSecimler(Array.isArray(l) ? l : []);
        setHazir(true);
      });
    })();
  }, []);

  // ── Fiyatlar: sunucu önbelleği (Migros) -> yerel önbellek ──
  const yenileniyor = useRef(false);
  const fiyatYenile = useCallback(async () => {
    if (yenileniyor.current) return;
    yenileniyor.current = true;
    // Açılışta durum zaten "yükleniyor"dur: aynı nesne döndürülürse bağlam değişmez (hidrasyon sırasında gereksiz güncelleme olmaz).
    setFiyatDurum((d) => (d.yukleniyor ? d : { ...d, yukleniyor: true }));
    try {
      const r = await fetch(`${API}/api/fiyat`, { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = await r.json();
      if (!j || typeof j.fiyatlar !== 'object') throw new Error('Geçersiz yanıt');
      startTransition(() => {
        setMigros(j.fiyatlar as FiyatHaritasi);
        setFiyatDurum({
          yukleniyor: false, hata: null, sonGuncelleme: j.sonGuncelleme ?? null, sonDeneme: j.sonDeneme ?? null,
          bayat: !!j.bayat, eslesmeSayisi: j.eslesmeSayisi ?? 0, onbellekten: false, mesaj: j.mesaj ?? null,
        });
      });
      yaz(ANAHTAR.fiyatOnbellek, { veri: j, alindi: new Date().toISOString() });
    } catch {
      const o = await oku<{ veri?: { fiyatlar?: FiyatHaritasi; sonGuncelleme?: string | null; eslesmeSayisi?: number }; alindi?: string } | null>(ANAHTAR.fiyatOnbellek, null);
      startTransition(() => {
        if (o?.veri?.fiyatlar) {
          setMigros(o.veri.fiyatlar);
          setFiyatDurum({
            yukleniyor: false, hata: 'Sunucuya ulaşılamadı; son doğrulanan fiyatlar gösteriliyor.', sonGuncelleme: o.veri.sonGuncelleme ?? null,
            sonDeneme: o.alindi ?? null, bayat: true, eslesmeSayisi: o.veri.eslesmeSayisi ?? 0, onbellekten: true, mesaj: null,
          });
        } else {
          setMigros({});
          setFiyatDurum({
            yukleniyor: false, hata: 'Fiyat bilgisi alınamadı. Migros fiyatlarına şu an ulaşılamıyor; manuel fiyat girebilirsiniz.',
            sonGuncelleme: null, sonDeneme: null, bayat: true, eslesmeSayisi: 0, onbellekten: false, mesaj: null,
          });
        }
      });
    } finally {
      yenileniyor.current = false;
    }
  }, []);
  useEffect(() => {
    fiyatYenile();
    const t = setInterval(fiyatYenile, YENILEME_MS);
    return () => clearInterval(t);
  }, [fiyatYenile]);

  const fiyatlar = useMemo(() => manuelBirlestir(migros, manuel, KATALOG_DONUSUM), [migros, manuel]);

  // ── Stok ──
  const stokKaydet = useCallback(async (yeni: StokKaydi[], hareket: Hareket[] = []) => {
    stokRef.current = yeni;
    setStok(yeni);
    await yaz(ANAHTAR.stok, yeni);
    if (hareket.length) {
      const hh = [...hareket.reverse(), ...hareketRef.current].slice(0, 500);
      hareketRef.current = hh;
      setHareketler(hh);
      await yaz(ANAHTAR.hareket, hh);
    }
  }, []);

  const stokMiktarDegistir = useCallback(
    async (malzemeId: string, deltaKg: number, tur: HareketTuru, not?: string) => {
      const r = stokDegistir(stokRef.current, malzemeId, deltaKg, tur, not);
      if (r.hareket) await stokKaydet(r.stok, [r.hareket]);
    },
    [stokKaydet]
  );

  const tarifPisirOnayla = useCallback(
    async (tarifId: string, porsiyon: number) => {
      const t = TARIFLER.find((x) => x.id === tarifId);
      if (!t) return null;
      const r = tarifPisir(stokRef.current, t, porsiyon);
      await stokKaydet(r.stok, r.hareketler);
      return { yetmeyen: r.yetmeyen };
    },
    [stokKaydet]
  );

  // ── Manuel fiyat / favori / satış / liste / tema ──
  const manuelKaydet = useCallback(async (malzemeId: string, kayit: Omit<ManuelFiyat, 'malzemeId' | 'girildi' | 'kgFiyat'>) => {
    const girdi: ManuelFiyat = { malzemeId, ...kayit, girildi: new Date().toISOString() };
    if (!manuelNormalize(girdi)) return;
    setManuel((onceki) => {
      const yeni = [...onceki.filter((x) => x.malzemeId !== malzemeId), girdi];
      yaz(ANAHTAR.manuel, yeni);
      return yeni;
    });
  }, []);
  const manuelSil = useCallback(async (malzemeId: string) => {
    setManuel((onceki) => {
      const yeni = onceki.filter((x) => x.malzemeId !== malzemeId);
      yaz(ANAHTAR.manuel, yeni);
      return yeni;
    });
  }, []);
  const favoriDegistir = useCallback(async (id: string) => {
    setFavoriler((o) => {
      const yeni = o.includes(id) ? o.filter((x) => x !== id) : [...o, id];
      yaz(ANAHTAR.favori, yeni);
      return yeni;
    });
  }, []);
  const satisKaydet = useCallback(async (tarifId: string, fiyat: number | null) => {
    setSatis((o) => {
      const yeni = { ...o };
      if (fiyat && fiyat > 0) yeni[tarifId] = fiyat;
      else delete yeni[tarifId];
      yaz(ANAHTAR.satis, yeni);
      return yeni;
    });
  }, []);
  const secimlerKaydet = useCallback(async (s: AlisverisSecimi[]) => {
    setSecimler(s);
    await yaz(ANAHTAR.liste, s);
  }, []);
  const temaDegistir = useCallback((t: TemaTercihi) => {
    setTemaTercihi(t);
    yaz(ANAHTAR.tema, t);
  }, []);

  // ── Uyarılar (SKT + kritik stok), tamamı gerçek stok verisinden ──
  const israf = useMemo(() => israfRiski(stok, TARIFLER, fiyatlar, new Date(), 5), [stok, fiyatlar]);
  const uyarilar = useMemo<Uyari[]>(() => {
    const u: Uyari[] = [];
    const bugun = new Date();
    for (const s of stok) {
      const d = sktDurum(s.son_kullanma, bugun, 3);
      if (s.miktar_kg > 0 && d.durum === 'gecmis') u.push({ id: `skt-${s.malzemeId}`, tur: 'skt', metin: `${s.malzeme}: son kullanma tarihi geçti`, seviye: 'hata' });
      else if (s.miktar_kg > 0 && (d.durum === 'bugun' || d.durum === 'yakin'))
        u.push({ id: `skt-${s.malzemeId}`, tur: 'skt', metin: `${s.malzeme}: son kullanmaya ${d.gun === 0 ? 'bugün' : `${d.gun} gün`} kaldı`, seviye: 'uyari' });
      const sv = stokSeviye(s);
      if (sv === 'kritik' || sv === 'tukendi') u.push({ id: `kritik-${s.malzemeId}`, tur: 'kritik', metin: `${s.malzeme}: ${sv === 'tukendi' ? 'tükendi' : 'kritik seviyede'}`, seviye: sv === 'tukendi' ? 'hata' : 'uyari' });
    }
    return u;
  }, [stok]);

  const deger = useMemo<Baglam>(
    () => ({
      hazir, R, koyu, temaTercihi, temaDegistir,
      stok, hareketler, stokKaydet, stokMiktarDegistir, tarifPisirOnayla,
      migrosFiyatlar: migros, fiyatlar, manuel, manuelKaydet, manuelSil, fiyatDurum, fiyatYenile,
      favoriler, favoriDegistir, satisFiyatlari, satisKaydet, secimler, secimlerKaydet,
      uyarilar, israf, bildir,
    }),
    [hazir, R, koyu, temaTercihi, temaDegistir, stok, hareketler, stokKaydet, stokMiktarDegistir, tarifPisirOnayla, migros, fiyatlar, manuel,
      manuelKaydet, manuelSil, fiyatDurum, fiyatYenile, favoriler, favoriDegistir, satisFiyatlari, satisKaydet, secimler, secimlerKaydet, uyarilar, israf, bildir]
  );

  const toastRenk = toast?.tur === 'hata' ? R.hataBg : toast?.tur === 'uyari' ? R.uyariBg : toast?.tur === 'basari' ? R.basariBg : R.yuzey;
  const toastYazi = toast?.tur === 'hata' ? R.hataMetin : toast?.tur === 'uyari' ? R.uyariMetin : toast?.tur === 'basari' ? R.basari : R.metin;

  return (
    <Ctx.Provider value={deger}>
      <View style={{ flex: 1, backgroundColor: R.arkaplan }}>
        {children}
        {toast ? (
          <Animated.View
            pointerEvents="none"
            accessibilityLiveRegion="polite"
            style={{
              position: 'absolute', left: 16, right: 16, bottom: 104, alignSelf: 'center', maxWidth: 480, marginHorizontal: 'auto',
              backgroundColor: toastRenk, borderColor: R.tan, borderWidth: 1, borderRadius: 999, paddingVertical: 12, paddingHorizontal: 20,
              opacity: toastOpa, transform: [{ translateY: toastOpa.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
              shadowColor: '#14281D', shadowOpacity: 0.18, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8,
            }}
          >
            <Text style={{ color: toastYazi, fontSize: 14, fontWeight: '700', textAlign: 'center', fontFamily: YAZI.govde }}>{toast.metin}</Text>
          </Animated.View>
        ) : null}
      </View>
    </Ctx.Provider>
  );
}
