# 17. ESERAMair で実機 turbo R へ WiFi 転送

FunctionBASIC で書いたプログラムを、**[ESERAMair](https://github.com/t-bucchi/ESERAMair)**
（WiFi 付きの似非 RAM ディスク／Raspberry Pi Pico 2W・REST API）経由で、
**ケーブルをつなぎ替えずに実機の MSX turbo R へ転送して `RUN`** するためのツールと手順。

リポジトリ同梱の CLI `eseramair.mjs` が、`.msxb` を MSX-BASIC の ASCII セーブ形式
（CRLF＋`Ctrl-Z`）に変換し、ESERAMair のディスクへ `put` するところまでを 1 コマンドで行う。

> **注意（まず読む）：** ESERAMair は**同人ハード（少量生産・交換不能）**であり、壊すと
> しばらく手に入らない。このツールは下記の安全方針（curl 相当・keep-alive 無し・連打しない・
> 破壊操作はバックアップ付き）で作ってある。手順もそれに沿う。
>
> **また、作者の turbo R 実機は 2026-11-24 時点で不調のため、実機での最終確認は保留中。**
> 本ページの手順自体は、実機が正常だった時期（2026-10 月）に実機 turbo R で縦スクロール STG の
> 起動・プレイまで通したもの。

---

## 何ができるか

- 書く → 変換 → **WiFi で実機へ** → `RUN` のループを、母艦（Mac/PC）側から 1 コマンドで回せる。
- ESERAMair の公式ユースケースどおり、**`.BAS` を転送して実行**する（ROM 焼きではなくディスク経路）。
- 起動したまま `.BAS` を差し替え、`Ctrl-STOP` → `RUN"GAME.BAS"` で**リセットせずに新版を再ロード**できる。

---

## 前提

- ESERAMair の電源が入っていて、母艦と**同じ LAN** にいること（既定の宛先は `eseram.local:8080`）。
  別名/IP のときは `--host`・`--port`、または環境変数 `ESERAMAIR_HOST`・`ESERAMAIR_PORT` で指定。
- MSX 側が **NEXTOR で起動している**こと（`eseramair.mjs status` が `driver:true` / `mountable:true`）。
  初回など NEXTOR が入っていない場合は後述の「初回セットアップ」を先に行う。
- Node.js（本体と同じく依存ゼロ、標準の `node --experimental-strip-types` で動く）。

---

## 日常の転送（NEXTOR 構築済み）

```bash
# .msxb を変換してディスクへ配置（既定の配置名は GAME.BAS）
node --experimental-strip-types eseramair.mjs deploy your-game.msxb GAME.BAS
```

MSX 側で実行：

- **リセット後 / Disk BASIC**: `RUN"GAME.BAS"`
- **起動したまま差し替えた場合**: `Ctrl-STOP` で `Ok` に戻してから `RUN"GAME.BAS"`

`put` 中に MSX がディスクアクセス中でないこと（RAM 上でゲーム実行中なら可）。

---

## 初回セットアップ（NEXTOR 環境を作る）

`status` が `{"driver":false,"mountable":false,"reason":"no_driver"}` を返すときは、
**MSX 側で NEXTOR ドライバが検出されていない**状態。ESERAMair の SRAM に NEXTOR ROM を書き、
FAT をフォーマットして用意する（[ESERAMair GettingStarted](https://github.com/t-bucchi/ESERAMair/blob/main/docs/GettingStarted.md) 準拠）。

**破壊的操作を含むので、必ず事前に全 SRAM をバックアップしてから行う。**

DIP スイッチ（物理・要確認。4 つとも前側＝OFF）：

- SW1 Enable = 有効
- **SW2 バンク = 8k**（NEXTOR ドライバは 8k 専用。16k だと起動しない）
- SW3 Flat ROM エミュ = OFF
- **SW4 ライトプロテクト = OFF**（ON だと書き込みが通らない／照合不一致になる）

手順（**1 コマンドずつ**。固まったら再送せず止める）：

```bash
# 1) 現在の SRAM 全 1MB をバックアップ（復元点）
node --experimental-strip-types eseramair.mjs ram-read sram-before.bin --start 0 --size 1048576

# 2) NEXTOR ROM を書き込み（SRAM クリア→書込→読み戻し照合）。要 --yes
#    ROM = ESERAMair 公式リポジトリの rom/nextor-eseramair.rom（128KB）
node --experimental-strip-types eseramair.mjs deploy-rom nextor-eseramair.rom --yes

# 3) FAT 領域をフォーマット。要 --yes
node --experimental-strip-types eseramair.mjs format --yes

# 4) 状態確認（driver:true / mountable:true になればOK）
node --experimental-strip-types eseramair.mjs status
```

4) まで通ったら、**MSX を物理リセット**（リセットは REST にないので手動）して NEXTOR で起動。
以降は「日常の転送」へ。

---

## コマンド早見表

| コマンド | 説明 |
|---|---|
| `hello` | 疎通確認（GET /hello） |
| `status` | NEXTOR/FAT 状態（GET /fat/status） |
| `ls [path]` | ファイル一覧 |
| `build <src.msxb> [out.bas]` | `.msxb` を MSX ASCII(.bas) に**ローカル変換のみ**（実機に触れない） |
| `deploy <src.msxb> [name]` | build して `put` まで一括配信（既定 GAME.BAS） |
| `deploy-file <localfile> [name]` | 既存ファイルをそのままディスクへ配置 |
| `put` / `get` / `rm` / `mkdir` / `mv` | FAT 上のファイル操作（`rm` は要 `--yes`） |
| `ram-read <out> [--start --size]` | SRAM 吸い出し（バックアップ） |
| `ram-write <file> [--start]` | SRAM 生書き（要 `--yes`） |
| `ram-clear` / `ram-fill` | SRAM を 0／指定値で埋める（要 `--yes`） |
| `deploy-rom <rom>` | ram-clear＋ram-write(start 0)＋照合（要 `--yes`） |
| `format` | FAT フォーマット（要 `--yes`） |

破壊的操作（`ram-clear`・`ram-fill`・`ram-write`・`rm`・`format`・`deploy-rom`）は
実機データを壊すため `--yes` を必須にしている。

---

## しくみ・制約（安全に自動化するための約束）

- **HTTP は curl を subprocess 呼び＝keep-alive 無し**（1 リクエスト = 1 コネクション = 応答後に
  即クローズ、`Connection: close`・`--http1.1`・`--max-time`）。最小構成の Pico サーバに対し
  コネクションを使い回すと固まるため。POST ボディは `--data-binary @file`（Content-Length を
  自動付与、chunked にしない）。
- **連打・ポーリング・リトライ連投をしない。** 必要な分だけ間隔を空けて 1 回ずつ。失敗したら
  すぐ再送せず止める（固まっている可能性）。
- **破壊的操作はバックアップ＋復元手順を揃えてから。** 交換不能ハードでは特に、実行前に
  `ram-read` で退避し、いつでも戻せる状態にする。
- **MSX のリセットは REST に無い**（物理 RESET／電源のみ）。`deploy-rom` は最後にリセット押下を促す。
- 仕様の制約（認証なし＝閉じた LAN で使う／同時 1 リクエストのみ）を守る。

---

## 参考

- ESERAMair（本体・仕様）: <https://github.com/t-bucchi/ESERAMair>
- REST API: `docs/RESTAPI.md` ／ 導入手順: `docs/GettingStarted.md`（同リポジトリ）
