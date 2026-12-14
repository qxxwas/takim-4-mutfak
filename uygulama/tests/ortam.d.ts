// Yalnızca test derlemesi (tsconfig.test.json) için: sunucu kodundaki process.env kullanımının türü.
// (Test derlemesi "types": [] ile çalışır; böylece makinede @types/node olsa da olmasa da aynı sonucu verir.)
declare const process: { env: Record<string, string | undefined> };
