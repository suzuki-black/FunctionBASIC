# Changelog

本ファイルは主要な変更を記録する。書式は [Keep a Changelog](https://keepachangelog.com/) 準拠、
バージョンは `editor/app.js` の `APP_VERSION` と `src-tauri/tauri.conf.json` の `version` に一致させる。
0.1.44 以前の詳細は git 履歴を参照。

## [0.3.1] - 2026-12-20

### Security
- **デスクトップ版（Tauri/Rust）の依存脆弱性を解消**：`cargo update` で RUSTSEC 7件を修正（`cargo audit` で 0 件確認）。
  - `serde_json` 1.0.150 → 1.0.157（RUSTSEC-2026-0649/0650/0659：untrusted 入力でのスタックオーバーフロー等）
  - `url` 2.5.8 → 2.5.9（RUSTSEC-2026-0592：ネスト `blob:` URL で `Url::origin()` がスタックオーバーフロー）
  - `cookie` 0.18.1 → 0.18.4（RUSTSEC-2026-0594）
  - `quick-xml` 0.39.4 → 0.41.0（RUSTSEC-2026-0194/0195：XML DoS）。`tauri` 2.11.3 → 2.13.1 の更新に伴い推移依存ごと昇格。
  - 残る警告は zbus 系 unmaintained（Linux 専用・Mac 配布物に不在・脆弱性ではない）。ブラウザ版（GitHub Pages）は Rust/Node を含まないため元から非該当。

### Added
- **縦スクロールSTG 公開サンプル（「零の咆哮」の元ゲーム）**：`examples/vstg-fast.msxb`（`FAST_STGFRAME` 全ASM・turbo R ~48fps）と純BASIC twin `examples/vstg-basic.msxb`（素の PUT SPRITE＋R#23 ハードスクロール・~9fps）の対。BGM ライブラリ `examples/lib/vstg-bgm.msxb`（軍艦マーチ・瀬戸口藤吉 1900・PD）。README 英日に「目玉サンプル #3」を追加し [零の咆哮（BattleshipProtoR）](https://github.com/suzuki-black/BattleshipProtoR) へリンク。

### Fixed
- **diff ガイドのエラーコード誤記**（`docs/00-msx-basic-diff.md` / `.en.md`）：単行 IF のエラーを `E_SYNTAX` → `E_IF_SINGLE_LINE`、`GOTO`/`GOSUB` 行を存在しない `E_GOTO` → `E_SYNTAX` に修正（実装で裏取り）。

## [0.3.0] - 2026-12-20

### Added
- **条件コンパイル `#IF` / `#IFDEF`**：定数や定義済みシンボルでブロックを取捨選択できる（P0 変換エンジン＋P1 エディタUI）。デバッグ版/実機版の出し分け等に。
- **文字列整形ヘルパ `fmt`**：`INCLUDE "lib/fmt.msxb"` で `FORMAT$(n%, w%, p$)`（非負整数を幅 `w%` に右詰め・先頭1文字で左埋め＝スコアは `"0"`）と `PADL$` / `PADR$`。定番の `RIGHT$("0000"+STR$(n),w)` を隠す。
- **縦スクロールSTG 公開ライブラリ**：`examples/lib/fast-scroll.msxb`（FAST_VSCROLL / COPY / TILEFEED の3肝）と `examples/lib/fast-stg.msxb`（スクロール＋タイル供給＋当たり＋全スプライト移動描画を1 USR に畳んだフレームエンジン FAST_STGFRAME、背景破壊フック付き）。
- **ESERAMair 実機配信 CLI（`eseramair.mjs`）**：`.msxb` を MSX-BASIC の ASCII セーブ形式に変換し、WiFi 付き似非RAMディスク **ESERAMair**（Raspberry Pi Pico 2W・REST API）へ配信して実機 turbo R で `RUN` できる。`deploy` / `build` のワンコマンド。通信は curl 相当（keep-alive 無し・1リクエストずつ）で同人ハードを固めない方針。手順は [docs/17](docs/17-eseramair-deploy.md)。
- **GitHub Pages 公開**：ブラウザ版エディタと英訳記事（story-en）を公開（WebMSX クレジット＋リンク付き）。README に「ブラウザで試す」導線（英日）。
- **メニュー言語を `?lang=en|ja` で選択**：URL クエリで切替＋`localStorage` に保存、サイドバーの i18n 漏れ修正。

### Changed / Performance
- **FAST の ASM 配置を DATA+READ 一括に**：従来の「1バイト=1 POKE」羅列を廃止し、ASM バイト列を `DATA`＋`READ` ループで一括配置。生成プログラムを大幅に縮小し、実機 turbo R の空き RAM に収まるように（複雑なゲームの律速だった RAM を緩和）。

### Fixed
- `?lang` がブラウザ前回値で固定される問題を解消（クエリ値を `localStorage` に保存）。
- WebMSX の大容量プログラム読み込みダイアログの確定処理。
- 英訳記事（story-en）の `FIND_ZERO` 例のバグ修正（`DIM` 後に 1..10 を埋めてから 0 を植える）ほか、解説と変換後コードの整合。

### Docs
- `docs/17-eseramair-deploy.md`（ESERAMair 実機転送）を新設。
- 機能一覧 FEATURES の整備、再帰の記述を実態へ修正 等。

## [0.2.0] - 2026-09-07

### Added
- **データファイルをプロジェクトの一員に**：`.txt` / `.dat` / `.csv` / `.mml` / `.asc` / `.tab` の
  テキストデータファイルをプロジェクトツリーの「データファイル」欄で追加・編集できる（欄ヘッダの
  「＋」から追加、拡張子込みで命名）。変換対象外のプレーンテキストとして扱い、`.dsk` / WebMSX 実行
  ペイロードへ**自動同梱**する（Rust で **Shift-JIS＋CRLF＋末尾 EOF(0x1A)** に整形。MSX Disk BASIC の
  `OPEN "NAME.TXT" FOR INPUT` / `LINE INPUT #1` で読める形）。大きなデータを `DATA`(=RAM) でなく
  ディスクへ外出しでき、`OPEN … FOR APPEND` で追記もできる。編集は UTF-8、Shift-JIS 化できない文字は
  保存時に拒否。当面はテキスト／Shift-JIS のみ。
- **「外す」と「削除」の分離**（`.msxb`・データファイル共通）：**⏏ プロジェクトから外す**（ディスクの
  実体は残す／除外リストでフォルダ再読込時の復活を防止・元に戻せる）と **🗑 削除**（OS のゴミ箱へ移動＝
  復元可能・確認あり、`trash` crate）。ブラウザ版（ディスク無し）はどちらもプロジェクト内除去のみ。
- **サイドバーのインライン名前変更**：ファイル名のダブルクリック、または ✎ でその場編集（Enter 確定・
  Esc 取消）。`.msxb`・データファイル共通。
- **エディタの独立タブ化**：📄データファイル・📦ライブラリを「構造化BASIC」タブと**常に併置**（どのタブ
  表示中でも消えない）。各タブはクリックで切替、✕ で閉じてもプロジェクトからは外さない。

### Fixed
- データ／ライブラリ表示中にビルド・実行するとエディタの表示内容をソースとして読み込み、実行が偽エラーに
  なる不具合を修正（`activePath` はソース表示時のみ有効。診断・変換・WebMSX 実行すべてに反映）。
- WebMSX 実行の即時フィードバックを追加（押下で Run タブへ即切替＋「起動中…」表示。データ／ライブラリ
  表示中でも起動と main 実行が分かる）。

### Security
- `esc()` が `"` と `'` もエスケープするよう修正（ツリー行の属性へ差し込むファイル名に引用符が入っても
  属性を破壊・イベントハンドラを注入できないように。ディスク由来の未サニタイズ名を一括で安全化）。
- Tauri コマンド `save_source` にパストラバーサル検証（区切り・親参照・絶対パスを拒否。`read_binary` /
  新規 `trash_file` と同じ規則）を追加。

## [0.1.49] - 2026-09-02

### Added
- **音楽ツール：ディスク保存/読込**：曲（可逆な MML方言 `.mml`）をファイルへ保存・読込する
  「💾 保存(.mml) / 📂 開く(.mml)」。デスクトップはネイティブダイアログ（Rust `save_text_file` /
  `open_text_file`。パスは常にユーザーがダイアログで選択）、ブラウザはダウンロード／`<input type=file>`。
- **音楽ツール：一時保存（自動退避）＋閉じる確認**：編集のたびに退避（デスクトップ＝プロセス内メモリ
  `MusicAutosave` ／ ブラウザ＝localStorage）し、開き直すと**自動復元**（本体終了で消える＝一時的）。
  未保存の変更がある状態で閉じると「変更があります。保存しますか？（保存して閉じる／保存せず閉じる／
  キャンセル）」（Tauri `onCloseRequested`＋確認後 `destroy` ／ ブラウザは `beforeunload`）。
- **音楽ツール：本体言語に追従**：起動時に本体の言語を `?lang=` で受け取り、UI・操作説明・メッセージ・
  ウィンドウタイトルを英/日で完全切替（`open_music_tool` が言語を検証して渡す）。

### Fixed
- **グライドの保存↔読込で形が壊れる（2件）**：
  - `songToMml` がグライドを半音ランへ展開して書き出し、読み戻す構文が無かったため、往復で
    `glideTo`（1音符＋滑り先＝斜線1本）が失われ、バラバラの小音符列（途切れた点線）になっていた。
    → MML方言に **グライド記法 `~<滑り先>`** を追加し展開せず保持。半音ランへの展開は **MSX 出力
    （PLAY/feeder）時のみ**。
  - 単一MML長で表せない音長（16分刻みで 60/108/120/132tick 等）を「同音の再アタック（`C4C16`）」で
    書いていたため、読込で複数音符に分裂し、グライドが末尾断片にだけ付いて斜線がほぼ垂直に化けていた。
    → 方言は **タイ `&`（`C4&16`）** で1音符を維持し読込で長さ加算。MSX PLAY 出力には `&` を出さず
    従来の再アタックのまま（実機互換・合計 tick 同一）。
  - 往復で 1音符／長さ／glideTo をすべて保持（回帰テスト追加、全 446 pass）。`docs/16` に `~`・`&` を明記。

## [0.1.48] - 2026-08-30

### Added
- **音楽ツール大幅強化（ピアノロール＋プレイ中BGM＋ピッチスライド）**:
  - **BGMフィーダ生成（`--player feeder`）**: プレイ中の常時BGM用の**非ブロック**再生コード
    （`<prefix>_LOAD`/`_START`/`_TICK`/`_STOP` ＋ 小節ごとの `DATASET`）。MSX の PLAY は
    1chあたり128Bキューで満杯だとブロックするため、`PLAY(0)=0` で次の数小節を積む定石で実装。
  - **ピアノロールGUIを標準操作に**（OSS/FL・LMMS準拠）: **ドラッグで描画**（長さ＝ドラッグ量）、
    **右端でリサイズ／本体で移動／右クリックで削除**、単クリックは**直近の長さ**。ドロップダウンは
    「既定長」に降格。カーソルも文脈で変化。
  - **ピッチスライド2種**: **グライド**（音符を `Shift`+ドラッグで滑り先へ→半音下降ランとして MML/PLAY 出力）と、
    **急降下SFX**（PSG の音程レジスタを直接スイープする `SFX_DROP()` 生成。`music.mjs sfx` / GUI「→ SFX(急降下)」）。
    ※標準 MSX MML にポルタメント命令は無いため、前者は高速ラン、後者はレジスタ直書きで実現。
  - **操作方法パネルを音楽ツール窓内に常時表示**（打ち込み・ツールバー・書き出しの全操作）。

### Fixed
- **グライドの音長が最大~10%短くなり3声の同期が崩れる**: 半音ラン展開で刻み長に `floor(dur/n)` を
  使い（`L64` グリッド外の半端が発生）、出力側が単一MML長へ丸めて端数を捨てていた（音符のみ・休符は非対称）。
  刻みを `L64`（3tick）グリッドの倍数へ量子化し、単一長で表せない端数も**連結（tie）で出し切る**よう修正。
  グライドを含め `Song→PLAY`/`Song→MML` で**発音の合計 tick を元の音符長と厳密一致**（回帰テスト追加）。
  **MML化の限界**を `docs/16` に明文化し README 英日にも要約を追記。
- **音楽ツールの PLAY 出力が実機で Illegal function call**: MSX-BASIC の PLAY は `<`/`>`（オクターブシフト）を
  解釈せずエラーになる。オクターブ変更を必ず `O<n>` で出力するよう修正（WebMSX 実機で確認）。範囲外オクターブ
  （O0/O9）も O1–O8 にクランプ。オクターブをまたぐ曲・グライドが実機で鳴らなかった問題を解消。
- **デスクトップ版で音楽ツールがメニューから開けなかった**: Tauri の WebView が `window.open` を弾くため、
  Rust コマンド `open_music_tool`（AppHandle で別 WebviewWindow を生成）へ変更。

## [0.1.47] - 2026-08-27

### Added
- **音楽ツール（MML方言 ⇄ 読みやすい PLAY 文）**: 音符を「読みやすい構造化BASICの `PLAY` 文」に
  書き出し、既存の `PLAY` 文を音符へ戻す（デコンパイル）ツール群。中間フォーマット＝MML方言、
  整形（読みやすいPLAY化）は FunctionBASIC が持つ。
  - 共有コア `src/music/mml.ts`（Song ⇄ MML方言 ⇄ PLAY文。1小節=1 PLAY・`O`/`L`明示・3声を休符で
    等長化＝再生同期を保証）と `src/music/decompile.ts`（`.msxb` の `PLAY` 抽出。非リテラルはスキップ＋警告）。
  - CLI `music.mjs`（`import` / `export`＝デコンパイル / `roundtrip`、stdin/stdout フィルタ）。
  - ピアノロールGUI `editor/mml-piano.html`（3声打ち込み・Web Audio試聴・MML/PLAY 入出力）。
    エディタ「実行 → 音楽ツール（ピアノロール）…」から起動。CLIと同じコアを再利用。
  - 対応MMLサブセット：音名 `A`–`G`＋`#`/`+`/`-`、`O`/`<`/`>`、`L`＋付点、`R`、`T`、`V`。`S`/`M`/`Q`/`N`
    はパススルー＋警告。FM（MSX-MUSIC）は将来対応。
  - 仕様書 `docs/16-music-tool.md`、テスト `test/music.test.ts`（6件）、README 英日に追記。

### Fixed
- **README デモ／初期サンプルの配列0初期化バグ**: MSX-BASIC は `DIM` で数値配列を 0 初期化するため、
  旧デモの `A(3)=0` は無意味（`A(1)` が既に 0）で、結果が誤って `FOUND=1 AT 1` になっていた。配列を
  1..10 で埋めてから index 3 に 0 を置く正しい形に修正（`FOUND=1 AT 3`）。新規プロジェクトの**初期
  サンプル（`editor/app.js` の `SAMPLE`）も同修正**。`examples/find-zero.msxb` を追加、`test/transform.test.ts`
  のゴールデン出力を更新、README 英日スニペットに配列0初期化の注記を追加、ヒーロー画像4枚を撮り直し。

## [0.1.46] - 2026-08-22

### Added
- **静的コストプロファイラ（`src/analyze/cost.ts` / CLI `cost.mjs` / エディタ統合）**:
  MSX BASIC を実行せずに「毎フレームの重い所」を推定する静的解析。
  - 実機較正した turbo R (R800) の命令別コスト（`research/calib.msxb` で計測。整数/配列/実数/
    文字列/制御/数学/VDP/描画/GRP出力）を AST に付与して積算。
  - 関数の self / inclusive、ループ反復数の畳み込み（CONST＋単一定数グローバル）、
    到達可能性（DCE 集合＝変換後に出る関数）判定、インライン ASM の Z80 T-state 概算＋
    後方分岐ループ検出。トップレベル WHILE をツリー化し状態分岐を分離表示。
  - エディタ「実行 → コスト解析（重い所）… / Run → Cost analysis (hotspots)…」：毎フレーム木・
    関数順位・未使用(DCE)・関数ドリルダウンをモーダル表示、突出箇所は `◆` 注記、
    テキストコピー / JSON 保存。文法エラー時・フレームループ無し時・内部例外は安全表示。
  - FAST ライブラリ対応：`INCLUDE` を既存の解決経路で展開し、未使用のライブラリ関数は
    「DCE 除去」と明示して計上しない。
  - 仕様書 `docs/15-cost-analyzer.md`、テスト `test/cost.test.ts`（6件）、README 英日に追記。

## [0.1.45] - 2026-08-20

### Added
- **車よけレース例（`examples/highway-nofast.msxb` / `examples/highway-fast.msxb`）**:
  FAST ライブラリの有用性を「同じゲームの before/after」で見せる題材。
  - nofast＝純BASIC：OAM へ Y だけ `VPOKE` 直書き、路面マーカーが共有する1文字の8バイト
    パターンを毎フレームずらして路面全体をスクロール、敵車はスロット別6色。低fpsでも大きく
    飛ばして「スピード感」を出す割り切り。
  - fast＝全ASMホットループ `HWFRAME`：移動＋OAM描画＋画面端の折返し＋乱数レーン＋当たり＋
    路面スクロールを1本のASMに畳み、配列 `VARPTR` は起動時に1回だけキャッシュ。BASIC は入力と
    スコアだけ。真の60fps・ピクセル単位のぬるぬる、2枚重ねの2色カラフルな車。
- **ブロック崩し例（`examples/blocks.msxb`）**: 10面（DATA）＋ブロック耐久度（1〜3）＋壊れない
  金ブロック（クリア条件は金を除外）＋文字エンディング。SCREEN 2 ＋グラフィック文字（`OPEN "GRP:"`）。
- **`FAST_MOVEDRAW`（`examples/lib/fast.msxb`）**: 移動（`FAST_MOVEV`）と描画（`FAST_SPRITES`）を
  1パスに束ねたプリミティブ。
- **`FAST_BIGSPRITES`（32x32合成スプライト）** / **`FAST_MOVEV`（per-object 速度の一括移動）**。
- **`W_SPRITE_BEFORE_SCREEN` / `W_TEXT_IN_BITMAP_SCREEN` 警告**: (1) トップレベルで `SCREEN` より
  前の `SPRITE` 定義（後続 `SCREEN` がパターンテーブルを消す）、(2) ビットマップ画面（`SCREEN>=2`）
  での素の `PRINT`（表示されない）を検出。誤検知ほぼゼロ狙いの高確度ケースのみ。コード生成は無変更。
- **ドキュメント（`docs/fast-library.md`）**: FAST ライブラリの有用性を車よけレースで測る英日ガイド。
  速度化の2段階（差し込むバッチ命令 → ホットループ丸ごとASM）と使い分けを解説。README からリンク。

### Fixed
- **1行IF化（tryOneLineIf）のコメント破壊**: `THEN` 本体にコメントを含むネスト `IF` を `:` 連結で
  1行化すると、`:'コメント` 以降が全部コメント扱いになり後続の文が消える／長い日本語コメントで
  物理255バイト超（`E_LINE_TOO_LONG`）になる不具合を修正（本体にコメントがあればブロック形式で出力）。

### Perf
- **DCE**: 呼ばれない `FUNCTION` の ASM をプロローグに出力しない（未使用の FAST 関数が `INCLUDE` で
  全展開される無駄を解消）。

## [0.1.44] - 2026-08-11

### Added
- **FAST ライブラリ（`examples/lib/fast.msxb`）**: 速度が要る所だけ使う opt-in のバッチ・プリミティブ集。
  「描く／動かす／当てる」の3系統:
  - 描く: `FAST_SPRITES`（OAM一括）/ `FAST_TILES`（タイル列挙）/ `FAST_TILEGRID`（生存マスク直走査）
  - 動かす: `FAST_DRIFT`（群を等速移動＋X/Y軸リングラップ）/ `FAST_STREAM`（弾・粒子を active だけ移動し画面外で自動 deactivate、生存数を返す）
  - 当てる: `FAST_COLLIDE`（全弾×全敵の AABB 当たりを1回のASMで）
- **適用ガイド（`examples/lib/fast-guide.md`）**: turbo R 実測ベースの性能モデルと判断ガイド。
  「動かす」系の交差点 N≒7（8体以上でFAST有利、7体以下は素のBASICが速い）を実測で明記。
- **Z80 インラインアセンブラの命令拡張**: `EX`（DE,HL / (SP),HL / AF,AF）、CB系シフト・ビット
  （`BIT`/`RES`/`SET`/`RLC`…）、ブロック転送（`LDIR` 等）、`ADC/SBC HL,rr`、16bitメモリLD、`JP (HL)` ほか。
- **`W_FOR_EMPTY_RANGE` 警告**: 定数で空と確定する `FOR`（例 `FOR I=32 TO 31`）を検出。
  MSX-BASIC は空範囲でも本体を1回実行するため（下側判定）、静かなバグを未然に知らせる。コード生成は無変更。

### Fixed
- **const-inline のスコープ修正**: 呼び出し側スコープの `CONST` が、同名の `FUNCTION` パラメータを
  const-inline で上書きしていたバグを修正（パラメータが同名グローバル `CONST` をシャドウ）。
- **パーサ**: `BLOAD`/`BSAVE` の `,S`（VRAM）フラグを変数化・改名しないよう修正（従来 `,R` のみ保護）。
- **字句解析（checkSjis）**: 双方向/斜め矢印（`↔↕↖↗↘↙` = U+2194..2199）を Shift-JIS 外として
  ソース位置つきに検出（従来は近似レンジを素通りし、保存時のSJISエンコードで初めて失敗していた）。

### Chore
- `research/`（版権物クローン等・ローカル限定の研究用）を gitignore に追加。
