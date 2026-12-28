/* 保存先の設定。変えるのはこのファイルだけ
   store: 'local'    … この端末の中だけ（お試し用。共有されません）
   store: 'firebase' … Firebaseに保存し、ログインした全端末で共有
   あとで別の保存先に変えるときは store-README.md を見てください */
window.ZAIKO_CONFIG = {
  store: 'firebase',

  /* Firebaseの画面に出る firebaseConfig の { ... } を null と置き換え、上の store を 'firebase' にする
     （この値は公開されても問題ありません。パスワードはここに書かないでください） */
  firebase: {
    apiKey: "AIzaSyDwFHiYbHvFMPV9IcUks1zgy_HE48cr-gI",
    authDomain: "sika-zaiko.firebaseapp.com",
    projectId: "sika-zaiko",
    storageBucket: "sika-zaiko.firebasestorage.app",
    messagingSenderId: "687928669105",
    appId: "1:687928669105:web:aec73bde8511ec9a4e0390"
  }
};
