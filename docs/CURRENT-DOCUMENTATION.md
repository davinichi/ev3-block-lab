
## SBL・EBL・NBL 機能比較（2026年12月11日）

SBL 1.6.4／EBL 0.27.0／NBL 0.4.0。共通改善、機種固有の違い、アプリの実装差を区別した比較表です。[PDF](blocklab-feature-comparison-2026-12-11.pdf) ／ [HTML](blocklab-feature-comparison-2026-12-11.html) ／ [編集用Markdown](blocklab-feature-comparison-2026-12-11.md)。

対象：通常版EBL Web。EBL-RT・Windows専用版は別資料です。

## 現行版と起動待ちの改善（2026-12-04）

**EBL Web 0.26.3／EBL-RT Web 0.34.9-ev3rt.1／Windows 0.3.6 startup2**。以下の古い日付・版番号はその時点の履歴です。

最新版の確認は起動後に行い、確認が遅い・失敗する場合でも起動と編集を止めません。上部に準備状況と読み込み失敗の段階を表示し、元の自動保存を保護します。Windowsは同梱ファイルだけで起動できます。

[仕様・検証記録](startup-20261204.md) ／ [EBL Web](https://ev3-block-lab-prototype.davinichi-9576.chatgpt.site/) ／ [EBL-RT Web・Windows配布](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/evaluation.html#windows)。EBL 340件成功・1件スキップ、RT 448件成功・1件スキップ、Windows起動／初回準備17件成功。Windowsのネイティブ画面はこの環境で起動前に止まり未確認です。学校環境・実機接続の改善効果は追加確認が必要です。

---

## 現行版と起動処理の更新（2026年12月3日）

**EBL Web 0.26.2／EBL-RT Web 0.34.8-ev3rt.1／Windows 0.3.6・startup1**。Web版とWindows版のソースを各対象フォルダーへ同期しました。以下の古い日付の版番号や「資料のみ更新」の記述は、その時点の履歴です。

必要なファイルを同じ内容版で読み込み、失敗時は再読み込みを案内します。元の自動保存をサンプルで上書きせず、.ev3labとして取り出せます。[仕様・検証と注意](startup-20261203.md) ／ [EBL](https://ev3-block-lab-prototype.davinichi-9576.chatgpt.site/) ／ [EBL-RT・Windows配布](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/evaluation.html#windows)。

EBL 336件・RT Web 444件・Windows起動／初回準備13件の自動試験が成功しています。Windowsネイティブ起動はこの環境でapp.whenReady前に終了したため未確認です。Windows用の画面は模擬preloadで確認しました。学校のChromebookの自動シャットダウン後とEV3本体への転送は追加確認が必要です。

---

> EBL-RTについては2026年12月2日改訂の[現行案内](EBLRT-CURRENT.md)を参照してください。公開Web 0.34.6／Windows 0.3.6／補助アプリ14（Cygwin版・WSL版）／公式EV3RT 1.2。以下のEBL-RTの版番号と試験範囲は各記載日時点の記録です。EBL・SBLの記載は今回の修正対象外です。

# 現行ドキュメントの案内

2026年11月27日更新。現在の公開版とWindows配布版の利用案内は [CURRENT-USE-20261127.md](CURRENT-USE-20261127.md) を参照してください。

公開版は SBL 1.0.1（運用版）、EBL 0.25.9、EBL-RT Web 0.34.4-ev3rt.1、Windows 0.3.6（UI改訂 2026-11-27-green1-hint-label1-fullwidth1）。このリポジトリのEBL収録ソースは0.25.9 / fullwidth1です。ソースの同期とサイト公開は別に確認します。

[SBLの変遷履歴（v0.7.0〜v1.0.0）](SBL-CHANGELOG.md)を追加しました。SBLは当面、機能追加を休止して不具合修正を継続します。EBL・EBL-RTはプレビュー開発を継続します。

以下は2026年11月15日時点の資料改訂の記録です。旧版番号・ページ数を現在の配布物の案内に使わないでください。

---

# EBL / EBL-RT 現行ドキュメント

改訂：2026年11月15日。アプリの版番号と文書の改訂日は別に管理します。

| 対象 | 現行の確認対象 | 資料 |
| --- | --- | --- |
| 通常版EBL | 0.25.6（11月13日の速度制限ソース修正を含む） | 共通マニュアル 日本語38ページ／English 18ページ |
| Web版EBL-RT | 0.34.2-ev3rt.1 | 差分・環境構築ガイド10ページ |
| Web用補助アプリ | 機能版13 / 2026-11-13-pid-motor1 | 上記ガイドの第2〜6章は手動環境構築向け |
| Windows版EBL-RT | 0.3.5 | Windows利用・更新ガイド3ページ。手動Cygwin設定・外部補助アプリは不要 |

現在の資料一覧は dist/documentation.html、配布用の版情報は dist/documentation-version.json に収録します。旧版マニュアルは履歴として残します。

## 今回の訂正

- 最終速度の−100〜100への自動制限と、PID内部の出力・積分値を制限しないことを明記。
- PIDを1ループで1回計算して左右で共用する例を追加。
- 同じペアの連続ステアリング更新の不要な制動を修正したことを説明。
- Web用補助アプリ13、Windows版0.3.5、文書改訂日を区別。
- Windows初回の自動Cygwin取得と、Web用の手動準備を区別。
- Windows0.3.5の内蔵完了音、テストボタン、失敗時・取り消し時の扱いを追加。
- 初回準備画面の0.3.2表示は表示修正漏れだったこと、0.3.5で修正したことを記載。
- app.c／ebl_myblocks.c／ebl_rt_runtime.cとヘッダーの役割、関数名・引数名を確認。
- PDFを再生成し、ページ数・HTML／PDF案内を統一。
- OSの修正・識別表示・ライセンス調査はアプリの更新と別に扱う。

## 確認限界

通常版EBLのGitHubソースは確認済みですが、旧公開サイトの実配信ソースとの一致は未確認です。GitHub更新は旧サイトやGitHub Pagesの公開完了を意味しません。EBL-RTは管理対象サイトへ資料を更新します。Windows0.3.5の実機転送・利用PCで音が聞こえること、初回ツール取得の再試験は今回行っていません。


OSの修正はカーネルのSVC復帰経路です。保存記録ではhelloEV3組み込み版は修正前後ともビルド成功（実機は未実施）、EBL-RT用loader版は修正版Bの再ビルド成功と既存Bとの一致を確認しています。EBL-RTで使う形式はloader版です。高校生向けの今回の別冊はloader版を主手順にします。


OSの修正はカーネルのSVC復帰経路です。保存記録ではhelloEV3組み込み版は修正前後ともビルド成功（実機は未実施）、EBL-RT用loader版は修正版Bの再ビルド成功と既存Bとの一致を確認しています。EBL-RTで使う形式はloader版です。高校生向けの今回の別冊はloader版を主手順にします。


高校生向けloader版別冊：13ページ。EBL-RTの動的ローディング形式を主手順に変更。作成済みhelloEV3版は別構成の記録として区別します。

数値入力の全角・半角については[numeric-input-20261127.md](numeric-input-20261127.md)を参照してください。

