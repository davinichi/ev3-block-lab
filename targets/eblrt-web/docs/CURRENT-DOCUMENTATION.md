# EBL-RT 現行ドキュメント

改訂：2026年12月2日。Web版とWindowsアプリ版、補助アプリの機能版・配布ビルドは別に管理します。

| 対象 | 現行配布 | 案内 |
| --- | --- | --- |
| Web版 EBL-RT | 0.34.7-ev3rt.1 | EV3RT専用のコンパイル・転送画面。標準EV3の接続パネルは表示しません |
| Windowsアプリ版 | 0.3.6 / c-view1 | 外部補助アプリは不要。初回に必要ツールを自動準備 |
| Cygwin版補助アプリ | 機能版15 / 2026-12-02-loop-speed1 | Node.js・Cygwin・Windows用ARM GCCを準備 |
| WSL版補助アプリ | 機能版15 / 同ビルド / eblrt-wsl:20261202-feature15 | 通常ZIPに機能版15を同梱。追加の更新ZIPは不要 |
| 実機OS | 公式EV3RT 1.2 | 旧SVCパッチの追加適用・OS再ビルドは通常利用に不要 |
| 作品形式 | ev3-block-lab / version 1 / .ev3lab | EBLと共通。実行形式と対応ブロックは別に確認 |

- [現行利用ガイド HTML](../dist/manual/EBLRT-Guide-v0.34.6.html) ／ [PDF](../dist/manual/EBLRT-Guide-v0.34.6.pdf)
- [Windows 0.3.6ガイド HTML](../dist/manual/EBLRT-Windows-0.3.6-Guide.html) ／ [PDF](../dist/manual/EBLRT-Windows-0.3.6-Guide.pdf)
- [補助アプリ2種類の選択](../dist/companion-downloads.html)
- [WSL版の起動・終了・転送](../dist/wsl-containers.html)
- [ブロックとCコードの並列表示](../dist/c-code-view.html)
- [センサー準備完了待ち](../dist/sensor-ready.html)
- [公式EV3RT 1.2の確認結果](../dist/ev3rt-1.2.html)

公開版：[EBL-RTサイト](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/) ／ [ダウンロード](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/companion-downloads.html)。GitHubに収録した過去のソースと公開版の番号が異なる場合は、対象版を確認してください。資料の修正だけでランタイムを最新化したものとは扱いません。

## 確認範囲

WSL版は4種類の実コンパイルと保存イメージの読み込みを確認済み。利用者の実機試験でTone_TestのBluetooth PAN転送・実行・再実行を確認しました。センサー準備完了待ちの実機挙動、WSL版のモーター・センサーの組み合わせは継続検証です。現行Web版の画面整理では433件中432件成功、実機専用1件をスキップしています。

## 旧版資料

0.34.1〜0.34.3のRTガイド、Windows 0.3.5ガイド、2026年11月15日の修正版OS作成実習、旧パッチと当時の試験数は履歴です。通常利用の現行手順として案内しません。文書名を過去のまま現行版へ見せかける置換は行いません。

- [速度比較・機能版15への更新](../dist/speed-comparison.html)。基本操作PDFは0.34.6の内容です。

- [待ち時間の目安・理由と学習サンプル](../dist/wait-time-guide.html)
