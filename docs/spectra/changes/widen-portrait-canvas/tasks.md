## 1. 匯入工具改成 1200×1200

- [ ] 1.1 「立繪畫布改成 1200×1200、中線 x=600」（Requirement: Portrait alignment；Requirement: Content image categories and output specifications）：先把 `tools/assets/src/portrait.test.ts` 的「兩張不同尺寸的合成立繪腳底都在 1180、中線都在 400」改成期望輸出 1200×1200、中線 600 並看它失敗，再改 `tools/assets/src/process.ts` 的立繪規格與中線讓它通過；「高 1000 的原圖頂端落在 y=80」「headY 40 把原圖第 40 列放到 y=80」「左邊超出時拒絕並寫『左側超出畫布』」仍通過（必要時只調整測試用圖的尺寸）。驗證：`cd tools/assets && pnpm check` exit code 0。
- [ ] 1.2 橫向伸出的武器放得下（Scenario: Weapon held out to the side fits the canvas）：新增測試「人物一側離中線 550 的立繪可以匯入、不透明範圍都在畫布內」，先確認在 800 寬時會失敗、1200 寬時通過。驗證：該測試與 `pnpm check` 通過。 [after: 1.1]
- [ ] 1.3 `--dry-run` 預覽圖的中線輔助線畫在 x=600（`tools/assets/src/preview.ts`）。驗證：對任一張立繪原圖跑 `pnpm cli import portraits job-6-male <原圖> --dry-run`，打開 `.asset-preview/portraits/job-6-male.png` 確認藍線通過人物身體中線、紅線在頭頂與腳底。 [after: 1.1]

## 2. 現有立繪重新匯入與前端

- [ ] 2.1 「現有立繪用原圖重新匯入，不重產」：9 張（`job-6`～`job-9` 男女、`job-11-female`）用清單 `original` 對應的原圖重新匯入並上傳，不帶 `--head-y`。驗證：`frontend/src/assets/content-manifest.json` 這 9 筆的 `original` 與改之前相同、`file` 是新檔名；下載每個新檔確認尺寸 1200×1200、最下面的不透明列 y=1180；記下 9 個檔案的位元組數並回報，任何一張超過 163840 時停下回報、不自行改上限。沒有 `.env.r2` 時只跑 `--dry-run` 並回報。 [after: 1.1]
- [ ] 2.2 「畫面上的人物大小與位置不變」——人物框：先改 `frontend/src/render/portraitFigure.test.ts` 三條測試的期望值（`portraitFigure_PlacesTheCanvasSoTheFigureFillsTheBox`、`portraitFigure_ScalesWithTheFigureHeight` 的人物框寬不變、畫布位置對應 1200 寬；`portraitFigure_UnmeasuredPortraitUsesTheWholeCanvasWidth` 的寬對應 1200）並看它們失敗，再把 `portraitFigure.ts` 的畫布寬改成 1200、`figureBounds` 換成從 2.1 的新檔量到的左右邊界（量每張不透明像素的最左、最右欄；預期是原值 +200，以量到的為準）。驗證：`cd frontend && pnpm check` exit code 0。與 2.1 的清單更新放在同一個 commit。 [after: 2.1]
- [ ] 2.3 「畫面上的人物大小與位置不變」——直接放整張畫布的地方：建角職業介紹書的立繪（`.job-book-portrait`）與立繪佔位圖 `frontend/src/assets/placeholders/portraits.svg`（改成 1200×1200、圖形右移 200）在畫面上的大小與水平位置和改之前相同；檢查其他顯示立繪佔位圖的地方（城鎮 `town-hero__image--placeholder` 等）沒有因為佔位圖比例改變而位移。驗證：見 2.4 的截圖比對。樣式不寫測試。 [after: 2.2]
- [ ] 2.4 實機比對（390×780）：改之前先截城鎮城門口、角色頁、職業詳細頁、轉職列表列、轉職成功彈窗、建角職業介紹書六張（用 git stash 或先截再改皆可），改之後同樣位置再截，人物輪廓位置差距在 1px 內；另截一張缺圖時的職業介紹書確認佔位圖置中。驗證：回報六組截圖與量到的人物框位置（`getBoundingClientRect`）。 [after: 2.3]

## 3. 文件與收尾

- [ ] 3.1 `docs/art/README.md` 的 `portraits` 規格列（1200×1200、身體中線 x=600，上限照 2.1 的結果）與「立繪對齊」段落反映新規格；`portraitFigure.ts` 開頭註解的畫布尺寸一併更新。驗證：文件內不再出現立繪 800×1200 與中線 x=400 的敘述（`grep -n "800×1200\|x=400" docs/art/README.md frontend/src/render/portraitFigure.ts` 沒有立繪相關的結果）。 [after: 2.2]
- [ ] 3.2 `./scripts/check.sh` exit code 0。 [after: 2.4, 3.1]
