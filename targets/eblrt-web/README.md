> GitHub収録ソース：0.34.4-ev3rt.1。以下は公開版0.34.6／Windows 0.3.6の現行利用資料です。今回、収録ランタイムの同期は行っていません。

# EV3 Block Lab RT（EBL-RT）

学校で所有するEV3をWindows PCやChromebookのブラウザーから活用し、ブロックによる学習をC言語とリアルタイムOSの理解へつなげる教材です。

2026年12月2日更新。Web版 **0.34.6-ev3rt.1**、Windowsアプリ版 **0.3.6 / c-view1**、補助アプリ **機能版14 / 2026-12-01-sensor-ready1**、実機OS **公式EV3RT 1.2**。

## 利用する環境

- [Web版](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/)：ブロック編集、Cコードの並列表示、CソースZIP保存はブラウザーだけで利用できます。
- [Web版の補助アプリ2種類](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/companion-downloads.html)：コンパイルにはCygwin版またはWSL版を一つだけ起動します。
- [Windowsアプリ版](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/evaluation#windows)：機能を内蔵し、外部補助アプリは起動しません。初回ツール準備にはネット接続が必要です。

## EBLとの関係

編集UIと.ev3lab作品形式（format: ev3-block-lab／version: 1）は共通です。EBL-RTの「コンパイル・転送」はEV3RT専用で、標準EV3用の接続、.rbf保存・通常転送は表示しません。作品を読み込めても実行方式や対応ブロックは別です。EV3RT向けに再生成・再コンパイルしてください。

## 現行資料

- [版の対応表と資料一覧](docs/CURRENT-DOCUMENTATION.md)
- [現行利用ガイド](docs/ev3rt-workbench.md)
- [HTMLガイド](dist/manual/EBLRT-Guide-v0.34.6.html) ／ [PDF](dist/manual/EBLRT-Guide-v0.34.6.pdf)
- [Cファイルの構成](docs/ev3rt-export.md)
- [Windows版ガイド](dist/manual/EBLRT-Windows-0.3.6-Guide.html)

app.cは作品のメイン処理、ebl_myblocks.cはマイブロック、ebl_rt_runtime.cは補助処理です。ブロックを変えると右側のCコードが更新されます。超音波などのUARTセンサーは準備完了を確認してから作品を開始します。

## 実機と検証

公式EV3RT 1.2では旧SVCパッチの追加適用は不要です。WSL版からTone_TestのPAN転送・実行・再実行を確認しました。全ブロック・全機器での検証が完了したという意味ではありません。詳細は現行ガイドを参照してください。

旧版のREADME・OSビルド手順は[履歴](docs/history/EBLRT-README-before-20261202.md)として保管しています。公開サイトとGitHub収録の対象版はそれぞれ確認してください。
