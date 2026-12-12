## Context

- 職業立繪由 `tools/assets` 的 `import portraits` 轉成固定畫布：現在是 800×1200，人物頭頂 y=80、腳底 y=1180、身體中線 x=400（`tools/assets/src/process.ts` 的 `Specs.portraits`、`PortraitAxisX`、`composePortrait`）。人物超出畫布時工具直接拒絕。
- 清單 `frontend/src/assets/content-manifest.json` 現有 9 張立繪：`job-6`～`job-9` 的男女版與 `job-11-female`；每筆記錄轉好的檔案 `file` 與原圖 `original`（R2 的 `originals/` 下），9 筆都沒有 `headY`。
- 前端用兩種方式放立繪：
  - `frontend/src/ui/PortraitFigure.tsx`＋`frontend/src/render/portraitFigure.ts`：依 `figureBounds`（各張人物在畫布上的左右邊界）排出人物框，再把整張畫布放進框裡。用在角色頁、城鎮、職業詳細頁、轉職列表列、轉職成功彈窗。
  - 直接放整張畫布：建角的職業介紹書（`frontend/src/ui/create/JobBook.tsx`，樣式 `.job-book-portrait`：高 340、`left: calc(50% - 113px)`）；缺圖時各處顯示佔位圖 `frontend/src/assets/placeholders/portraits.svg`（viewBox 800×1200）。
- `frontend/src/game/characterScreen.ts` 的 `feetOffsets` 以人物框為基準，與畫布寬無關。
- 使用者 2026-12-12 的決定：「加寬好了」「可以1200x1200」。二階 20 張新立繪已手動產好（2000×2000 透明），放在 `.design-work/work/tier2-portraits/raw2/`，這次不匯入。

## Goals / Non-Goals

**Goals:**

- 立繪畫布改成 1200×1200、中線 x=600，橫拿或斜拿的武器放得下。
- 現有 9 張立繪換成新畫布後，所有畫面上人物的大小與位置和改之前一樣。

**Non-Goals:**

- 不匯入二階新立繪、不改職業名單。
- 不改人物高度、頭頂與腳底位置。
- 不把人物邊界與腳底偏移改成匯入時自動量。
- 不換一階立繪的圖（去背裁邊切到的部分另案）。

## Decisions

### 立繪畫布改成 1200×1200、中線 x=600

人物高 1100、頭頂 y=80、腳底 y=1180 不變，只把中線左右的空間從各 400 加到各 600。來源：使用者 2026-12-12 的決定；900×1200 左右只多 50px，斜拿的長劍仍可能出界。位元組上限先沿用 163840：多出來的是透明區，預期檔案大小不會明顯變大（估計）；以重新匯入 9 張的實際大小驗證，有任何一張在品質 80 超過上限時，停下來回報實際大小，再決定新的上限並同步改規格與 `docs/art/README.md`。

### 現有立繪用原圖重新匯入，不重產

9 張都用清單 `original` 指到的原圖（R2 `originals/` 下的物件，或內容雜湊相同的本機來源圖）重新跑 `import portraits`，不帶 `--head-y`（清單裡沒有記錄）。重新匯入後每筆的 `original` 檔名必須與現在相同（代表用的是同一張原圖），`file` 換成新的雜湊檔名。R2 上舊的 800×1200 檔案不刪：檔名含雜湊、不會被覆蓋，已部署的舊版前端仍讀得到。不採用「在現有 webp 左右補透明邊」：會多一次有損壓縮，也繞過匯入工具的對齊。

### 畫面上的人物大小與位置不變

`portraitFigure` 的畫布寬改成 1200，`figureBounds` 依新檔重量；人物框的寬、畫布相對人物框的位置都由這兩者算出，所以各畫面不需要改版面。直接放整張畫布的職業介紹書改水平位置（高 340 的正方形圖寬 340，中線在圖的正中），佔位圖改成 1200×1200 並把圖形右移 200，使它和真的立繪用同一套位置。

## Implementation Contract

- **匯入工具**：`pnpm cli import portraits <鍵> <來源圖>` 輸出 1200×1200 的透明 WebP；人物頭頂 y=80、最下面的不透明列 y=1180、身體中線 x=600；人物有任何不透明像素落在畫布外時以非零代碼結束並說明哪一側超出（行為不變，只是邊界變寬）。`--dry-run` 的預覽圖中線輔助線畫在 x=600。
- **清單**：9 筆立繪的 `file` 換成新檔，`original` 不變；其他類別不動。
- **前端**：`portraitFigure(key, height)` 回傳的人物框寬與改之前相同（同一張圖、同一個 `height`），`imageLeft`、`imageHeight` 對應 1200 寬的畫布；沒量過的立繪退回整張畫布寬（1200）。
- **畫面驗收**（390×780，改前改後各截一張比對，人物輪廓位置差距在 1px 內）：城鎮城門口、角色頁、職業詳細頁、轉職列表列、轉職成功彈窗、建角職業介紹書；另外確認缺圖時的佔位圖在職業介紹書裡置中。
- **不在範圍**：見 Non-Goals。內容檔、資料表、scaffold 產生檔、`schema.ts`、admin 路由都不涉及；內容圖只用 `tools/assets` 的 `import` 更新（硬規則 6）。

## Risks / Trade-offs

- 重新匯入需要 repo 根目錄的 `.env.r2` 才能上傳；沒有時先用 `--dry-run` 完成其餘工作並回報，不自行建立或填寫金鑰。
- 畫布面積變成 1.5 倍，解碼後佔的記憶體變多；同時顯示的立繪最多兩張，可接受。
- `figureBounds` 與前端畫布寬必須和 R2 上的檔案同時切換：清單與程式在同一個 commit 更新，避免人物位置錯開。
- 完成後仍不能部署 NAS（怪物重調前）。
