## Why

冒險畫面的行進背景只有中央平原有自己的三層圖，其餘 20 個地點共用一組通用圖，而且遠景太空（使用者在設計 session 提的）。EBO-design 2026-12-28 產好 21 個地點各自的遠景、中景、地面三層（共 63 張、約 4.7 MB），使用者逐區看過後定案（黑曜神廟用乙）。圖放哪裡使用者 2026-12-28 決定：「都放r2吧 匯入要改就改」。

## What Changes

- 內容圖多一個分類 `march-backgrounds`（行進背景），鍵是「地點編號-層」（例如 `7-far`、`7-mid`、`7-ground`），每個地點三張。
- 匯入工具認得這個分類：來源必須是 WebP，**原檔照傳、不重新壓縮也不改尺寸**（設計已經調過品質，遠景再壓會出現直線）；只檢查格式、高度與檔案大小。缺圖報告也列出這個分類。
- 冒險畫面依地點從內容圖清單拿三層；三層有任何一張不在清單或載入失敗，就整組換成通用的三層（不混用）。
- 專案裡中央平原那三張行進背景圖刪掉（改從 R2 拿）；通用那三張留在專案裡當備援。
- 把這 63 張上傳到 R2 並寫進內容圖清單。
- 捲動、視差、站立線等行為都不變。

## Non-Goals

- 不改行進背景的捲動規則、三層的比例與站立線。
- 不動既有的 `battlefields` 分類（資訊頁還在用）。
- 通用那組不搬到 R2——它是缺圖與載入失敗時的備援，必須跟著程式一起在。
- 不預先載入其他地點的背景。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `content-assets`: 新增行進背景的分類、匯入方式與缺圖報告。
- `adventure-screen`: 行進背景依地點從內容圖拿，缺的用通用的。

## Impact

- Affected specs: `content-assets`、`adventure-screen`
- Affected code:
  - Modified: tools/assets/src/process.ts、tools/assets/src/cli.ts、tools/assets/src/missing.ts、tools/assets/src/publish.ts、frontend/src/render/contentAssets.ts、frontend/src/render/marchLayers.ts、frontend/src/ui/adventure/MarchBackground.tsx、frontend/src/assets/content-manifest.json（只用工具更新）、docs/art/README.md、.claude/skills/ebo-assets/SKILL.md
  - Removed: frontend/src/assets/adventure/march-central-plain-far.webp、march-central-plain-mid.webp、march-central-plain-ground.webp
- 來源圖：.design-work/work/marchbg/out/ 下 `<01～21>-far.webp`、`-mid.webp`、`-ground.webp`（`out/tries/` 不用）。
- 後端與 API 不動。
