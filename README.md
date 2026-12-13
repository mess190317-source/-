# DB4 試験ドリル

データベース技術4（C#・ODP.NET・Oracle）の試験対策アプリです。

公開ページ: https://mess190317-source.github.io/-/

- `index.html` … アプリ本体（1ファイルで動きます）
- `version.json` … 公開中の版（`index.html` の `APP_VER` と同じ値）
- `og.png` … リンクを共有したときのサムネ画像
- `icon-512.png` / `apple-touch-icon.png` … アイコン
- `tools/check_drill.js` … 直したあとに動かすチェック（`node tools/check_drill.js`）
- `CLAUDE.md` … Claude が直すときの決まり

解いた記録は、それぞれの人のブラウザに保存されます。

## スマホから直すとき（パソコンを閉じていてもOK）

1. スマホの Claude アプリで「Code」を開き、**クラウド**で新しいセッションを始める（パソコンではなくクラウドで動く）。
2. リポジトリに `mess190317-source/-` をえらぶ。
3. 「カルテ第5回問3の解説を直して」「文字を少し大きくして」のように頼む。
4. Claude が `CLAUDE.md` の決まりどおりに直して、チェックして、`main` に push する。1分ほどで公開ページに出る。

新しい科目のアプリを最初から作るとき（先生の資料を読むとき）は、パソコンの Claude Code で作ります。先生の PDF はこのリポジトリには入れません（公開リポジトリのため）。

## 使っているもの

- [BudouX](https://github.com/google/budoux)（Copyright 2021 Google LLC, Apache License 2.0）… 日本語を文節で改行するために、日本語モデルとアルゴリズムを index.html に組み込んでいます。
