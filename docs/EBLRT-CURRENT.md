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

# EBL-RT 現行ドキュメント

改訂：2026年12月2日。Web版とWindowsアプリ版、補助アプリの機能版・配布ビルドは別に管理します。

| 対象 | 現行配布 | 案内 |
| --- | --- | --- |
| Web版 EBL-RT | 0.34.6-ev3rt.1 | EV3RT専用のコンパイル・転送画面。標準EV3の接続パネルは表示しません |
| Windowsアプリ版 | 0.3.6 / c-view1 | 外部補助アプリは不要。初回に必要ツールを自動準備 |
| Cygwin版補助アプリ | 機能版14 / 2026-12-01-sensor-ready1 | Node.js・Cygwin・Windows用ARM GCCを準備 |
| WSL版補助アプリ | 機能版14 / 同ビルド / eblrt-wsl:20261202 | WSL containersへ同梱イメージを読み込み。Cygwin不要 |
| 実機OS | 公式EV3RT 1.2 | 旧SVCパッチの追加適用・OS再ビルドは通常利用に不要 |
| 作品形式 | ev3-block-lab / version 1 / .ev3lab | EBLと共通。実行形式と対応ブロックは別に確認 |

- [現行利用ガイド HTML](../targets/eblrt-web/dist/manual/EBLRT-Guide-v0.34.6.html) ／ [PDF](../targets/eblrt-web/dist/manual/EBLRT-Guide-v0.34.6.pdf)
- [Windows 0.3.6ガイド HTML](../targets/eblrt-web/dist/manual/EBLRT-Windows-0.3.6-Guide.html) ／ [PDF](../targets/eblrt-web/dist/manual/EBLRT-Windows-0.3.6-Guide.pdf)
- [補助アプリ2種類の選択](../targets/eblrt-web/dist/companion-downloads.html)
- [WSL版の起動・終了・転送](../targets/eblrt-web/dist/wsl-containers.html)
- [ブロックとCコードの並列表示](../targets/eblrt-web/dist/c-code-view.html)
- [センサー準備完了待ち](../targets/eblrt-web/dist/sensor-ready.html)
- [公式EV3RT 1.2の確認結果](../targets/eblrt-web/dist/ev3rt-1.2.html)

公開版：[EBL-RTサイト](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/) ／ [ダウンロード](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/companion-downloads.html)。GitHubに収録した過去のソースと公開版の番号が異なる場合は、対象版を確認してください。資料の修正だけでランタイムを最新化したものとは扱いません。

## 確認範囲

WSL版は4種類の実コンパイルと保存イメージの読み込みを確認済み。利用者の実機試験でTone_TestのBluetooth PAN転送・実行・再実行を確認しました。センサー準備完了待ちの実機挙動、WSL版のモーター・センサーの組み合わせは継続検証です。現行Web版の画面整理では433件中432件成功、実機専用1件をスキップしています。

## 旧版資料

0.34.1〜0.34.3のRTガイド、Windows 0.3.5ガイド、2026年11月15日の修正版OS作成実習、旧パッチと当時の試験数は履歴です。通常利用の現行手順として案内しません。文書名を過去のまま現行版へ見せかける置換は行いません。

## GitHub収録ソースとの区別

targets/eblrt-webの収録ソースは0.34.4-ev3rt.1です。本書は現行の公開版0.34.6と配布版の利用案内であり、今回ランタイムの版番号だけを更新する操作は行っていません。通常版EBLのソースや作品形式は変更していません。
