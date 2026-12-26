// app.json'a ek olarak GitHub Pages alt dizin yolunu (baseUrl) derleme sırasında ortam değişkeninden alır.
//   PAGES_BASE_URL=/takim-4-mutfak/app npx expo export --platform web
// Boşsa (yerel geliştirme, mobil derlemeler) baseUrl kullanılmaz.
module.exports = ({ config }) => {
  const taban = (process.env.PAGES_BASE_URL ?? '').trim();
  if (!taban) return config;
  return { ...config, experiments: { ...(config.experiments ?? {}), baseUrl: taban } };
};
