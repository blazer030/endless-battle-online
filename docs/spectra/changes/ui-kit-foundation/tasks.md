## 1. Tailwind 與色票

- [ ] 1.1 「只載 Tailwind 的 theme 與 utilities，不載 Preflight」：前端裝好 `tailwindcss`、`@tailwindcss/vite`，Vite 外掛掛上，樣式入口只匯入 theme 與 utilities（先查 Tailwind 4.3 官方文件的寫法）。先 grep 舊 CSS 的 class 名稱與 Tailwind utilities 有沒有同名。驗證（規格「Existing screens keep their look」）：`pnpm check` 通過、`pnpm build` 成功；改之前先在 390×700 截標題、城鎮、背包、鐵舖四頁，改之後再截一次，逐張比對沒有差異，截圖路徑寫在回報裡。裝不起來或舊頁面有變就停下回報。
- [ ] 1.2 [after: 1.1] 「色票寫在 theme.css 的 @theme static」（規格「Colour tokens」）：先在 `theme.test.ts` 寫失敗測試——`--color-primary-600` 是 `#23518f`、`--color-secondary-50` 是 `#fdf9ef`、`--color-black` 存在，且舊變數那幾條比對照舊通過；再把快取 `tokens.css` 的八組色票與 `--color-black` 寫進 `theme.css`，關掉內建顏色。驗證：測試綠；在瀏覽器確認 `bg-primary-600` 有樣式、`bg-red-500` 沒有。
- [ ] 1.3 [after: 1.2] 「紙紋圖用 tools/assets 的 design 指令放進 assets/ui」：載入 `ebo-assets` skill，用 `design` 指令把快取的 `grain.webp` 放到 `frontend/src/assets/ui/grain.webp`。驗證：檔案存在、可重複鋪（在展示頁或暫時的頁面鋪 3×3 看不到接縫）。

## 2. 展示頁

- [ ] 2.1 [after: 1.2] 「Storybook 11 當展示頁，只在本機用」（規格「Component showcase」）：裝 `storybook`、`@storybook/react-vite`，`frontend/.storybook/` 載入 `theme.css` 與遊戲的 Google Fonts，背景可切換深色場景與黑色半透明面板；`package.json` 有 `storybook`、`build-storybook`；`storybook-static/` 進 `.gitignore` 與 `.prettierignore`；Vitest 不跑 `*.stories.tsx`。驗證：`pnpm storybook` 開得起來、`pnpm build-storybook` 成功、`pnpm build` 的 `dist/` 沒有展示頁、`pnpm check` 通過。與 Vite 8 或現有外掛不相容就停下回報。

## 3. 按鈕與頂列

- [ ] 3.1 [after: 2.1] 「共用元件只用 utilities，不跟舊 class 混用」＋「元件放 frontend/src/ui/kit，值與事件由呼叫端給」之紙紋按鈕（規格「Buttons」）：先寫失敗測試——按下啟用的 `primary` 按鈕動作被呼叫一次；停用的 `danger` 按鈕不呼叫且是 disabled；給金額 12500 顯示「12,500」；再實作 `Button`（四種＋停用，切角邊框與紙紋照 Design Source）與 `RoundButton`。故事檔列出四種、停用、帶金額、圓鈕。驗證：測試綠；展示頁對照 UiParts。
- [ ] 3.2 [after: 3.1] 頂列（規格「Top bar」）：先寫失敗測試——返回是名為「市集」的按鈕、按下呼叫動作；金錢 51303076 顯示「51,303,076」且不是按鈕、不能聚焦；再實作 `BackButton`、`MoneyPill` 與場景上緣漸層。故事檔各一頁。

## 4. 面板、分頁、標籤

- [ ] 4.1 [after: 3.1] 面板與底列（規格「Panel and action bar」）：先寫失敗測試——有動作與文字時顯示文字與啟用的按鈕；給原因時顯示原因（標為錯誤）且按鈕停用；沒給動作時沒有底列；再實作 `Panel`（標題列、內捲的內容、固定底列）與 `PanelButton`（`plain`、`primary`、停用）。故事檔含內容超長時底列不動的例子。
- [ ] 4.2 [after: 4.1] 分頁與等級列（規格「Tabs and level row」）：先寫失敗測試——按分頁回報選擇；空的分頁停用、按了不回報；選中的分頁變空時回報第一個不空的、全空時不回報；等級列按 4 回報 4；再實作 `Tabs`、`LevelRow`。故事檔含停用與全空。
- [ ] 4.3 [after: 4.1] 標籤（規格「Tags」）：先寫失敗測試——兩個條件標籤只有標成沒達到的那個帶未達標記；再實作 `LevelTag`、`StatusTag`、`StatTag`（正負數值）、`RequirementTag`。故事檔列出每種與未達。

## 5. 滑桿

- [ ] 5.1 [after: 3.1] 滑桿與進度條（規格「Slider and progress bar」）：先寫失敗測試，照規格 Example「Steps」五列（＋、−、右方向鍵、到頂按＋、到底按−）與「0～100 每 5 一格在 20 按＋回報 25」，並確認有 slider 的最小、最大、目前值；再實作 `Slider`（拖曳、方向鍵、＋／−、停用、填色由呼叫端選）與 `ProgressBar`。拖曳用展示頁手動確認握把只在左右各內縮 11 的範圍走。

## 6. 對話框與前層

- [ ] 6.1 [after: 3.1] 對話框（規格「Dialogue box」）：先寫失敗測試——沒有選項時按背景呼叫前進一次；有選項時按背景什麼都不呼叫、按「鑲嵌」呼叫它的動作；失敗結果顯示在台詞上方、帶失敗標記與晃動標記；成功結果不晃；再實作 `DialogueBox`（名牌、結果行、台詞、選項、往下的三角形）。「動態時間集中在 timings.ts」：晃動與出現的時間加進 `timings.ts`。
- [ ] 6.2 [after: 6.1] 前層（規格「Talk layer」）：先寫失敗測試——前層顯示時，後面面板的按鈕按不到；系統要求減少動態時失敗結果不帶晃動標記；再實作 `TalkLayer`（遮罩、立繪、對話框、選項同一層進出）。故事檔：說話、有選項、三種結果。

## 7. 收尾

- [ ] 7.1 [after: 6.2] 展示頁齊全（規格「Component showcase」）：每個元件一頁，列出規格說的狀態；逐頁與快取的 `UiParts.dc.html` 對照，差異列在回報裡。驗證：`pnpm build-storybook` 成功。
- [ ] 7.2 [after: 7.1] `./scripts/check.sh` exit code 0。

（「CLAUDE.md 由主 session 在封存時改」不是開發任務：由主 session 處理，EBO-dev 不改 CLAUDE.md。）
