## Why

職業名稱旁、技能分頁的切換鈕、建角介紹冊的書籤都放了職業圖示，但旁邊就寫著職業名，28 張立繪也都齊了，圖示沒有多帶資訊（使用者 2026-12-22：「是覺得這個好像有點多餘」，選「全部拿掉」）。現在不拿掉的話，還要為 14 個職業各維護一張圖示。

## What Changes

- 角色頁登記證、轉職頁的職業詳細、轉職成功彈窗、建角登記證的職業欄、建角介紹冊的頁首：職業名稱旁不再有職業圖示，只留文字。
- 四處沒有立繪時的替代顯示（角色頁立繪區、轉職清單每一列、職業詳細、轉職成功彈窗）：只顯示 `立繪待補`，不再附職業圖示。
- 技能分頁切換職業：切換鈕拿掉圓形圖示，只有職業名與副標；下拉清單每一列改成一行，職業名在左、`現職`／`已學 N 招` 在右（使用者選「只留文字」）。
- 建角介紹冊的四張書籤：圖示換成橫寫的職業名（使用者選「1 橫寫職業名」）。
- 畫面都不用之後，`job-icons` 這個內容圖類別整個移除：前端的類別與佔位圖、清單裡的 12 筆、匯入工具的類別、`missing` 的統計、文件。R2 上已上傳的檔案不動。**BREAKING**（只對匯入工具）：`pnpm cli import job-icons …` 不再接受。
- 元素劍士、咒術師「圖到了再匯入」的規格，職業圖從五張改成四張。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `character-screen`：登記證、技能分頁切換職業、轉職清單、職業詳細、轉職成功彈窗不再顯示職業圖示；沒有立繪時只顯示 `立繪待補`。
- `title-and-character-creation`：介紹冊的書籤寫職業名，頁首不顯示職業圖示。
- `content-assets`：類別表與 `missing` 指令不再有 `job-icons`。
- `tier-two-elemental-swordsman`：`job-18` 的職業圖從五張改成四張（沒有職業圖示）。
- `tier-two-hexer-skills`：`job-19` 的職業圖從五張改成四張（沒有職業圖示）。

## Impact

- Affected specs: character-screen、title-and-character-creation、content-assets、tier-two-elemental-swordsman、tier-two-hexer-skills
- Affected code:
  - Modified:
    - frontend/src/ui/character/RegistrationCard.tsx
    - frontend/src/ui/character/CharacterScreen.tsx
    - frontend/src/ui/character/CharacterScreen.css
    - frontend/src/ui/character/CharacterScreen.test.tsx
    - frontend/src/ui/character/SkillsPage.tsx
    - frontend/src/ui/character/JobRowButton.tsx
    - frontend/src/ui/character/JobDetail.tsx
    - frontend/src/ui/character/JobChangedPopup.tsx
    - frontend/src/ui/create/CreateScreen.tsx
    - frontend/src/ui/create/JobBook.tsx
    - frontend/src/ui/create/JobBook.css
    - frontend/src/ui/create/JobBook.test.tsx
    - frontend/src/render/contentAssets.ts
    - frontend/src/assets/content-manifest.json
    - tools/assets/src/process.ts
    - tools/assets/src/process.test.ts
    - tools/assets/src/preview.ts
    - tools/assets/src/missing.ts
    - tools/assets/src/missing.test.ts
    - docs/art/README.md
    - CLAUDE.md
  - New: （無）
  - Removed:
    - frontend/src/assets/placeholders/job-icons.svg
- 只碰 frontend、tools/assets 與文件；後端（Domain、Application、Infrastructure、Api）、content、db、admin 都不動。
- 沒有推翻裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）的任何一條。
