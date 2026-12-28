/* 保存先：この端末の中だけ（IndexedDB）。約束事は store-README.md */
(() => {
const plain = o => JSON.parse(JSON.stringify(o));
async function localDB() {
  const idb = await new Promise((ok, no) => { const r = indexedDB.open('zaiko', 1); r.onupgradeneeded = () => r.result.createObjectStore('d'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const D = new Map(), L = new Set(), ch = 'BroadcastChannel' in window ? new BroadcastChannel('zaiko') : null;
  const load = () => new Promise((ok, no) => { const t = idb.transaction('d').objectStore('d'), k = t.getAllKeys(), v = t.getAll(); v.onsuccess = () => { D.clear(); k.result.forEach((x, i) => D.set(x, v.result[i])); ok(); }; v.onerror = () => no(v.error); });
  const fire = () => L.forEach(f => f());
  const put = (p, d) => new Promise((ok, no) => { const t = idb.transaction('d', 'readwrite'), s = t.objectStore('d'); d === null ? s.delete(p) : s.put(d, p); t.oncomplete = () => { d === null ? D.delete(p) : D.set(p, d); fire(); ch?.postMessage(1); ok(); }; t.onerror = t.onabort = () => no({ say: 'この端末に保存できませんでした。空き容量を確認してください。' }); });
  await load(); if (ch) ch.onmessage = async () => { await load(); fire(); };
  navigator.storage?.persist?.().catch(() => {});
  const isO = v => v && typeof v === 'object' && !Array.isArray(v);
  const merge = (a, b) => { const o = { ...a }; for (const k in b) o[k] = isO(b[k]) && isO(o[k]) ? merge(o[k], b[k]) : b[k]; return o; };
  const snap = p => ({ id: p.split('/').pop(), exists: D.has(p), data: () => D.get(p), metadata: { fromCache: false } });
  const sub = f => { L.add(f); f(); return () => L.delete(f); };
  const doc = p => ({ id: p.split('/').pop(), get: async () => snap(p), set: d => put(p, plain(d)), delete: () => put(p, null), update: d => put(p, merge(D.get(p) || {}, plain(d))), onSnapshot: cb => sub(() => cb(snap(p))) });
  const col = (c, w = [], o = null, n = 1e9) => {
    const run = () => { let a = [...D.keys()].filter(k => k.startsWith(c + '/')).map(snap).filter(s => w.every(([f, op, v]) => op === '<' ? s.data()[f] < v : s.data()[f] === v)); if (o) a.sort((x, y) => (x.data()[o[0]] < y.data()[o[0]] ? -1 : 1) * (o[1] === 'desc' ? -1 : 1)); a = a.slice(0, n); return { docs: a, empty: !a.length, size: a.length, metadata: { fromCache: false } }; };
    return { doc: id => doc(c + '/' + (id || crypto.randomUUID())), where: (...x) => col(c, [...w, x], o, n), orderBy: (...x) => col(c, w, x, n), limit: x => col(c, w, o, x), get: async () => run(), onSnapshot: cb => sub(() => cb(run())) };
  };
  let q = Promise.resolve();
  const transact = (p, fn) => { const r = q.then(async () => { await load(); const d = D.get(p); if (!d?.name) throw { say: 'この材料は削除されています。' }; const u = fn(plain(d)); await doc(p).update(u); return { ...d, ...u }; }); q = r.catch(() => {}); return r; };
  return { doc, collection: c => col(c), transact };
}
(window.ZAIKO_STORES ??= {}).local = { label: 'この端末の中だけ。ほかの端末とは共有されません', short: 'この端末だけに保存', shared: false, open: localDB };
})();
