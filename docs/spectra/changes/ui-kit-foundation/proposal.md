## Why

使用者 2026-12-25～26 在設計 session 定案：全遊戲的 UI 改成同一套（「UI／HUD 全遊戲一套」），用八組色票、Tailwind 原子化的寫法（「用 tailwind 好了，我之前也是用 tailwind 這種原子化的做法」），元件展示頁用 Storybook（「可以，元件展示頁就用，storybook？」），九個 NPC 頁與角色頁的新稿都已定案，「不急著先換，定好再換」。

但遊戲前端現在沒有 Tailwind、沒有共用元件、沒有展示頁，每一頁各自寫 CSS。新頁面（第一個是鐵舖）要動工，得先有這一層。這個變更只做基礎，不換任何現有頁面。

## What Changes

- 前端加入 Tailwind（`tailwindcss`、`@tailwindcss/vite`），只載 theme 與 utilities、不載全域重設（Preflight），現有頁面的外觀不變。
- 八組色票（primary、secondary、tertiary、grey、error、warning、info、success）與黑色寫進 `frontend/src/ui/theme.css`，關掉 Tailwind 內建顏色；舊的顏色變數保留。
- 紙紋圖 `grain` 進 `frontend/src/assets/ui/`。
- 第一批共用元件（`frontend/src/ui/kit/`），每個 NPC 頁都會用到的：
  - 紙紋按鈕（主要、次要、金色、危險、停用）與圓鈕
  - 頂列：返回、金錢膠囊
  - 面板、面板裡的平面按鈕、固定底列
  - 分頁、等級列
  - 標籤：等級、狀態、能力、條件
  - 滑桿、進度條
  - 對話框（名牌、結果行、選項）與前層（壓暗、立繪）
- Storybook 當元件展示頁：每個元件一頁，列出各種狀態。
- 專案規則：`CLAUDE.md` 遊戲前端第 3 條補上「新頁面與共用元件用八組色票與 Tailwind 類別，舊頁面照舊」（使用者 2026-12-26 同意；由主 session 在封存時修改，不在開發任務裡）。

## Non-Goals

- 不換任何現有頁面，不刪舊的顏色變數與舊的共用樣式；舊頁面改到那一頁才換。
- 各頁專屬的元件（商品列、換裝清單、材料與來源、確認卡、任務板、神殿、角色頁等）跟著各頁的變更做，不在這一批。
- 一般彈窗、資訊訊息的新樣式還沒設計，現有的彈窗（`action-feedback`）不動。
- 「哪個動作用哪種按鈕」還沒逐頁確認，這裡只做出按鈕的種類。
- Storybook 不部署、不放進 Docker 映像，只在本機開。

## Capabilities

### New Capabilities

- `ui-kit`: 遊戲前端的共用介面元件——色票、按鈕、頂列、面板、分頁、標籤、滑桿、對話框與前層的行為，以及元件展示頁。

### Modified Capabilities

(none)

## Impact

- Affected specs: `ui-kit`（新增）
- Affected code:
  - Modified:
    - frontend/package.json
    - frontend/pnpm-lock.yaml
    - frontend/vite.config.ts
    - frontend/src/ui/theme.css
    - frontend/src/ui/theme.test.ts
    - frontend/eslint.config.js
    - frontend/.prettierignore
    - .gitignore
    - CLAUDE.md
  - New:
    - frontend/src/ui/kit/
    - frontend/src/assets/ui/grain.webp
    - frontend/.storybook/
  - Removed: (none)
