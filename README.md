## JavaScript型チェックの段階導入（2026年12月12日）

作品保存・履歴・接続管理にJSDocとTypeScriptによる開発時の検査を追加しました。JavaScript、作品形式、保存キー、動作と版番号は維持しています。[検査手順](docs/JAVASCRIPT-TYPECHECK.md) ／ [検証記録](docs/JS-TYPECHECK-VALIDATION.md) ／ [利用者向け説明](docs/typecheck-guide.html)。本体への再転送は不要です。


## SBL・EBL・NBL 機能比較（2026年12月11日）

SBL 1.6.4／EBL 0.27.0／NBL 0.4.0。共通改善、機種固有の違い、アプリの実装差を区別した比較表です。[PDF](docs/blocklab-feature-comparison-2026-12-11.pdf) ／ [HTML](docs/blocklab-feature-comparison-2026-12-11.html) ／ [編集用Markdown](docs/blocklab-feature-comparison-2026-12-11.md)。

## EBL 0.27.0 共通改善（2026-12-11）

作品の履歴・復元・削除、退避失敗時の保存確認、折りたたみ定義の削除防止、スタート中央表示、サンプル管理、作品集約を反映しました。既存作品を維持しています。Python見比べ・英語名編集は追加していません。

[マニュアル](docs/CLASSROOM-GUIDE.md) ／ [PDF](docs/CLASSROOM-GUIDE.pdf) ／ [検証記録](docs/CLASSROOM-VERIFICATION.md)。自動試験は375件成功・既存1件スキップ。学校のChromebookの再起動・実機動作は追加確認が必要です。

今回の対象は通常版EBL Webです。EBL-RT・Windows版は更新していません。以下の古い版番号は各記録時点のものです。

## 現行版と起動待ちの改善（2026-12-04）

**EBL Web 0.26.3／EBL-RT Web 0.34.9-ev3rt.1／Windows 0.3.6 startup2**。以下の古い日付・版番号はその時点の履歴です。

最新版の確認は起動後に行い、確認が遅い・失敗する場合でも起動と編集を止めません。上部に準備状況と読み込み失敗の段階を表示し、元の自動保存を保護します。Windowsは同梱ファイルだけで起動できます。

[仕様・検証記録](docs/startup-20261204.md) ／ [EBL Web](https://ev3-block-lab-prototype.davinichi-9576.chatgpt.site/) ／ [EBL-RT Web・Windows配布](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/evaluation.html#windows)。EBL 340件成功・1件スキップ、RT 448件成功・1件スキップ、Windows起動／初回準備17件成功。Windowsのネイティブ画面はこの環境で起動前に止まり未確認です。学校環境・実機接続の改善効果は追加確認が必要です。

---

## 現行版と起動処理の更新（2026年12月3日）

**EBL Web 0.26.2／EBL-RT Web 0.34.8-ev3rt.1／Windows 0.3.6・startup1**。Web版とWindows版のソースを各対象フォルダーへ同期しました。以下の古い日付の版番号や「資料のみ更新」の記述は、その時点の履歴です。

必要なファイルを同じ内容版で読み込み、失敗時は再読み込みを案内します。元の自動保存をサンプルで上書きせず、.ev3labとして取り出せます。[仕様・検証と注意](docs/startup-20261203.md) ／ [EBL](https://ev3-block-lab-prototype.davinichi-9576.chatgpt.site/) ／ [EBL-RT・Windows配布](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/evaluation.html#windows)。

EBL 336件・RT Web 444件・Windows起動／初回準備13件の自動試験が成功しています。Windowsネイティブ起動はこの環境でapp.whenReady前に終了したため未確認です。Windows用の画面は模擬preloadで確認しました。学校のChromebookの自動シャットダウン後とEV3本体への転送は追加確認が必要です。

---

## EBL-RTの現行案内（2026年12月2日）

公開Web版 **0.34.6-ev3rt.1**／Windowsアプリ版 **0.3.6 / c-view1**／補助アプリ **機能版14 / 2026-12-01-sensor-ready1**／公式EV3RT **1.2**。

Web版はEV3RT専用のコンパイル・転送画面です。ブロック編集と.ev3lab作品形式はEBLと共通です。Web用補助アプリはCygwin版とWSL版の2種類です。Windowsアプリ版は外部補助アプリを起動しません。

[EBL-RTの現行資料](docs/EBLRT-CURRENT.md) ／ [公開サイト](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/) ／ [補助アプリ2種類のダウンロード](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/companion-downloads.html)

今回のGitHub更新は資料の整合修正です。`targets/eblrt-web/package.json`の収録ソースは **0.34.4-ev3rt.1** のままで、公開版0.34.6へソース一式を同期したものではありません。現在の画面を使う場合は公開サイトをご利用ください。通常版EBLのソースと資料は変更していません。

---

EBL Web版はv0.26.0へ更新しました。[SBLとの相互読み込み・元作品の保持](docs/project-interop-20261128.md)。EBL-RT Web版・Windows版は今回の対象外です。

数値入力欄の全角数字・マイナス・小数点を半角へ自動変換し、「半角に直しました」と約4秒表示します。[変更内容・検証](docs/numeric-input-20261127.md)。

現行の公開版・Windows版・通知UIの案内：2026年11月27日更新。[現行利用案内](docs/CURRENT-USE-20261127.md) と [資料の対応表](docs/CURRENT-DOCUMENTATION.md) を参照してください。GitHub収録ソースと公開版の版番号は異なります。[SBLの変遷履歴（v0.7.0〜運用版v1.0.0）](docs/SBL-CHANGELOG.md)を追加しています。

# EV3 Block Lab

小学校の授業で、Chromebook・WindowsのブラウザからLEGO MINDSTORMS EV3をプログラミングするための試作アプリです。このリポジトリ収録ソースは公開版の **v0.26.0 / interop1** と同期しています。[公開サイト](https://ev3-block-lab-prototype.davinichi-9576.chatgpt.site/)も同じ数値入力の修正を反映しています。

ブロックからEV3標準形式の実行ファイル（.rbf）を生成し、本体へ転送・読み戻し照合します。本体に保存したプログラムは、PCから切り離して本体で選択・実行できます。

v0.17.1では「＋ 新しいプログラム」を画面上部の「保存」「開く」の横へ移しました。マニュアルv0.17.0の「その他 → 新しい作品」は、このボタンに読み替えてください。

v0.18.0では、複数のスタートによる並行実行、条件・値の変化で始まるイベント、メッセージ送受信と完了待ちを追加しました。走行中も別の処理でセンサを読み、CSVへ記録できます。新機能の実機確認は継続中です。

[並行処理・イベント・メッセージの追加マニュアル v0.18.0](docs/manual-v0.18.0/README.md)

v0.19.0では、左右別速度の角度・時間指定、ブレーキ／惰性／保持、パワー指定、実測速度、回転数指定、動作中の速度変更を追加しました。

[モーター追加機能の使い方 v0.19.0](docs/manual-v0.19.0/README.md)

## GitHub収録マニュアル

公開版の現行資料は、公開サイトの「教員・指導者用」から参照してください。以下はこのリポジトリに収録した版です。

[ブロック命令マニュアル v0.25.6（全20章・PDF 38ページ）](docs/manual-v0.25.6/README.md)

[配布・印刷用PDF v0.25.6](docs/manual-v0.25.6/EV3-Block-Lab-ブロック命令マニュアル-v0.25.6.pdf) ／ [HTML版 v0.25.6](docs/manual-v0.25.6/EV3-Block-Lab-ブロック命令マニュアル-v0.25.6.html) ／ [マニュアル一覧・旧版の履歴](docs/README.md)

2026年11月1日更新。画面のブロックグループ順に、基本操作・センサー・CSV・並行処理・イベント・マイブロックなどを統合しています。第2章に横並びの接続パネルと画面幅変更時の操作、第16章に数値・複数の戻り値を持つマイブロック、第20章にEV3 Classroomとの比較表を掲載しています。

上記はGitHubリポジトリに登録した資料へのリンクです。HTML版はファイルをダウンロードしてブラウザで開けます。GitHub Pagesでの正式公開は別工程です。

[English manual (18 pages)](docs/manual-v0.25.6-en/README.md) / [English PDF](docs/manual-v0.25.6-en/EV3-Block-Lab-Manual-v0.25.6-en.pdf) / [English HTML](docs/manual-v0.25.6-en/EV3-Block-Lab-Manual-v0.25.6-en.html)

### 旧版の追加ガイド・サンプル

[ジャイロセンサの説明・実機テスト v0.21.0（旧版）](docs/manual-v0.21.0/gyro-guide.md) ／ [テスト用サンプル GyroTest.ev3lab](examples/GyroTest.ev3lab)

ジャイロセンサの現行仕様はv0.25.6マニュアルの第7章を参照してください。過去のマニュアル・追加ガイドは[マニュアル一覧の履歴](docs/README.md#過去のマニュアル履歴)に保持しています。

## GitHub Pagesで公開する

正式公開時の予定URL: https://davinichi.github.io/ev3-block-lab/

このURLは現時点で正式公開済みとして案内するものではありません。以下は正式公開時に行う手順です。

1. `davinichi/ev3-block-lab` をPublicで作成します。
2. このフォルダの内容をリポジトリの直下へ登録します。`.github/workflows/pages.yml` も必要です。ZIP自体をアップロードするだけでは公開されません。
3. リポジトリの **Settings → Pages → Build and deployment → Source** で **GitHub Actions** を選びます。
4. **Actions → Deploy EV3 Block Lab to GitHub Pages → Run workflow** を実行します。
5. Actionsの完了後、Pagesに表示されるURLを開きます。

当面はバックアップとして利用するため、mainブランチの更新時とプルリクエストではテストのみ実行します。GitHub Pagesへの公開は、正式公開時にPagesを設定してRun workflowを手動実行した場合だけ行います。手動でトークンをソースへ書く必要はありません。

公式手順: https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site

## 既存サイトから作品を移す

公開先が変わると、ブラウザの自動保存データは自動では引き継がれません。

1. 旧サイトで各作品を「保存」して `.ev3lab` をダウンロードします。
2. 新しいサイトの「開く」で読み込みます。
3. 共通のマイブロックは `.ev3blocks` に書き出してから、新サイトで読み込みます。
4. Bluetooth・USB機器は新しいサイトで接続先を選び直します。

旧サイト: https://ev3-block-lab-prototype.davinichi-9576.chatgpt.site/

自動保存は同じブラウザ内の現在の作品を保存する機能です。クラウド保存ではありません。学校の設定などで閲覧データが消去される場合に備え、授業の区切りで作品ファイルも保存してください。

## 主な機能

- 複数スタートによる走行・計測の並行実行（EV3本体で動作）
- 条件成立・値変化イベント、メッセージ送信・受信・完了待ち
- L/Mモーターの速度・角度・回転数・時間制御、ポート別停止、2台の同期制御
- 左右別速度の有限走行、停止方法の選択、パワー指定、実測速度、動作中の速度変更
- タイヤ直径・トレッドを使った距離移動、スピンターン、ピボットターン
- 左右の速度を−100～100%で個別指定して回し続ける制御
- 台形・S字の加減速（試作。S字は滑らかな速度変化を作る方式）
- 照合後すぐに起動する「転送して実行」とプログラム停止
- 接続中の入力1〜4とモーターA〜Dの値の表示・自動更新（現在のセンサーモードを保持）
- 秒単位のタイマー（小数対応）と共有タイマーのリセット
- 超音波・カラー・タッチ・赤外線センサー、モーターのエンコーダ取得・リセット
- 変数・引数・四則演算を常に小数で計算（EV3単精度、有効数字約7桁）
- EV3本体ボタンは当面、新規の一覧から非表示（保存済み作品の読み込みには対応）
- 本体の3色ランプ（緑・赤・オレンジ）の点灯・点滅・ゆっくり点滅
- ステアリング値による連続・角度・時間指定の曲線走行
- EV3単体でCSVログを記録し、再接続後にPC／Chromebookへ取り出し
- 余り・整数乱数・四捨五入・最小／最大・範囲内への制限
- UTF-8文字列、文字列変数、数値リストと合計・平均・最小／最大
- 比較、論理、条件分岐、繰り返し、引数付きマイブロック
- 全モーターを停止してプログラム全体を終了するブロック、呼び出し元へ戻るマイブロック終了ブロック
- 同名の引数レポーターは一覧に1個表示し、各マイブロックの呼び出し値は独立
- 作品とマイブロックの保存・読み込み、Bluetooth/USB転送・照合、転送完了音

左上にはプロジェクト名（EV3の保存先フォルダ）とプログラム名を入力します。保存時のファイル名は「プログラム名.ev3lab」です。

作品は `.ev3lab`、マイブロックは `.ev3blocks`、EV3実行用は `.rbf` です。作品・マイブロックは本アプリ専用形式で、LEGO純正ソフトの `.ev3` 形式とは互換性がありません。

「開く」で選べる作品は `.ev3lab` と、以前のEV3 Block Labで保存した `.json` です。以前の本アプリで保存した `.ev3` は、拡張子を `.json` に変更して開けます。LEGO純正ソフトで作成した `.ev3` は、拡張子を変更しても読み込めません。LEGO純正ソフトで開いてください。読み込みに失敗した場合、現在の作品はそのまま残ります。

## 接続と確認状況

BluetoothはWeb Serial、USBはWebHIDを使います。対応APIを利用できるChrome/Edgeなどで開き、学校の端末では機器接続の許可設定も確認してください。EV3の標準ファームウェアを対象としています。

Windows実機ではBluetooth転送、照合、本体保存、再起動後の単独実行、基本的な音・モーター動作が確認されています。Chromebookでの実機接続、USB接続、追加機能全体の実機検証は継続が必要です。公開先変更後の接続も実機で確認してください。

## 手元で起動・テストする

Node.js 24を使います。外部パッケージのインストールは不要です。

```sh
npm test
npm start
```

ブラウザで http://127.0.0.1:8765/ を開きます。

自動テストはコンパイル、命令構造、転送処理、模擬モーターなどを確認します。実機試験の代わりにはなりません。外部のEV3参照ファイルがない環境では、対応する参照比較テスト1件をスキップします。

## フォルダ

- `dist/`: 公開するアプリ本体。ビルド処理なしで配信できます。
- `tests/`: 自動テスト
- `examples/`: 授業・実機確認用の作品例
- `docs/`: マニュアルと版ごとの記録
- `.github/workflows/pages.yml`: 自動テストと手動実行時のみのGitHub Pages公開
- `server.mjs`: ローカル確認用サーバー

第三者ライブラリの表示・ライセンスは `dist/THIRD_PARTY.txt` と `dist/vendor/LICENSE` に収録しています。LEGO公式アプリではありません。独自コードは[教育目的の利用ライセンス](LICENSE.txt)に従います。


v0.19.1：新しい停止ブロックはブレーキ・惰性・保持を直接選択（初期値ブレーキ）。旧作品の停止設定と動作は維持します。


v0.20.0：本体の画面表示（日本語の固定文字・数値・顔や矢印10種類・消去）を追加。サンプルDisplayTestを収録。日本語と画像は描画命令に埋め込み、外部ファイル不要で切り離して実行できます。自動試験224件通過、本体での追加機能は実機確認待ちです。[画面表示の説明](dist/display-guide.html)

v0.20.1：「複製」で下につながる命令・入力をまとめて複製。グループは取り出し後も開いたままにし、余白クリックで閉じます。

v0.21.0：EV3ジャイロの角度・回転速度・比較・ポート別角度リセットを追加。複合モードで並行計測し、プログラム内の基準点を共有します。接続機器表示、保存・マイブロック再利用、CSV記録に対応。モーターを動かさないGyroTestサンプルと実機テスト手順を収録しました。

v0.22.0：本体の電圧（V）・電流（A）の数値ブロックと、目標値・測定値・P/I/Dゲインから出力を返すPIDブロックを追加。名前別の状態とリセット、実測時間による積分・微分に対応します。[説明と実機テスト](docs/manual-v0.22.0/README.md)


v0.23.0：「動き」の左右モーターを実行時の共通設定へ統一。動作ブロックのポート欄を削除し、実行順の検証、本体側の未設定チェック（×・番号23・全停止）、旧組の停止と切替、毎実行時の初期化を追加しました。単独モーター・停止方法等のポート指定とL/M・同期方式は維持します。[共通設定・実機テスト手順](docs/manual-v0.23.0/movement-guide.md)

動きの前に「動きに使うモーターを 左B 右C にする」を実行してください。左右は実際の配線に合わせます。旧作品にB+Cを自動補完しません。設定はマイブロック・並行処理・イベントで共有し、自動で元に戻りません。同じモーターへ複数の処理から同時に命令や配線設定の変更をしないでください。実機テストは所有者が担当し、自動試験の成功は実機検証済みを意味しません。


v0.23.1：下部アドバイスを16pxに拡大し、長文の折り返しに対応。スピンターン前を余白と寸法設定の案内で区切り、PID入力をkp・ki・kdと表示します。マニュアルを画面のグループ順に全20章へ再編集し、センサ関連を一章へまとめました。


v0.23.2：編集エリア右上に「全体を見る」を追加。パレットを閉じ、未接続ブロック・マイブロックも含む全配置を収めます。配置や接続は変えず、拡大と縮小だけを調整します。空のワークスペースでも使用できます。


v0.23.3：ヘッダーのPDF横にマニュアルの「HTML版」を追加。プロジェクト名・プログラム名を含む行とブロックグループの背景を淡い青にし、SBLとの見分けをつけやすくしました。


v0.24.0：マイブロックに数値の戻り値を追加しました。作成画面で「数値を返す」を選び、丸い呼び出しを数値欄へ差し込みます。途中で値を返す終了命令、保存・読み込み、別作品への書き出し・読み込み、サンプルMyBlockReturnに対応。[v0.24.0マニュアル（旧版）](docs/manual-v0.24.0/README.md)。実機確認待ちです。


v0.24.1：サンプルをSBLと同じ「選ぶ」プルダウンへ統一しました。24種類から選択でき、編集中は共通の確認画面を表示します。キャンセル時は編集内容を残し、選択欄を戻すため同じサンプルも開き直せます。


v0.25.2：マイブロックに名前付きの戻り値を最大8個まで追加できます。丸い呼び出しの「戻り値」で使用する値を選べます。各呼び出しで定義内の命令を再実行します。複数値の早期復帰、保存・マイブロック集の再利用、サンプルMultiReturnに対応。青い背景を一段濃くしました。[v0.25.2マニュアル（旧版）](docs/manual-v0.25.2/README.md)。複数の戻り値の実機動作は確認待ちです。


v0.25.2：動きの速度を−100〜100％へ統一。負の速度は表示方向と逆、有限動作の0は禁止。加減速・スピンの方向補正にも反映。実機確認は所有者が担当します。


v0.25.3：「動き」に「停止」を追加。共通設定の左右モーターだけをブレーキ停止し、次の命令へ進みます。左右設定が必要で、タイヤ直径・トレッドは不要です。保存・マイブロック集へ対応。実機確認待ち。


v0.25.4：接続パネルを編集領域と横並びに変更。閉じたときの幅の復元と、小さい画面でのツールバーの折り返しに対応。非表示の分類パレットの幅をBlocklyの表示範囲から除外し、全体表示のずれも修正しました。開閉・幅変更25状態、ブロック操作、282件の自動テストを確認。[v0.25.4マニュアル（旧版）](docs/manual-v0.25.4/README.md)の第2章に新しい操作を掲載。実機通信の追加確認は未実施です。



## v0.25.5: 日本語 / English

右上から表示言語を切り替えます。ブロック・ボタン・案内を切り替え、入力した名前・文字・接続は維持します。表示再構築によりUndo履歴はクリアされます。言語はブラウザに保存し、作品ファイルには依存させません。通信中は切り替えできません。

Choose Japanese or English at the top right. Blocks, controls and help change language; user names, text and the connection remain unchanged. Switching rebuilds the display and clears undo history. Language is saved in this browser, independently of project files. Wait for communication to finish before switching. Native browser/OS prompts and external device errors may use their own language.

[English manual (PDF)](docs/manual-v0.25.5-en/EV3-Block-Lab-Manual-v0.25.5-en.pdf) / [HTML](docs/manual-v0.25.5-en/EV3-Block-Lab-Manual-v0.25.5-en.html)

英語版は全20章・23ページ、日本語版は全20章・42ページです。自動テストとブラウザ確認は実機テストの代わりではありません。


## v0.25.6：動きグループの加速・減速

「動き」の寸法設定の下に、モーターと共通の加減速ブロックを追加しました。前進・後退・スピン・ピボットに加え、ステアリングと左右別速度の角度・時間指定にも台形・S字を適用します。左右の指定角度・正逆方向・速度比を反映し、各ポートの停止方法を維持します。連続走行・即時停止・パワー命令は従来どおり対象外です。

「動きの加減速」サンプルを追加。設定は実行順で共有し、設定用マイブロックでも使えます。短時間では最高速度と加減速区間を圧縮し、整数％・整数度による丸めがあります。実際の軌跡・停止精度は実機確認待ちです。

Finite steering and separate-speed angle/time moves now use the shared trapezoid/S-curve setting. The same setting block is available in Motors and Movement. Continuous motion and immediate stops remain unchanged. The Movement ramp profiles sample compares both shapes. Japanese/English PDF and HTML manuals are updated to v0.25.6 (43 / 18 pages). Hardware validation remains pending.

## EBL-RTソースの収録

`targets/eblrt-web/`に今回の公開Web版ソース、`targets/eblrt-windows/`に更新ZIP内のアプリソースを収録しています。独立したEBL-RTリポジトリが接続されていないため、このリポジトリで対象別に管理します。SDK・コンパイラ・Electron本体・インストール済み依存パッケージ・分割ダウンロードは収録しません。Windowsアプリは[公式配布先](https://ev3rt-block-lab-private.davinichi-9576.chatgpt.site/evaluation.html#windows)の一式／更新ZIPを使ってください。収録コードだけでWindows配布一式を再現できるとするものではありません。

元ソースとファイル照合情報は[記録](docs/numeric-input-source-provenance.json)を参照してください。EBL321件・EBL-RT419件（各1件の外部参照試験をスキップ）、Windows配布編集処理82件の試験が成功しました。Windows固有の転送対象切替を含む2つのWeb用試験はWindows抽出試験の対象から除外しました。実機転送・走行とWindowsネイティブ画面の実起動は今回未確認です。


## 利用ライセンス・免責（2026-11-29）

教育目的（有料授業・研修を含む）の利用条件を定め、機器損傷・データ消失等の免責を追加しました。故意・重大な過失、消費者契約法上の消費者契約に該当する場合、その他法令上免責できない場合は免責対象外です。第三者ライセンス・過去の許諾は変更しません。実行処理の変更はありません。

[全文（日本語・English）](LICENSE.txt)

