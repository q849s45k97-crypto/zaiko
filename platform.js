/* 保存先の選択と、端末ごとの機能。
   アプリ本体（index.html）は保存先の種類を知らず、window.claude.use("db") で渡されたものだけを使う。
   保存先を変えるときは store-名前.js を足し、config.js の store を書き換える（store-README.md） */
(() => {
const conf = { store: 'local', ...(window.ZAIKO_CONFIG || {}) };
const addScript = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
window.ZAIKO = { addScript };
const name = /^[a-z0-9-]+$/.test(conf.store) ? conf.store : 'local';
const NEED = ['doc', 'collection', 'transact'];
let drv = null, dbp;
async function openStore() {
  await addScript('store-' + name + '.js');
  drv = window.ZAIKO_STORES?.[name];
  if (!drv) throw new Error('store-' + name + '.js に ' + name + ' がありません');
  const opt = conf[name];
  if (drv.shared && !opt) throw new Error('config.js に ' + name + ' の設定がありません');
  window.dispatchEvent(new Event('zaiko-store'));
  const db = await drv.open(opt), miss = NEED.filter(k => typeof db?.[k] !== 'function');
  if (miss.length) throw new Error('store-' + name + '.js に足りない機能: ' + miss.join(', '));
  return db;
}
const getDB = () => dbp ??= openStore().catch(e => { console.error(e); return null; });
const downloads = { async save({ filename, data }) {
  const blob = data instanceof Blob ? data : new Blob([data]), f = new File([blob], filename, { type: blob.type });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [f] })) { try { return await navigator.share({ files: [f] }); } catch (e) { if (e.name === 'AbortError') throw e; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000);
} };
window.claude = { use: async k => k === 'db' ? getDB() : k === 'downloads' ? downloads : null };
window.zaikoApp = {
  get cloud() { return !!drv?.shared; }, get label() { return drv?.label || '準備中'; }, get short() { return drv?.short || ''; }, get canLogout() { return !!drv?.logout; },
  /* 共有の保存先に切り替える前に、この端末の中へ登録したもの */
  async local() { if (!drv?.shared) return null; if (!window.ZAIKO_STORES.local) await addScript('store-local.js'); const db = await window.ZAIKO_STORES.local.open(), o = {}; for (const c of ['items', 'moves']) { const q = await db.collection(c).get(); o[c] = Object.fromEntries(q.docs.map(d => [d.id, d.data()])); } return o; },
  diag: () => drv?.diag ? drv.diag() : Promise.resolve(''), get longPolling() { return !!drv?.longPolling; },
  logout: async () => { await drv?.logout?.(); location.reload(); } };
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
})();
