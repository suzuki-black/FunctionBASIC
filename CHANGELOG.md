# Changelog

This file records the notable changes. The format follows [Keep a Changelog](https://keepachangelog.com/);
versions match `APP_VERSION` in `editor/app.js` and `version` in `src-tauri/tauri.conf.json`.
For details before 0.1.44, see the git history. (Each entry is English first, then Japanese.)

本ファイルは主要な変更を記録する。書式は [Keep a Changelog](https://keepachangelog.com/) 準拠、
バージョンは `editor/app.js` の `APP_VERSION` と `src-tauri/tauri.conf.json` の `version` に一致させる。
0.1.44 以前の詳細は git 履歴を参照。（各エントリは英語→日本語の順。）

## [0.3.1] - 2026-12-20

**English**

### Security
- **Resolved dependency vulnerabilities in the desktop build (Tauri/Rust)**: `cargo update` fixed 7 RUSTSEC advisories (confirmed 0 with `cargo audit`).
  - `serde_json` 1.0.150 → 1.0.157 (RUSTSEC-2026-0649/0650/0659: stack overflow on untrusted input, etc.)
  - `url` 2.5.8 → 2.5.9 (RUSTSEC-2026-0592: `Url::origin()` stack overflow on nested `blob:` URLs)
  - `cookie` 0.18.1 → 0.18.4 (RUSTSEC-2026-0594)
  - `quick-xml` 0.39.4 → 0.41.0 (RUSTSEC-2026-0194/0195: XML DoS). Promoted together with its transitive dependency as part of updating `tauri` 2.11.3 → 2.13.1.
  - The remaining warnings are the unmaintained zbus family (Linux-only, absent from the Mac distribution, not a vulnerability). The browser version (GitHub Pages) contains no Rust/Node, so it was never affected.

### Added
- **Vertical-scroll STG public example (the game behind "Roar of Zero")**: a pair of `examples/vstg-fast.msxb` (`FAST_STGFRAME`, all-ASM, turbo R ~48fps) and the pure-BASIC twin `examples/vstg-basic.msxb` (plain PUT SPRITE + R#23 hardware scroll, ~9fps). BGM library `examples/lib/vstg-bgm.msxb` (Warship March / 軍艦マーチ, 瀬戸口藤吉 1900, PD). Added "Featured example #3" to the README (EN/JP) with a link to [零の咆哮（BattleshipProtoR）](https://github.com/suzuki-black/BattleshipProtoR).

### Fixed
- **Error-code typo in the diff guide** (`docs/00-msx-basic-diff.md` / `.en.md`): corrected the single-line IF error from `E_SYNTAX` → `E_IF_SINGLE_LINE` and the `GOTO`/`GOSUB` lines from the nonexistent `E_GOTO` → `E_SYNTAX` (verified against the implementation).

**日本語**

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

**English**

### Added
- **Conditional compilation `#IF` / `#IFDEF`**: select or drop blocks by constants or defined symbols (P0 transform engine + P1 editor UI). For building debug vs. real-hardware versions, etc.
- **String-formatting helper `fmt`**: via `INCLUDE "lib/fmt.msxb"`, `FORMAT$(n%, w%, p$)` (right-justify a non-negative integer to width `w%`, left-padded with the first character; the score uses `"0"`) and `PADL$` / `PADR$`. Hides the usual `RIGHT$("0000"+STR$(n),w)`.
- **Vertical-scroll STG public library**: `examples/lib/fast-scroll.msxb` (the three essentials FAST_VSCROLL / COPY / TILEFEED) and `examples/lib/fast-stg.msxb` (the frame engine FAST_STGFRAME, which folds scroll + tile feed + collision + all-sprite move-and-draw into a single USR, with a background-destruction hook).
- **ESERAMair real-hardware deploy CLI (`eseramair.mjs`)**: converts a `.msxb` to MSX-BASIC ASCII save format and delivers it to the WiFi-equipped pseudo-RAM-disk **ESERAMair** (Raspberry Pi Pico 2W, REST API) to `RUN` on a real turbo R. One-command `deploy` / `build`. Communication is curl-equivalent (no keep-alive, one request at a time) so as not to hang the homebrew hardware. Steps in [docs/17](docs/17-eseramair-deploy.md).
- **GitHub Pages published**: the browser editor and the English-translated article (story-en) are published (with WebMSX credit and link). README gets a "Try in browser" path (EN/JP).
- **Select the menu language with `?lang=en|ja`**: switch via URL query + save to `localStorage`, with a sidebar i18n fix.

### Changed / Performance
- **FAST ASM placement moved to a bulk DATA+READ**: dropped the old "1 byte = 1 POKE" listing and now place the ASM byte sequence in bulk with a `DATA` + `READ` loop. Greatly shrinks the generated program so it fits in the free RAM of a real turbo R (easing the RAM that bottlenecked complex games).

### Fixed
- Fixed `?lang` being stuck at the browser's previous value (the query value is now saved to `localStorage`).
- Fixed the confirmation handling of WebMSX's large-program load dialog.
- Fixed a bug in the `FIND_ZERO` example of the English-translated article (story-en) (fill 1..10 after `DIM`, then plant the 0), among others, aligning the explanation with the converted code.

### Docs
- Added `docs/17-eseramair-deploy.md` (ESERAMair real-hardware transfer).
- Tidied the FEATURES list, corrected the description of recursion to match reality, etc.

**日本語**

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

**English**

### Added
- **Data files become first-class project members**: add/edit text data files `.txt` / `.dat` / `.csv` / `.mml` / `.asc` / `.tab` in the "Data files" pane of the project tree (add from the pane header's "+", name them with the extension). They are treated as plain text excluded from conversion and **auto-bundled** into the `.dsk` / WebMSX run payload (formatted in Rust as **Shift-JIS + CRLF + trailing EOF (0x1A)**, a form readable by MSX Disk BASIC's `OPEN "NAME.TXT" FOR INPUT` / `LINE INPUT #1`). Large data can be moved out to disk instead of `DATA` (= RAM), and `OPEN … FOR APPEND` can append. Editing is UTF-8; characters that cannot be encoded to Shift-JIS are rejected on save. For now, text / Shift-JIS only.
- **"Eject" and "Delete" separated** (common to `.msxb` and data files): **⏏ Eject from project** (the file stays on disk / an exclusion list prevents it reappearing when the folder is reloaded; reversible) and **🗑 Delete** (move to the OS trash = recoverable, with confirmation, `trash` crate). In the browser version (no disk) both only remove from the project.
- **Inline rename in the sidebar**: double-click the filename, or ✎, to edit in place (Enter to confirm, Esc to cancel). Common to `.msxb` and data files.
- **Independent editor tabs**: 📄 Data files and 📦 Library are **always placed alongside** the "Structured BASIC" tab (they never disappear whichever tab is shown). Click a tab to switch; closing with ✕ does not eject it from the project.

### Fixed
- Fixed a bug where building/running while the data/library view was shown read the editor's displayed content as source, turning the run into a false error (`activePath` is now valid only while source is shown; reflected in diagnostics, conversion, and WebMSX run).
- Added immediate feedback for WebMSX execution (press switches to the Run tab at once and shows "Starting…", so start and main-run are visible even while the data/library view is shown).

### Security
- Fixed `esc()` to also escape `"` and `'` (so a quote in a filename injected into a tree-row attribute can neither break the attribute nor inject an event handler; blanket-sanitizes unsanitized disk-derived names).
- Added path-traversal validation to the Tauri command `save_source` (reject separators / parent references / absolute paths; same rules as `read_binary` / the new `trash_file`).

**日本語**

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

**English**

### Added
- **Music tool: disk save/load**: save/load a song (the reversible MML dialect `.mml`) to/from a file via "💾 Save (.mml) / 📂 Open (.mml)". Desktop uses native dialogs (Rust `save_text_file` / `open_text_file`; the path is always chosen by the user in the dialog); the browser uses download / `<input type=file>`.
- **Music tool: temporary autosave + close confirmation**: stashes the song on every edit (desktop = in-process memory `MusicAutosave` / browser = localStorage) and **auto-restores** on reopen (cleared when the app exits = temporary). Closing with unsaved changes asks "You have changes. Save? (Save and close / Close without saving / Cancel)" (Tauri `onCloseRequested` + `destroy` after confirming / the browser uses `beforeunload`).
- **Music tool follows the app language**: receives the app language via `?lang=` at launch and fully switches UI, help, messages and window title between EN/JA (`open_music_tool` validates and passes the language).

### Fixed
- **Glide shape broken across save↔load (2 issues)**:
  - `songToMml` was expanding a glide into a chromatic run on write with no syntax to read it back, so the round trip lost `glideTo` (one note + its slide target = a single diagonal) and produced a scattered run of small notes (a broken dotted line).
    → Added a **glide notation `~<target>` to the MML dialect**, kept without expansion. Expansion into a chromatic run happens **only on MSX output (PLAY/feeder)**.
  - Durations not expressible as a single MML length (60/108/120/132 ticks, etc. on a 16th grid) were written as "re-attacks of the same note (`C4C16`)", so load split them into multiple notes and a glide attached only to the trailing fragment, making the diagonal almost vertical.
    → The dialect keeps one note with a **tie `&` (`C4&16`)** and sums the length on load. MSX PLAY output emits no `&` and keeps the old re-attack (real-hardware compatible, same total ticks).
  - The round trip now preserves note / length / glideTo entirely (regression tests added, all 446 pass). `~` and `&` are documented in `docs/16`.

**日本語**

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

**English**

### Added
- **Major music-tool overhaul (piano roll + in-game BGM + pitch slide)**:
  - **BGM feeder generation (`--player feeder`)**: **non-blocking** playback code for continuous in-game BGM (`<prefix>_LOAD`/`_START`/`_TICK`/`_STOP` + a per-measure `DATASET`). MSX's PLAY blocks when its per-channel 128-byte queue is full, so this uses the standard idiom of stacking the next few measures while `PLAY(0)=0`.
  - **Piano-roll GUI made the standard interaction** (following OSS/FL and LMMS): **drag to draw** (length = drag amount), **resize at the right edge / move by the body / right-click to delete**, a single click = the most recent length. The dropdown is demoted to "default length". The cursor also changes by context.
  - **Two pitch slides**: **glide** (`Shift`+drag a note to the slide target → emitted as a descending chromatic run in MML/PLAY) and **dive SFX** (generates `SFX_DROP()`, which sweeps the PSG tone register directly; `music.mjs sfx` / GUI "→ SFX (dive)"). Since standard MSX MML has no portamento command, the former uses a fast run and the latter writes registers directly.
  - **Controls panel always shown inside the music-tool window** (all of input, toolbar, export).

### Fixed
- **Glide length shortened by up to ~10%, breaking 3-voice sync**: the chromatic-run expansion used `floor(dur/n)` for the step length (producing an off-`L64`-grid remainder), and the output side rounded to a single MML length and dropped the remainder (notes only, rests asymmetric). Fixed by quantizing the steps to a multiple of the `L64` (3-tick) grid and **emitting the remainder as a tie** even when a single length can't express it. Glides and all, `Song→PLAY`/`Song→MML` now make the **total sounding ticks exactly match the original note length** (regression test added). The **limits of MML output** are now documented in `docs/16`, with a summary added to the README (EN/JP).
- **Music tool's PLAY output raised Illegal function call on real hardware**: MSX-BASIC's PLAY does not interpret `<`/`>` (octave shift) and errors. Fixed to always emit octave changes as `O<n>` (verified on WebMSX). Out-of-range octaves (O0/O9) are also clamped to O1–O8. Resolves songs/glides that cross octaves not sounding on real hardware.
- **Music tool couldn't be opened from the desktop menu**: Tauri's WebView blocks `window.open`, so changed to the Rust command `open_music_tool` (which creates a separate WebviewWindow via AppHandle).

**日本語**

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
  解釈せずエラーになる。オクターブ変更を必ず `O<n>` で出力するよう修正（WebMSX で確認）。範囲外オクターブ
  （O0/O9）も O1–O8 にクランプ。オクターブをまたぐ曲・グライドが実機で鳴らなかった問題を解消。
- **デスクトップ版で音楽ツールがメニューから開けなかった**: Tauri の WebView が `window.open` を弾くため、
  Rust コマンド `open_music_tool`（AppHandle で別 WebviewWindow を生成）へ変更。

## [0.1.47] - 2026-08-27

**English**

### Added
- **Music tool (MML dialect ⇄ readable PLAY statements)**: a toolset that writes notes out as "readable structured-BASIC `PLAY` statements" and turns existing `PLAY` statements back into notes (decompile). The interchange format = an MML dialect; the formatting (into readable PLAY) belongs to FunctionBASIC.
  - Shared core `src/music/mml.ts` (Song ⇄ MML dialect ⇄ PLAY statements. One measure = one PLAY, `O`/`L` explicit, three voices padded to equal length with rests = playback sync guaranteed) and `src/music/decompile.ts` (extract `PLAY` from a `.msxb`; non-literals are skipped + warned).
  - CLI `music.mjs` (`import` / `export` = decompile / `roundtrip`, stdin/stdout filter).
  - Piano-roll GUI `editor/mml-piano.html` (3-voice input, Web Audio preview, MML/PLAY I/O). Launched from the editor's "Run → Music tool (piano roll)…". Reuses the same core as the CLI.
  - Supported MML subset: note names `A`–`G` + `#`/`+`/`-`, `O`/`<`/`>`, `L` + dots, `R`, `T`, `V`. `S`/`M`/`Q`/`N` pass through + warn. FM (MSX-MUSIC) planned.
  - Spec `docs/16-music-tool.md`, tests `test/music.test.ts` (6), added to the README (EN/JP).

### Fixed
- **Array zero-init bug in the README demo / starter sample**: MSX-BASIC zero-fills numeric arrays on `DIM`, so the old demo's `A(3)=0` was a no-op (`A(1)` was already 0) and the result was wrongly `FOUND=1 AT 1`. Fixed to the correct form that fills 1..10 and then places a 0 at index 3 (`FOUND=1 AT 3`). The **new-project starter sample (`SAMPLE` in `editor/app.js`) was also fixed**. Added `examples/find-zero.msxb`, updated the golden output of `test/transform.test.ts`, added a note on array zero-init to the README (EN/JP) snippets, and reshot the four hero images.

**日本語**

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

**English**

### Added
- **Static cost profiler (`src/analyze/cost.ts` / CLI `cost.mjs` / editor-integrated)**:
  static analysis that estimates the "heavy per-frame spots" without running MSX BASIC.
  - Real-hardware-calibrated turbo R (R800) per-instruction costs (measured with `research/calib.msxb`: integer / array / real / string / control / math / VDP / draw / GRP output) attached to the AST and summed.
  - Function self / inclusive, loop-iteration folding (CONST + single constant global), reachability (the DCE set = functions emitted after conversion) decision, inline-ASM Z80 T-state estimate + backward-branch loop detection. Top-level WHILE is turned into a tree with state branches shown separately.
  - Editor "Run → Cost analysis (hotspots)…": shows the per-frame tree / function ranking / unused (DCE) / function drill-down in a modal, with a `◆` note on outliers, and text copy / JSON save. Safe display on syntax errors, no frame loop, and internal exceptions.
  - FAST-library aware: expands `INCLUDE` through the existing resolution path and does not count unused library functions (marked "DCE-removed").
  - Spec `docs/15-cost-analyzer.md`, tests `test/cost.test.ts` (6), added to the README (EN/JP).

**日本語**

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

**English**

### Added
- **Car-dodging racer example (`examples/highway-nofast.msxb` / `examples/highway-fast.msxb`)**:
  a "before/after of the same game" to show the FAST library's usefulness.
  - nofast = pure BASIC: writes only Y to OAM via `VPOKE`, scrolls the whole road surface by shifting the shared 8-byte pattern of the one road-marker character every frame, enemy cars in 6 per-slot colors. A deliberate choice that gives a "sense of speed" by jumping large distances even at low fps.
  - fast = the all-ASM hot loop `HWFRAME`: folds move + OAM draw + screen-edge wrap + random lanes + collision + road scroll into a single ASM routine, caching the array `VARPTR` once at startup. BASIC handles only input and score. True 60fps, pixel-smooth, two-layered two-color colorful cars.
- **Block-breaker example (`examples/blocks.msxb`)**: 10 stages (DATA) + brick durability (1–3) + unbreakable gold bricks (clear excludes gold) + a text ending. SCREEN 2 + graphic characters (`OPEN "GRP:"`).
- **`FAST_MOVEDRAW` (`examples/lib/fast.msxb`)**: a primitive that bundles move (`FAST_MOVEV`) and draw (`FAST_SPRITES`) into one pass.
- **`FAST_BIGSPRITES` (32x32 composite sprites)** / **`FAST_MOVEV` (per-object velocity bulk move)**.
- **`W_SPRITE_BEFORE_SCREEN` / `W_TEXT_IN_BITMAP_SCREEN` warnings**: detect (1) a `SPRITE` defined before `SCREEN` at top level (the following `SCREEN` clears the pattern table), (2) plain `PRINT` on a bitmap screen (`SCREEN>=2`, invisible). High-confidence cases only, aiming at near-zero false positives. Codegen unchanged.
- **Docs (`docs/fast-library.md`)**: an EN/JP guide that measures the FAST library's usefulness with the car-dodging racer. Explains the two stages of speed-up (drop-in batch primitives → the whole hot loop in ASM) and when to use which. Linked from the README.

### Fixed
- **Comment destruction in 1-line IF folding (tryOneLineIf)**: folding a nested `IF` whose `THEN` body contains a comment into one line with `:` made everything after `:'comment` a comment and dropped following statements / overflowed physical 255 bytes (`E_LINE_TOO_LONG`) with a long Japanese comment. Fixed to emit block form when the body contains a comment.

### Perf
- **DCE**: do not emit the ASM of an uncalled `FUNCTION` into the prologue (removes the waste of an unused FAST function being fully expanded via `INCLUDE`).

**日本語**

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

**English**

### Added
- **FAST library (`examples/lib/fast.msxb`)**: opt-in batch primitives used only where speed is needed. Three families of "draw / move / collide":
  - draw: `FAST_SPRITES` (OAM bulk) / `FAST_TILES` (tile enumeration) / `FAST_TILEGRID` (direct scan of the alive mask)
  - move: `FAST_DRIFT` (uniform move of a group + per-axis ring wrap) / `FAST_STREAM` (move only active bullets/particles, auto-deactivate off-screen, returns the live count)
  - collide: `FAST_COLLIDE` (all shots × all enemies AABB in a single ASM call)
- **Application guide (`examples/lib/fast-guide.md`)**: a turbo-R-measured performance model and decision guide. States, from measurement, the "move"-family crossover at N≈7 (FAST wins at 8 or more, plain BASIC is faster at 7 or fewer).
- **Z80 inline-assembler instruction expansion**: `EX` (DE,HL / (SP),HL / AF,AF), CB-prefix shifts/bit ops (`BIT`/`RES`/`SET`/`RLC`…), block transfers (`LDIR` etc.), `ADC/SBC HL,rr`, 16-bit memory LD, `JP (HL)`, and more.
- **`W_FOR_EMPTY_RANGE` warning**: detects a `FOR` provably empty by constants (e.g. `FOR I=32 TO 31`). Because MSX-BASIC runs the body once even on an empty range (bottom test), this heads off a silent bug. Codegen unchanged.

### Fixed
- **const-inline scope fix**: fixed a bug where a caller-scope `CONST` overrode a same-named `FUNCTION` parameter via const-inline (the parameter now shadows a same-named global `CONST`).
- **parser**: fixed so the `,S` (VRAM) flag of `BLOAD`/`BSAVE` is not turned into a variable / renamed (previously only `,R` was protected).
- **lexer (checkSjis)**: detect bidirectional/diagonal arrows (`↔↕↖↗↘↙` = U+2194..2199) as non–Shift-JIS with source positions (previously these approximate ranges passed through and failed only at Shift-JIS encoding on save).

### Chore
- Added `research/` (copyright clones, etc. for local-only research) to `.gitignore`.

**日本語**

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
