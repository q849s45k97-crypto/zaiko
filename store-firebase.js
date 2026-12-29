/* 保存先：Firebase（Authentication と Cloud Firestore）。約束事は store-README.md */
(() => {
const plain = o => JSON.parse(JSON.stringify(o));
const SAY = { 'permission-denied': 'このアカウントには権限がありません。Firebaseのルールを確認してください。', 'resource-exhausted': '今日の無料枠を使い切りました。明日になると使えます。', unavailable: '通信できません。つながる場所でもう一度お試しください。', unauthenticated: 'ログインし直してください。', 'auth/network-request-failed': '通信できません。' };
const bad = e => e?.say ? e : { code: e?.code, say: SAY[e?.code] || '保存できませんでした。通信を確認して、もう一度お試しください。' };
const online = () => { if (!navigator.onLine) throw { say: 'オフラインです。在庫は見られますが、記録はつながってから行ってください。' }; };
function login(auth) {
  return new Promise(ok => {
    let box; const off = auth.onAuthStateChanged(u => {
      if (u) { box?.close(); box?.remove(); off(); return ok(u); }
      if (box) return;
      box = document.createElement('dialog'); box.setAttribute('aria-labelledby', 'lgt');
      box.innerHTML = '<div class="sh"><h2 id="lgt">ログイン</h2></div><form class="sb"><label class="f" for="lgm">メールアドレス<input id="lgm" type="email" autocomplete="username" required></label><label class="f" for="lgp">パスワード<input id="lgp" type="password" autocomplete="current-password" required></label><p class="bad" role="alert"></p><button class="pri full">ログイン</button><p class="sub">最初の1回だけです。次からは自動でつながります。</p></form>';
      document.body.append(box); box.addEventListener('cancel', e => e.preventDefault()); box.showModal();
      box.querySelector('form').onsubmit = async e => {
        e.preventDefault(); const b = box.querySelector('button'), m = box.querySelector('.bad'); b.disabled = true; m.textContent = '';
        try { await auth.signInWithEmailAndPassword(box.querySelector('#lgm').value.trim(), box.querySelector('#lgp').value); }
        catch (x) { m.textContent = x.code === 'auth/network-request-failed' ? '通信できません。' : x.code === 'auth/too-many-requests' ? '失敗が続きました。少し待ってください。' : 'メールアドレスかパスワードが違います。'; b.disabled = false; }
      };
    });
  });
}
let auth, diagFn = null;
async function cloudDB(cfg) {
  await ZAIKO.addScript('firebase-app-compat.js'); await Promise.all([ZAIKO.addScript('firebase-auth-compat.js'), ZAIKO.addScript('firebase-firestore-compat.js')]);
  const app = firebase.initializeApp(cfg); auth = app.auth(); const fs = app.firestore();
  /* 院内のプロキシやセキュリティソフトで常時接続が止められる環境向け。つながらないときアプリが自動でオンにする */
  let lp = false; try { lp = localStorage.getItem('zaiko.lp') === '1'; } catch {}
  if (lp) try { fs.settings({ experimentalForceLongPolling: true, experimentalAutoDetectLongPolling: false, merge: true }); } catch (e) { console.warn(e); try { localStorage.removeItem('zaiko.lp'); } catch {} }
  const em = window.FIREBASE_EMULATOR; if (em) { auth.useEmulator('http://' + em.auth, { disableWarnings: true }); fs.useEmulator(...em.fs); }
  await fs.enablePersistence({ synchronizeTabs: true }).catch(() => {});
  await login(auth);
  /* 送信待ちのまま画面が止まらないよう、8秒で先へ進む（つながり次第、自動で送られる） */
  const send = p => Promise.race([p.catch(e => { throw bad(e); }), new Promise(r => setTimeout(r, 8000))]);
  const doc = r => ({ id: r.id, get: () => r.get().catch(e => { throw bad(e); }), set: async d => { if (r.parent.id !== 'moves') online(); return send(r.set(plain(d))); }, delete: async () => { online(); return send(r.delete()); }, update: async d => { online(); return send(r.set(plain(d), { merge: true })); }, onSnapshot: (a, b) => r.onSnapshot(a, e => b?.(bad(e))) });
  const col = q => ({ doc: id => doc(id ? q.doc(id) : q.doc()), where: (...x) => col(q.where(...x)), orderBy: (...x) => col(q.orderBy(...x)), limit: n => col(q.limit(n)), get: () => q.get().catch(e => { throw bad(e); }), onSnapshot: (a, b) => q.onSnapshot(a, e => b?.(bad(e))) });
  /* 2台が同時に同じ材料を動かしても数が狂わないよう、必ずサーバーの最新値から計算する */
  const transact = async (p, fn) => { online(); try { return await fs.runTransaction(async t => { const r = fs.doc(p), d = (await t.get(r)).data(); if (!d?.name) throw { say: 'この材料は削除されています。' }; const u = plain(fn(plain(d))); t.set(r, u, { merge: true }); return { ...d, ...u }; }); } catch (e) { throw bad(e); } };
  /* つながらないときの原因調べ。サーバーへ直接1件読みに行き、失敗の理由を返す */
  diagFn = async () => { if (!navigator.onLine) return 'この端末がオフラインです。'; try { await Promise.race([fs.doc('config/main').get({ source: 'server' }), new Promise((_, n) => setTimeout(() => n({ code: 'timeout' }), 15000))]); return ''; }
    catch (e) { const c = e?.code || ''; return ({ 'permission-denied': 'Firestoreのルールで許可されていません。firestore.rules のメールアドレスが、ログインした共用アカウントと同じか確認してください。', 'not-found': 'Firestoreのデータベースが見つかりません。Firebaseの画面で Firestore Database を作成してください。', 'failed-precondition': 'Firestoreのデータベースが見つかりません。Firebaseの画面で Firestore Database を作成してください。', unavailable: 'Firestoreに届きません。Firestore Database が作成済みか、院内のネットワーク（プロキシ・セキュリティソフト）で通信が止められていないか確認してください。', timeout: 'Firestoreから15秒たっても応答がありません。Firestore Database が作成済みか、院内のネットワークで通信が止められていないか確認してください。', unauthenticated: 'ログインし直してください。' })[c] || ('原因：' + c + ' ' + (e?.message || '')).slice(0, 200); } };
  return { doc: p => doc(fs.doc(p)), collection: c => col(fs.collection(c)), transact };
}
(window.ZAIKO_STORES ??= {}).firebase = { get longPolling() { try { return localStorage.getItem('zaiko.lp') === '1'; } catch { return false; } }, label: 'クラウド（Firebase）。ログインした全端末で共有', short: 'クラウドで共有中', shared: true, open: cloudDB, logout: async () => { await auth?.signOut(); }, diag: () => diagFn ? diagFn() : Promise.resolve('') };
})();
