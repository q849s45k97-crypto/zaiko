# 歯科技工材料の在庫帳（各端末に入れる版）

このフォルダの中身をWebに置くと、iPhone・iPad・Android・Windows・Macにアプリとして入れられます。
在庫データはこのフォルダには入りません。保存先は `config.js` で決まります。

## 1. 保存先（Firebase）を作る

画面の表記は変わることがあります。

1. https://console.firebase.google.com で、医院・技工所のGoogleアカウントを使ってプロジェクトを作る（無料のSparkプラン）
2. Firestore Database を作る。場所は `asia-northeast1`（東京）、本番モードを選ぶ。場所は後から変えられません
3. Authentication で「メール / パスワード」を有効にし、ユーザーを1つ追加する（各端末で使う共用アカウント）
4. Firestore の「ルール」に `firestore.rules` の中身を貼り、メールアドレスを3で作ったものに書き換えて公開する
5. プロジェクトの設定でウェブアプリを追加し、表示された `firebaseConfig` の `{ ... }` を `config.js` の `firebase: null` の `null` と置き換え、`store: 'local'` を `store: 'firebase'` にする

`firebaseConfig` は公開されても問題のない値です。在庫を守るのは3のパスワードと4のルールなので、4は必ず行ってください。
パスワードを `config.js` に書かないでください。

## 2. Webに置く（GitHub Pages）

iPadだけでもできます。

1. zipを開いて（iPadは「ファイル」アプリでタップ）、中身のファイルを取り出す
2. GitHubで新しい Public リポジトリを作り、「uploading an existing file」から中身のファイルを**全部選んで**アップロードし、Commit する（フォルダごとではなく、ファイルを直接）
3. Settings → Pages で、main ブランチの `/ (root)` を選んで Save。数分でURLが出る
4. Firebaseを使う場合は、Authentication の「承認済みドメイン」に `ユーザー名.github.io` を追加する

`index.html` をファイルのまま開いても動きません。必ず上のURLで開いてください。

## 3. 各端末に入れる

- iPhone・iPad：Safariで開き、共有 →「ホーム画面に追加」
- Android：Chromeで開き、メニュー →「アプリをインストール」または「ホーム画面に追加」
- Windows：EdgeかChromeで開き、アドレスバー右のインストールのアイコン
- Mac：Safariの「ファイル」→「Dockに追加」、またはChromeのインストールのアイコン

最初の1回だけ、共用アカウントでログインします。

## 4. 今の在庫を移す

Claude版の設定で「ファイルにバックアップ」→ この版の設定で「ファイルから戻す」。
在庫・ロット・期限・納品待ち・履歴がすべて移ります。

## 5. あとで保存先を変える

`store-README.md` を見てください。バックアップファイルで、データをそのまま移せます。

## 運用

- 使った日ごとに、在庫の控えが自動で残る（14回分）。押し間違えたときは設定から戻せる
- 月に1回、設定の「ファイルにバックアップ」でファイルを保存する
- 担当者が辞めたとき、端末をなくしたときは、共用アカウントのパスワードを変える
- 患者の情報は入れない
- オフラインでは在庫を見るだけです。数が狂わないよう、記録はつながっているときだけできます
- 写真のラベルをAIで読む機能と、コードから製品名を自動で調べる機能は、Claude版だけにあります。この版では登録画面に「Googleで開く」が出ます

同梱の部品：Firebase JS SDK 11.10.0（Apache-2.0）、zxing-wasm 2.2.4（MIT）、@zxing/library 0.21.3（MIT / Apache-2.0）
