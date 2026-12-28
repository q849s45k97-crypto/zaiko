# 保存先を変えるには

アプリ本体は、保存先の種類を知りません。保存先ごとの処理は `store-名前.js` に分けてあります。

| ファイル | 保存先 |
|---|---|
| `store-local.js` | この端末の中だけ |
| `store-firebase.js` | Firebase |

## 切り替えの手順

1. 今のアプリの設定で「ファイルにバックアップ」を押す
2. 新しい保存先の `store-名前.js` を足し、`config.js` の `store` を `'名前'` にする。接続の設定は `名前: { ... }` に書く
3. `sw.js` の1行目の番号を1つ上げて、Webに置き直す
4. 新しいアプリの設定で「ファイルから戻す」を押す

バックアップの形は保存先によらず同じなので、在庫、ロット、履歴、発注、設定がそのまま移ります。
切り替えの間は、ほかの端末で入出庫しないでください。

## 新しい `store-名前.js` に必要なもの

```js
(window.ZAIKO_STORES ??= {}).名前 = {
  label: '設定に出る説明', short: '見出しに出る短い説明',
  shared: true,                 // 複数の端末で共有するなら true
  open: async 設定 => db,       // ログインもここで済ませる
  logout: async () => {}        // なければ省略
};
```

`db` には次の3つが必要です。

- `doc('items/ID')` … `get()` `set(値)` `update(値)` `delete()` `onSnapshot(受け取る関数, エラー関数)`
  - `get` と `onSnapshot` は `{ id, exists, data(), metadata: { fromCache } }` を返す
  - `update` は中の項目まで重ねて書く（配列は丸ごと置き換え）
- `collection('moves')` … `doc(ID省略可)` `where('at','<',値)` `orderBy('at','desc')` `limit(数)` `get()` `onSnapshot(...)`
  - `get` と `onSnapshot` は `{ docs, empty, metadata }` を返す
- `transact('items/ID', 今の値 => 変える項目)` … **必ずサーバーの最新値から計算して保存する**。ここが守られないと、2台で同時に使ったときに数が狂う

失敗したときは `{ say: '画面に出す日本語' }` を投げます。
`fromCache: true` は、まだ保存先に確かめていない値という印です。その間、アプリは記録を受け付けません。

使う入れ物は `items`（材料）、`moves`（履歴）、`config`（設定）、`snaps`（控え）の4つです。
