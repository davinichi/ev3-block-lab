# EBL-RTのCコード生成と実行形式

2026年12月2日改訂。Web 0.34.6-ev3rt.1／Windows 0.3.6／補助アプリ14／公式EV3RT 1.2。

「Cコードを見る」でブロックとCを並べ、変更を自動反映できます。表示とCソースZIPの保存はブラウザーだけで使えます。コンパイルはWeb版のCygwin版・WSL版補助アプリ、またはWindowsアプリ版で行います。

## 生成ファイル

- app.c：メインの処理・タスク。ブロックから直接生成します。
- ebl_myblocks.c／ebl_myblocks.h：マイブロックの関数・宣言。
- ebl_rt_runtime.c／ebl_rt_runtime.h：内部の補助処理・宣言。
- app.h、app.cfg、Makefile.inc：タスク定義とビルド設定。
- CODE_GUIDE.txt、README.txt、program-ir.json、project.ev3lab：読み方、再ビルド、中間データ、再編集用作品。

安全な関数名・引数名はブロックとCで共通にします。C予約語、日本語、内部名との衝突などは変換し、コメントで対応を示します。数値はlab_number(20.0f)のように生成します。3つのCファイルをコンパイルしてリンクします。

## EBLとの互換性

編集する.ev3lab（format: ev3-block-lab／version: 1）は共通です。標準EBL用の.rbfとEV3RT用のARM ELF動的モジュールは別の実行形式です。EBL-RTの画面には標準EV3の接続・転送・.rbf保存を表示しません。作品を移動したら対応表を確認し、移動先で再生成・再コンパイルしてください。

## SDKで手動ビルドする場合

1. 公式EV3RT 1.2のHRP3動的アプリSDKと対象のコンパイラーを準備します。
2. ソースZIPの作品フォルダーをhrp3/sdk/workspaceへ置きます。
3. workspaceでmake app=プログラム名を実行します。
4. 生成されたworkspace/appをmicroSDのev3rt/apps/プログラム名へ保存し、本体のLoad Appから実行します。

通常利用では補助アプリかWindowsアプリ版がこのビルド処理を行います。公式1.2に旧SVCパッチを追加する必要はありません。

## 対応範囲と検証

現在の対応ブロックとAPI上の条件は、編集画面のEV3-RT対応表を確認してください。複数スタート・イベント・メッセージは合計16タスクまで。同じモーターへのタスク間の駆動競合を検出すると全体を停止します。

超音波などのUARTセンサーは準備完了と新着データを確認してから作品を開始します。実行中の抜き差しやモード変更の全面的な監視ではありません。CSVの保存先、速度・停止特性などは標準EBLと別に確認します。

WSL版ではTone_TestのPAN転送・実行・再実行を実機で確認しました。全機能の実機確認済みを意味しません。[現行利用ガイド](ev3rt-workbench.md)と[版の対応表](CURRENT-DOCUMENTATION.md)を参照してください。旧出力ガイドはhistory/EBLRT-export-before-20261202.mdに保管しています。
