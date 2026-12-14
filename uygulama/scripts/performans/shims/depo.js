const m = new Map(Object.entries(globalThis.__DEPO_TOHUM__ || {}));
export default { getItem: async (k) => (m.has(k) ? m.get(k) : null), setItem: async (k, v) => { m.set(k, v); }, removeItem: async (k) => { m.delete(k); }, multiGet: async (ks) => ks.map((k) => [k, m.get(k) ?? null]), clear: async () => m.clear() };
