// İsteğe bağlı render ölçümü (yalnızca web, yalnızca adres çubuğunda ?profil=1 varken).
// React'in <Profiler> bileşeniyle her bölümün kaç kez ve ne kadar sürede çizildiğini toplar ve konsola tablo olarak yazar.
// Ölçüm kapalıyken çocukları olduğu gibi döndürür; davranışı ve görünümü değiştirmez.
// Not: React, production derlemesinde Profiler sürelerini bildirmez; ölçüm geliştirme modunda (npm run web) yapılmalıdır.
import { Profiler, type ReactNode } from 'react';
import { Platform } from 'react-native';

const ACIK = Platform.OS === 'web' && typeof window !== 'undefined' && /[?&]profil=1\b/.test(window.location?.search ?? '');

type Kayit = { render: number; toplamMs: number; enUzunMs: number };
const kayitlar: Record<string, Kayit> = {};
let zamanlayici: ReturnType<typeof setTimeout> | null = null;

function yaz() {
  zamanlayici = null;
  const tablo = Object.fromEntries(
    Object.entries(kayitlar).map(([k, v]) => [k, { render: v.render, 'toplam ms': +v.toplamMs.toFixed(1), 'en uzun ms': +v.enUzunMs.toFixed(1) }])
  );
  // eslint-disable-next-line no-console
  console.table(tablo);
}

function onRender(id: string, _faz: string, gercekSure: number) {
  const k = (kayitlar[id] ??= { render: 0, toplamMs: 0, enUzunMs: 0 });
  k.render++;
  k.toplamMs += gercekSure;
  k.enUzunMs = Math.max(k.enUzunMs, gercekSure);
  if (!zamanlayici) zamanlayici = setTimeout(yaz, 1500);
}

if (ACIK && typeof window !== 'undefined') {
  (window as unknown as { mutfakProfil: unknown }).mutfakProfil = {
    kayitlar,
    sifirla: () => Object.keys(kayitlar).forEach((k) => delete kayitlar[k]),
    yaz,
  };
}

/** Bölümü ölçer (?profil=1 ile). Kapalıyken yalnızca çocukları döndürür. */
export function Olcum({ id, children }: { id: string; children: ReactNode }) {
  if (!ACIK) return <>{children}</>;
  return (
    <Profiler id={id} onRender={onRender}>
      {children}
    </Profiler>
  );
}
