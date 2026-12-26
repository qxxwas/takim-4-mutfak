import { ScrollViewStyleReset } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

// Ionicons yazı tipi derleme sonrası dist/fonts/Ionicons.ttf olarak kopyalanır (URL'deki %40 sorununu önler).
// GitHub Pages alt dizininde (ör. /takim-4-mutfak/app/) çalışması için adres, expo-router'ın baseUrl'ine göre kurulur.
const TABAN = (process.env.EXPO_BASE_URL ?? '').replace(/\/$/, '');
const IONICONS_FONT_PATH = `${TABAN}/fonts/Ionicons.ttf`;

// Fraunces (V2 vitrin gösterim başlıkları) + Bricolage Grotesque (başlık) + Instrument Serif (vurgu) + Manrope (gövde). Yüklenemezse tema.ts'deki yedek yazı tiplerine düşer.
const YAZI_TIPLERI = 'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..700;1,9..144,300..600&family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Instrument+Serif:ital@0;1&family=Manrope:wght@400..800&display=swap';

const css = `
  @font-face {
    font-family: 'Ionicons';
    src: url('${IONICONS_FONT_PATH}') format('truetype');
    font-weight: normal;
    font-style: normal;
    font-display: block;
  }
  html, body { background: #F6F2EA; overflow-x: hidden; }
  body { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; text-rendering: optimizeLegibility; }
  #root { overflow-x: hidden; }
  input, textarea { font-family: inherit; }
  ::selection { background: #E2552B; color: #FFFFFF; }
  /* Kaydırma çubukları temaya uyar (uygulama, html[data-tema] özniteliğini tema tercihine göre ayarlar). */
  html { color-scheme: light; scrollbar-color: #CBBFAA transparent; }
  html[data-tema='koyu'] { color-scheme: dark; scrollbar-color: #4A443C #121110; background: #121110; }
  html[data-tema='koyu'] body { background: #121110; }
  ::-webkit-scrollbar { width: 10px; height: 10px; }
  ::-webkit-scrollbar-track { background: transparent; }
  ::-webkit-scrollbar-thumb { background: #CBBFAA; border-radius: 8px; border: 2px solid #F6F2EA; }
  html[data-tema='koyu'] ::-webkit-scrollbar-track { background: #121110; }
  html[data-tema='koyu'] ::-webkit-scrollbar-thumb { background: #4A443C; border-color: #121110; }
  ::-webkit-scrollbar-corner { background: transparent; }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
  }
`;

export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="tr">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta name="viewport" content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover" />
        <meta name="theme-color" content="#F6F2EA" />
        <meta name="description" content="Elindeki malzemeleri seç, yapay zekâ sana uygun tarifleri bulsun. Gerçek Migros fiyatlarıyla maliyet, stok ve alışveriş listesi." />
        <title>Mutfakta Ne Var?</title>
        <ScrollViewStyleReset />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={YAZI_TIPLERI} />
        {/* Ionicons preloaded so icons render on first paint, not after JS hydration */}
        <link rel="preload" as="font" type="font/ttf" href={IONICONS_FONT_PATH} crossOrigin="anonymous" />
        <style dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
