// 例 .msxb をリポジトリから読み込み、変換がエラーなしで通ることを保証する回帰テスト。
// 世代別の組み込み命令を増やすたびにここへカバレッジ例を足していく。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { tokenize } from "../src/lexer/lexer.ts";
import { parse } from "../src/parser/parser.ts";
import { transform, renderMsx } from "../src/transform/transformer.ts";
import { resolveIncludes } from "../src/preprocess/include.ts";

const repoDir = join(dirname(fileURLToPath(import.meta.url)), "..");
const examplesDir = join(repoDir, "examples");

// INCLUDE を解決してから変換（ライブラリ INCLUDE 例の検証用）。
const compileWithIncludes = (entryRel: string) => {
  const inc = resolveIncludes(entryRel, (p) => {
    try {
      return readFileSync(join(repoDir, p), "utf8");
    } catch {
      return null;
    }
  });
  const { tokens, diagnostics: ld } = tokenize(inc.source);
  const { program, diagnostics: pd } = parse(tokens);
  const r = transform(program);
  const diagnostics = [...inc.diagnostics, ...ld, ...pd, ...r.diagnostics];
  return { diagnostics, msx: renderMsx(r.code).replace(/\r/g, "") };
};

const compileExample = (file: string) => {
  const src = readFileSync(join(examplesDir, file), "utf8");
  const { tokens, diagnostics: ld } = tokenize(src);
  const { program, diagnostics: pd } = parse(tokens);
  const r = transform(program);
  const diagnostics = [...ld, ...pd, ...r.diagnostics];
  return { diagnostics, msx: renderMsx(r.code).replace(/\r/g, "") };
};

const errorsOf = (file: string) =>
  compileExample(file).diagnostics.filter((d) => d.severity === "error");

test("例: cat-sprite.msxb はエラーなしで変換される", () => {
  assert.deepEqual(errorsOf("cat-sprite.msxb"), []);
});

// starters/ の FAST 比較サンプル（インライン ASM 節を含む）も変換確認する。
test("例: starters/shooter-nofast.msxb（FAST不使用）はエラーなしで変換される", () => {
  assert.deepEqual(errorsOf("starters/shooter-nofast.msxb"), []);
});

test("例: starters/shooter-fast.msxb（FAST_SPRITES/FAST_STREAM・ASM節）はエラーなしで変換される", () => {
  assert.deepEqual(errorsOf("starters/shooter-fast.msxb"), []);
});

test("例: starters/fast-sprites.msxb（FAST_SPRITES/FAST_MOVE 見本・ASM節）はエラーなしで変換される", () => {
  assert.deepEqual(errorsOf("starters/fast-sprites.msxb"), []);
});

// 縦スクロール系の公開ライブラリ（関数のみ・インライン ASM 節）は単体で無エラー変換・
// SJIS 安全でなければならない。README/デモから INCLUDE される公開デリバラブルの回帰保護。
test("ライブラリ: lib/fast-scroll.msxb（3肝・HMMM/HMMV/R#23 ASM節）は単体で無エラー変換", () => {
  assert.deepEqual(errorsOf("lib/fast-scroll.msxb"), []);
});

test("ライブラリ: lib/fast-stg.msxb（FAST_STGFRAME/FEED1 フレームエンジン・全ASM）は単体で無エラー変換", () => {
  const { msx, diagnostics } = compileExample("lib/fast-stg.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /HMMM|&HD0/i); // タイル供給の HMMM コマンド発行が残る
});

test("例: recursion.msxb（自己/二重/相互再帰）はエラーなしで変換される", () => {
  const { msx, diagnostics } = compileExample("recursion.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /DIM /); // 再帰スタックの確保
});

test("例: msx2-graphics-sound.msxb はエラーなしで変換される", () => {
  const { msx, diagnostics } = compileExample("msx2-graphics-sound.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  // ダブルバッファ: SET PAGE <表示>,<描画> のピンポン（隠しページに描いて表示を切替）
  assert.match(msx, /SET PAGE 1-[A-Z]+,[A-Z]+/); // 隠しページへ描画
  assert.match(msx, /SET PAGE ([A-Z]+),\1/); // 描いたページを表示
  // SE は空きチャンネルC へ PLAY で流す（BGM の SOUND 直叩きと衝突しない）
  assert.match(msx, /PLAY "","","V15 L32 O5 G"/);
});

test("例: event-traps.msxb は ON … GOSUB を入口行へ解決して変換される", () => {
  const { msx, diagnostics } = compileExample("event-traps.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /ON INTERVAL=60 GOSUB \d+/);
  assert.match(msx, /ON STRIG GOSUB \d+/);
  assert.match(msx, /STRIG\(0\) ON/);
});

test("ライブラリ: msx2-lib-demo.msxb は INCLUDE 解決後にエラーなしで変換される", () => {
  const { msx, diagnostics } = compileWithIncludes("examples/msx2-lib-demo.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /SCREEN 5,2/); // M2_INIT
  assert.match(msx, /COLOR=\(/); // M2_PAL
  assert.match(msx, /PUT SPRITE [A-Z]+,\([A-Z]+,/); // M2_SPR
  assert.match(msx, /SET PAGE 1-([A-Z]+),\1/); // M2_FRAME の正しいダブルバッファ順
});

test("ライブラリ例: hello / graphics / palette が INCLUDE 解決後に無エラー変換（実機確認済）", () => {
  for (const f of [
    "examples/msx2-lib-hello.msxb",
    "examples/msx2-lib-graphics.msxb",
    "examples/msx2-lib-palette.msxb",
  ]) {
    const { diagnostics } = compileWithIncludes(f);
    assert.deepEqual(
      diagnostics.filter((d) => d.severity === "error"),
      [],
      `${f} はエラーなしで変換される`,
    );
  }
});

test("例: strict-demo.msxb は STRICT 有効・型エラーなしで変換される", () => {
  const src = readFileSync(join(examplesDir, "strict-demo.msxb"), "utf8");
  const { tokens } = tokenize(src);
  const { program } = parse(tokens);
  assert.equal(program.strict, true, "STRICT が有効");
  assert.deepEqual(errorsOf("strict-demo.msxb"), []);
});

test("例: turbo-r.msxb は _TURBO ON/OFF を保持して変換される", () => {
  const { msx, diagnostics } = compileExample("turbo-r.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /^\d+ _TURBO ON$/m);
  assert.match(msx, /^\d+ _TURBO OFF$/m);
});

test("例: space-shooter-turbor.msxb はエラーなしで変換される（STRICT整数・機種判定・スプライト・VPOKE艦隊描画）", () => {
  const src = readFileSync(join(examplesDir, "space-shooter-turbor.msxb"), "utf8");
  const { tokens } = tokenize(src);
  const { program } = parse(tokens);
  assert.equal(program.strict, true, "STRICT が有効（整数化の速度最適化）");
  const { msx, diagnostics } = compileExample("space-shooter-turbor.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /PEEK\(&H2D\)/); // turbo R 判定
  assert.match(msx, /VPOKE/); // 8x8 キャラ再定義＋艦隊のネームテーブル直書き
  assert.match(msx, /VPOKE [A-Z]+%\+33,/); // 艦隊描画が VPOKE 直書き（LOCATE/PRINT でない）
  assert.match(msx, /PUT SPRITE \d+,\(/); // 自機/弾/爆弾はハードウェアスプライト
  assert.match(msx, /=&H1800\+/); // ネームテーブルアドレス計算（整数）
});

test("例: msx-music-fm.msxb は CALL MUSIC / FM PLAY を保持して変換される", () => {
  const { msx, diagnostics } = compileExample("msx-music-fm.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /CALL MUSIC\(0,0,1,1,1\)/); // FM 初期化（引数付き）
  assert.match(msx, /CALL VOICE\(@7,@7,@7\)/); // 音色設定（@n は素通し・@7=Trumpet）
  assert.match(msx, /PLAY#2,"V15 T130 [^"]*","[^"]*","[^"]*"/); // FM は device #2 で3声、V15最大音量
});

test("例: msx2-text-format.msxb は印字書式/型変換を保持して変換される", () => {
  const { msx, diagnostics } = compileExample("msx2-text-format.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /PRINT USING "/); // USING 節が保持
  assert.match(msx, /CINT\(3\.7\)/);
  assert.match(msx, /CSNG\(10\)\/3/);
  assert.match(msx, /TAB\(12\)/);
  assert.match(msx, /SPC\(6\)/);
  assert.match(msx, /LINE INPUT "/); // LINE INPUT 文
});

test("例: msx2-coverage.msxb はMSX2 命令を保持してエラーなしで変換される", () => {
  const { msx, diagnostics } = compileExample("msx2-coverage.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  // 主要なMSX2 av命令が原型のまま出力に残る（変数のみ改名）
  for (const re of [
    /COLOR=NEW/,
    /COLOR=\(1,0,0,2\)/,
    /LINE \(0,0\)-\(255,211\),1,BF/,
    /SET PAGE 0,0/,
    /COPY \(0,0\)-\(255,211\),0 TO \(0,0\),1/,
    /=POINT\(10,10\)/,
    /PLAY\(0\)=0/,
    /\bTIME=0\b/,
    /SOUND 7,&HB8/,
    /PLAY "","","V15 L32 O5 E"/,
  ])
    assert.match(msx, re, `保持されるべき: ${re}`);
});

// レースゲーム（FAST 有用性の題材 / docs/fast-library.md）。純BASIC版と FAST 版を対で検証する。
test("例: highway-nofast.msxb（純BASIC・VPOKE直書き・共有文字の路面スクロール）はエラーなしで変換される", () => {
  assert.deepEqual(errorsOf("highway-nofast.msxb"), []);
});

test("例: highway-fast.msxb（INCLUDE fast.msxb・全ASMホットループ HWFRAME）はエラーなしで変換される", () => {
  const { diagnostics } = compileWithIncludes("examples/highway-fast.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
});

test("例: blocks.msxb（10面・耐久ブロック・SCREEN2 グラフィック文字）はエラーなしで変換される", () => {
  assert.deepEqual(errorsOf("blocks.msxb"), []);
});

// 縦スクロールSTG「零の咆哮」公開リメイク。FAST版（INCLUDE fast-stg＋vstg-bgm・全ASM
// フレームエンジン）と純BASIC版（同一ゲームをライブラリ無しで）の対。README/デモの公開
// デリバラブルなので、両方が無エラー変換・SJIS 安全であることを固定する。
test("例: vstg-fast.msxb（INCLUDE fast-stg/vstg-bgm・FAST_STGFRAME 全ASM）はエラーなしで変換される", () => {
  const { msx, diagnostics } = compileWithIncludes("examples/vstg-fast.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /USR/); // フレームエンジンの ASM 呼び出し
  assert.match(msx, /HMMM/i); // タイル供給の VDP コマンド
  assert.match(msx, /PLAY/); // 軍艦マーチ BGM
});

test("例: vstg-basic.msxb（純BASIC twin・PUT SPRITE＋R#23 ハードスクロール）はエラーなしで変換される", () => {
  const { msx, diagnostics } = compileWithIncludes("examples/vstg-basic.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /PUT SPRITE/); // 自機/弾/敵を素の PUT SPRITE で描画
  assert.match(msx, /VDP\(23\)/); // 背景のハードウェア縦スクロール
  assert.match(msx, /PLAY/); // 軍艦マーチ BGM
});

// vstg-basic の発展形。中ボス戦モード（海→スクロール停止→大型戦艦の砲座3基を撃破・砲座は
// 自機狙いで撃ち返す）。真 零の咆哮の中ボス戦に着想。公開サンプルなので無エラー変換を固定する。
test("例: vstg-boss-basic.msxb（中ボス戦・スクロール停止＋砲座撃破＋撃ち返し）はエラーなしで変換される", () => {
  const { msx, diagnostics } = compileWithIncludes("examples/vstg-boss-basic.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /PUT SPRITE/); // 自機/弾/砲座/撃ち返し弾を素の PUT SPRITE で描画
  assert.match(msx, /VDP\(23\)/); // 中ボスでスクロール停止（R#23=0）
  assert.match(msx, /PLAY/); // 軍艦マーチ BGM
});

test("ライブラリ: lib/vstg-bgm.msxb（軍艦マーチ PD・MML DATA）は単体で無エラー変換", () => {
  const { msx, diagnostics } = compileExample("lib/vstg-bgm.msxb");
  assert.deepEqual(diagnostics.filter((d) => d.severity === "error"), []);
  assert.match(msx, /DATA /); // 8小節の MML 文字列 DATA
});

// FAST_MOVEDRAW は既存の例からは呼ばれない（highway-fast は HWFRAME を使う）ため、DCE で
// アセンブルされない盲点になりうる。呼び出す最小ソースを組み、ASM が実際に組み上がることを固定する。
test("ライブラリ: FAST_MOVEDRAW は呼び出すと ASM がエラーなく組み上がる", () => {
  const lib = readFileSync(join(examplesDir, "lib/fast.msxb"), "utf8");
  const src =
    lib +
    [
      "",
      "GLOBAL SPY%",
      "GLOBAL SPX%",
      "GLOBAL SPP%",
      "GLOBAL SPC%",
      "GLOBAL SVX%",
      "GLOBAL SVY%",
      "DIM SPY%(7)",
      "DIM SPX%(7)",
      "DIM SPP%(7)",
      "DIM SPC%(7)",
      "DIM SVX%(7)",
      "DIM SVY%(7)",
      "FAST_MOVEDRAW(0, 4, 0, 0)",
    ].join("\n");
  const { tokens, diagnostics: ld } = tokenize(src);
  const { program, diagnostics: pd } = parse(tokens);
  const r = transform(program);
  assert.deepEqual(
    [...ld, ...pd, ...r.diagnostics].filter((d) => d.severity === "error"),
    [],
  );
});
