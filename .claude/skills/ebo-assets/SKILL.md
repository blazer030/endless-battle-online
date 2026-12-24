---
name: ebo-assets
description: Use when importing, re-measuring or listing EBO images with tools/assets — content images (items, monsters, skills, job portraits, battle backgrounds, job-battle-sprites, monster-battle-sprites) going to Cloudflare R2 and content-manifest.json, design assets going to frontend/src/assets, or when a pnpm cli import / missing / design / remeasure command or its --frames, --drink, --head-y, --dry-run options are needed
---

# 圖片匯入工具（tools/assets）

`tools/assets` 是獨立的 pnpm 專案（TypeScript、sharp）。內容圖放 Cloudflare R2，清單在 `frontend/src/assets/content-manifest.json`；**清單只用這裡的指令更新，不手改**。各類圖的規格、格子資料與提示詞見 `docs/art/README.md`。

指令都在 `tools/assets` 目錄下執行。

| 指令 | 作用 |
| --- | --- |
| `pnpm cli import <類別> <鍵> <來源圖> [--head-y <n>] [--frames <json>] [--drink <圖>] [--dry-run]` | 內容圖轉成規格 WebP、產生預覽圖（`.asset-preview/`）、上傳 R2 並更新清單 |
| `pnpm cli remeasure <類別> [<鍵>] [--dry-run]` | 從 R2 讀回戰鬥圖原檔，重量 `idleHeight` 與每格左右伸（`frameReach`），只改清單、不上傳 |
| `pnpm cli missing [<類別>]` | 列出每類有幾張圖、缺哪些 |
| `pnpm cli design <分類> <名稱> <來源圖> [[--max-width <n>] [--quality <n>] \| --frames <json> [--drink <圖>]]` | 設計素材轉成 `frontend/src/assets/<分類>/<名稱>.webp` |
| `pnpm check` | 匯入工具的 eslint、prettier 檢查、`tsc -b`、vitest |

## import

- 戰鬥圖兩類（`job-battle-sprites`、`monster-battle-sprites`）必須給 `--frames`（格子資料）；職業另給 `--drink`（喝藥格）。
- 上傳需要 repo 根目錄的 `.env.r2`（範本 `.env.r2.example`）；`--dry-run` 不需要。
- 先 `--dry-run` 看預覽圖有沒有切歪，再正式匯入。

## remeasure

- 類別只有 `job-battle-sprites`、`monster-battle-sprites`；不給鍵就是整類。
- 量測規則改了時用它，不用重新匯入；任何一筆失敗整批不寫。
- 需要 `.env.r2`，`--dry-run` 也要（要讀 R2）。

## design

- `--quality` 是 WebP 品質 1～100，預設 85；深色大面積的圖（行進背景的遠山）在 85 會出現直線，用 95。不能跟 `--frames` 一起用。
- 給 `--frames` 時產生通用戰鬥圖與同名的 `.json`（`src/assets/adventure/generic-*-battle-sprite`）。

## 金鑰檔

`.env.r2` 只確認存在（`test -f`），不印內容。
