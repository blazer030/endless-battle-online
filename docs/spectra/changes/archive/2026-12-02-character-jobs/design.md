## Context

- 角色頁第一段（`character-screen`）已上線：登記證、能力頁、技能頁、共用等待墨點與彈窗（`frontend/src/ui/feedback/`）。登記證的「轉職」目前呼叫 `onOpenJobChange`，由 `GameScreen` 開舊外殼技能分頁（`openShell("skills", "bag")`），轉職還在舊的 `frontend/src/ui/SkillsScreen.tsx`。
- 轉職規則在 `backend/EndlessBattle.Domain/Jobs/JobChange.cs`（`Evaluate`：已是目前職業、角色等級、前一階熟練度、能力需求；`Apply` 只改 `JobId`）。`JobService.ChangeAsync` 另外把全部裝備卸回背包（`Unequipping.TryReturnAll`），放不下回 `BAG_FULL`；這是設計文件 §5.2「轉職後……裝備全部卸下回背包」。
- `GET /api/jobs`（`JobService.ListAsync`）每職業只有 `proficiencyPercent`，沒有熟練度數值與職業技能；職業技能每級文字目前只在不用登入的 `/api/public/jobs`（`PublicJobService`，單一字串）與 `/api/skills`（`SkillSummary.RowsOf` 的 kind／text，只列當過的職業）。
- 職業圖：R2 只有 4 個一階職業的 `job-icons`；職業場景、詳細背景、浮水印章不在任何類別。素材在 `.design-work/canvas/project/HomeJ.dc.html` 的 `jobVals()`（`ICON`／`SCENE`／`BG`／`SEAL` 對到 `/_blob/<id>`，原檔 `.design-work/assets/<id>.*`）：圖示 12 張（長邊 96、透明）、場景 12 張（734×236 JPG）、背景 12 張（1008×576 JPG）、章 4 張（約 155×160、透明）。
- 職業英文名與介紹只有一階 4 職，寫在 `frontend/src/ui/create/flavor.ts` 的 `jobFlavors`（另含建角專用的 `role`、`line`）。Class II 8 職的英文名與一句介紹在 HomeJ `jobVals()` 的 `EN`、`DESC`。
- 硬規則：不涉及內容檔、資料表、scaffold 產生檔、admin 路由；`frontend/src/api/schema.ts` 由 `pnpm generate:api` 重產、不手改；內容圖只用 `tools/assets` 的 `import` 更新清單（硬規則 6）。

## Design Source

- 來源：新成品「EBO 新比例畫面」https://claude.ai/artifact/Y1nSuzweihhZm9NQEbZSts 的 `CharacterFit`（2026-11-19 v40 定案、2026-12-02 v46 立繪待補加陰影；這次做板上「職業（第二段）」「轉職結果」兩組狀態）。產生器 `.design-work/work/characterfit/build.py`（轉職頁 markup 在「轉職頁：職業列表＋職業詳細」，邏輯在「職業列表／詳細」那段），點擊測試 `test-job.js`。
- 快取：`.spectra/design-cache/character-jobs/CharacterFit.dc.html`（git 忽略；素材 `/_blob/<id>`）。顏色、陰影、漸層、字級以快取檔 `.jb`、`.jrow`、`.tier`、`.tiers`、`.dp`、`.dtop`、`.dcol`、`.dinfo`、`.jup`、`.sheet`、`.skr`、`.dsk`、`.reqbox`、`.rq`、`.pop-job` 規則為準。
- 預覽：`cd .design-work && zsh work/characterfit/shots.sh <狀態>…`。
- 板子上轉職鈕直接送出（沒有確認框）；轉職不再卸裝備，所以失敗表裡沒有背包滿。
- 板子的立繪是裁到人物邊緣的原圖；R2 立繪是 800×1200 畫布、人物在 y 80～1180。表中「立繪高」指人物高：先排同樣大小的人物框，再用 `frontend/src/render/portraitFigure.ts` 把整張畫布放進框裡（實機確認時發現；角色頁另外處理，記在 `.spectra/todos.json`）。

| 區塊 | 元素 | 數值 |
| --- | --- | --- |
| 轉職頁 | 外層 `.jb` | 蓋住整個舞台、z 80；打開從右滑入 `translateX(100%) → 0`、0.35 秒 ease；關閉反向 |
| 列表 | 背景 | 公會大廳 `152ce6e1` cover，疊上下漸層（上 .86 → 170px .5 → 45% .22 → 底暗 .3） |
| 列表 | 返回鈕 | left 8、top 14、高 34、14px、字距 .12em；列表寫「角色」，詳細寫「職業列表」，前面 18px 左箭頭 |
| 列表 | Class 切換 | left 12、top 66，暗底 `rgba(14,10,8,.58)` 圓角 6；標題 `Job Class` Cinzel 13；盾形籤 28×33、間距 5（一般 `feb6bad9`、選中 `88fba3ec`），羅馬數字 Cinzel 13 白；III～V 未選時灰暗（grayscale .85、brightness .75） |
| 列表 | 分段標題 | left／right 14、top 124；`CLASS II・正式` 思源宋體 900 14px、兩側漸層細線 |
| 列表 | 清單 | top 146、左右 12、間距 9、底 24；在頁內捲動 |
| 列表 | 職業列 | 高 114、欄 `128px 1fr 24px`、框 1px `#1E130A` 圓角 5；場景底放大 1.12、右側漸暗；現職加綠框（`#9FDCCB`／`#2F7A6A`） |
| 列表 | 大頭 | 立繪高 330、`left = 60 − 330 × 頭中心`；右緣 72% 起淡出；沒有立繪「立繪待補」（圖示 56）；鎖定時剪影（brightness 0、opacity .6）、場景褪色 |
| 列表 | 資訊 | 英文 Great Vibes 19 `#E8C888`；名字思源宋體 900 23px 金漸層；標籤 11px（現職 `#2F7A6A`、鎖定半透明）；熟練度條高 5、`值 / 3,500` 11px；小籤 11px（未達條件的紅底） |
| 列表 | 敬請期待 | 暗底金框卡片，「敬請期待」思源宋體 900 22px、下一行「更高階的職業會在之後的版本開放」 |
| 詳細 | 背景 | 職業背景圖 cover，高 620，疊淡色漸層 |
| 詳細 | 立繪 | 固定在頂端（sticky、區高 560）；left `--fx`、top 62、高 470；條件未達時剪影 45%；沒有立繪「立繪待補」框 left 30、top 160、寬 150、圖示 96 |
| 詳細 | 英文草書 | right 14、top 44、Great Vibes 50 |
| 詳細 | 右欄 | left 176、right 8、top 92、間距 14；資訊框深色 9-slice（`e169ed87`，邊 22／圖 76）底 `rgba(22,15,10,.6)` |
| 詳細 | 資訊 | 圖示 22＋名字思源宋體 900 20px＋`Class II 正式` 小籤 11px；熟練度 11px＋條；「每升一級能力成長」12px；成長兩欄 11px、最高的 `#FFE3A0` 粗；介紹 12px 行高 1.6 |
| 詳細 | 轉職鈕 | 高 44、思源宋體 900 17px、字距 .4em、金框紅漆（同技能卡升級鈕）；停用暗金凹槽、`#A8936C`；下方 11px 小籤「還有 N 項條件未達成」紅字 |
| 詳細 | 羊皮紙 | 上移 30 蓋住立繪下緣、上內距 76；撕邊頂條 `aa355c60`、紙身 `e71193b8`；正中上方浮水印章 60×60 |
| 詳細 | 段落標題 | 思源宋體 900 16px、字距 .3em、兩側細線與菱形 |
| 詳細 | 職業技能卡 | 深色金框、上內距 11；圓框 48（同技能頁主動／被動）；名字 17px 金漸層；主動／被動小籤 11px；`Lv N / M` 或 `未學・最高 Lv M` 11px；點開列每級一行（欄 `42px 1fr`、13px），目前等級那行亮（`#FFF6E2`、數字 `#8FE0C8`），前置技能 12px 寫最上面 |
| 詳細 | 轉職條件 | 深色金框清單，一條一行 13px；✓ 綠圓（`#2F7A6A`）、✕ 紅圓（`#9A2A22`）18px；右邊「目前 / 需求」12px；下接「前一階職業」11px＋那一職的職業列 |
| 彈窗 | 轉職成功 | 紙框同其他彈窗；標題「轉職成功」；場景底高 170、圓角 4、下方暗漸層；立繪高 470、top 6、照雙腳偏移置中；英文草書 30 壓在下緣；名字列圖示 24＋思源宋體 900 20px；`Class II・正式` Cinzel 12；一個「確定」 |

## Goals / Non-Goals

**Goals:**

- 在角色頁裡看所有職業、轉職，不再經過舊外殼。
- 轉職只換職業，裝備、補給、技能欄原樣保留。
- `GET /api/jobs` 一次給齊職業頁要的資料。
- 補齊 12 職的職業圖、場景、背景與章，並讓 `tools/assets` 管理。

**Non-Goals:**

- 職業能力補正與「需求不足的裝備變紅、能力失效」（延後清單的一條，使用者 2026-12-02 決定之後再做）。
- 技能圖示上傳 R2（技能卡沿用技能頁的內容圖查找與佔位圖）。
- 技能欄搬家、冒險頁換新。
- Class III～V 的內容（只顯示「敬請期待」）。

## Decisions

### 轉職不再卸下裝備

`JobService.ChangeAsync` 只做「驗證條件 → `JobChange.Apply` → 寫回角色」，不讀背包、不動裝備欄與補給，不再回 `BAG_FULL`。之後沒有呼叫端的 `Unequipping.TryReturnAll`（與只給它用的型別、測試）一併移除；`InventoryService` 用的 `Unequipping.TryReturn` 保留。取代設計文件 §5.2「轉職後……裝備全部卸下回背包」（docs/superpowers/specs/2026-10-21-wog-remake-design.md），使用者 2026-12-02 決定。

替代方案：轉職前跳確認框告知會卸裝備——使用者不要卸裝備，所以不需要。轉職後能力需求不會變（裸點不變、內容沒有限定職業的裝備），所以這次不做裝備失效。

### `GET /api/jobs` 帶齊熟練度數值與職業技能

每個職業多帶 `proficiency`（該職業熟練度數值，沒當過為 0）與 `skills`（`content.SkillsOf(jobId)` 的順序，也就是 skills.json 順序）；每個技能帶角色目前的 `level`（技能書裡的等級，沒學為 0）與每級的數值列（沿用 `SkillSummary.RowsOf` 的 kind／text，和技能頁同一份）。角色頁讀入時多讀 `/api/jobs`；學技能成功、轉職成功後重讀。

替代方案：職業技能從 `/api/public/jobs` 取、目前等級從 `/api/skills` 合——要合三份資料，而且 `/api/skills` 只列當過的職業；打開職業列表時才讀——板子沒有職業列表的讀取狀態，打開要立即滑入。

### 內容圖新增三類

| 類別 | 鍵 | 畫布 | 構圖 | 透明 | 品質 | 上限 |
| --- | --- | --- | --- | --- | --- | --- |
| `job-scenes` | 職業 id | 734×236 | 等比縮放後置中裁切填滿 | 否 | 75 | 40960 |
| `job-backgrounds` | 職業 id | 1008×576 | 等比縮放後置中裁切填滿 | 否 | 75 | 122880 |
| `job-seals` | 沒有前一階的職業 id | 160×160 | 圖案長邊 88% 置中 | 是 | 85 | 16384 |

畫布照原圖尺寸（板子就是用這個尺寸畫的）。上限原本是估計值；2026-12-02 `import --dry-run` 實測 `job-backgrounds` 品質 75 時 55,770～104,930 bytes（原上限 81,920 讓 4 張降到品質 60～70、獸師降到 60 仍超過），上限改為 122,880，12 張都維持品質 75。場景（20,424～37,758）、章（6,488～10,450）、Class II 圖示（2,048～3,918）都在原上限內。前端找浮水印章時沿 `parentId` 往上找到一階職業，用它的章。三類各有一張佔位圖（`frontend/src/assets/placeholders/`）。

替代方案：放進 git 當設計素材——它們依職業 id 對應內容、會隨職業增加，照「內容圖放 R2」的分法（同旅館房型圖）。

### 職業英文名與介紹集中到 game 層

新增 `frontend/src/game/jobTexts.ts`：`jobTexts: Record<string, { english: string; description: string }>`，12 職齊全；一階 4 職照搬 `flavor.ts` 現有文字，Class II 8 職取 HomeJ `EN`、`DESC`。`flavor.ts` 只留建角專用的 `role`、`line`，建角改從 `jobTexts` 取英文名與介紹（結構性重構，畫面不變）。找不到的職業英文名為空、介紹為空字串。

替代方案：寫進 `backend/content/jobs.json`——現有決定是「內容檔只有數值，文字在前端維護」，這次沿用。

### 職業頁是角色頁裡的覆蓋層

`CharacterScreen` 多兩個狀態：`jobsOpen`（職業頁開著沒）與 `jobView: { page: "list", tier } | { page: "detail", jobId, tier }`（關掉時保留內容，才能做完滑出動畫），畫在 `ui/character/JobList.tsx`、`JobDetail.tsx`，覆蓋整個舞台（z 80，在 `ActionWait` 與彈窗之下）。登記證「轉職」打開列表、停在目前職業的 Class；列表「角色」關掉；詳細「職業列表」回列表、停在該職業的 Class。關掉再打開時重新停在目前職業的 Class。`onOpenJobChange` prop 移除。轉職成功但職業清單重讀失敗時，用 `markCurrentJob` 在本地把目前職業改標成新職業。

### 職業頁的資料由純函式算

新檔 `frontend/src/game/jobPages.ts` 提供：`jobTiers(jobs, tier)`（I～V、開放到內容最高 tier）、`jobRow(job, jobs, character)`（場景、大頭、熟練度、標籤、小籤、鎖定）、`jobDetail(job, jobs, character)`（成長與最高項、轉職鈕狀態、未達條件數、職業技能、進階路線或轉職條件與前一階職業）、`jobSealKey(job, jobs)`、`bustOffset(jobId, sex)`（列表大頭 `left = 60 − 330 × 頭中心`，頭中心表：男 戰士 .315、術士 .251、盜賊 .166、樂手 .231；女 .207、.296、.315、.183；沒有的職業 0）、`jobChangedPopup(job, sex)`、`jobChangeFailureText(reasons)`。條件判斷只讀 API 的 `levelMet`、`parentProficiencyMet`、`statRequirements[].met`、`current`、`eligible`，不在前端重算。

### 轉職的回饋

按轉職鈕 → `useActionFeedback().run`：送 `POST /api/jobs/change`，成功後同一次等待內 `Promise.all` 重讀 `getSkills`、`getJobs`（各自失敗時留舊的）。等待層收掉後換新角色（`onCharacterChange`）、技能、職業，再跳「轉職成功」彈窗，停在原本的詳細頁（這時轉職鈕變「目前職業」）。失敗時畫面不變，跳共用失敗彈窗：第一個認得的原因用 `game/skills.ts` 的 `jobReasonText`；沒有回應或都不認得寫「連線失敗」。

### 舊外殼技能分頁只留技能欄

`SkillsScreen` 拿掉學技能、轉職與職業列表，只留技能欄（裝哪 5 招）與儲存；API 只需要 `getSkills`、`setSkillSlots`。`AdventureScreen` 裡為轉職寫的「你轉職為 X。」戰報與相關測試一起移除（之後沒有從舊外殼轉職的路徑）。

## Implementation Contract

**行為**

- `POST /api/jobs/change` 成功時只改職業：裝備欄、補給、背包、技能欄、技能書不變；條件不符照舊回 400 與原因代碼（`SAME_JOB`、`LEVEL_TOO_LOW`、`PARENT_PROFICIENCY_TOO_LOW`、`STAT_TOO_LOW:<stat>`），未知職業 `JOB_UNKNOWN`；不再有 `BAG_FULL`。
- 角色頁登記證「轉職」打開職業列表；列表、詳細、轉職成功彈窗照 Design Source；舊外殼不再能轉職或學技能。

**介面**

- `GET /api/jobs` 每個元素在現有欄位外加：
  - `proficiency: number`
  - `skills: { id, name, description, slotType: "Active" | "Passive", icon: string | null, maxLevel, level, prerequisite: { skillId, name, level } | null, levels: { level, rows: { kind: "Trigger" | "Cost" | "Effect" | "Cooldown", text }[] }[] }[]`
- Api 型別名稱避開既有的 `JobSkillResponse`、`LearnableSkillResponse`（例如 `JobOptionSkillResponse`、`JobOptionSkillLevelResponse`；數值列沿用 `SkillDetailRowResponse`）。
- 前端 `JobChoiceVo` 加 `proficiency` 與 `skills`（新的 VO 型別，轉換在 `src/api/`）。
- 內容圖類別 `job-scenes`、`job-backgrounds`、`job-seals` 加進 `tools/assets` 與前端 `ContentCategories`。
- `frontend/src/game/jobTexts.ts` 的 `jobTexts`。

**失敗**

- 讀入時 `/api/jobs` 失敗：整頁讀取失敗（同其他五個請求）。
- 學技能或轉職成功後重讀職業／技能失敗：留舊資料、不跳失敗彈窗（同第一段重讀角色的做法）。
- 內容圖缺或載入失敗：各類佔位圖；職業場景、背景缺圖時列與詳細照樣顯示。

**驗收**

- 後端：`JobServiceTests`（轉職保留裝備與補給、背包滿也能轉、條件不符不寫入、清單的熟練度與職業技能、技能等級）、`JobEndpointsTests`（回應帶新欄位、轉職不回 `BAG_FULL`）。
- 前端：`jobPages` 純函式測試（列、標籤、小籤、詳細、章、大頭、彈窗、失敗文字）、`CharacterScreen.test.tsx`（打開列表、Class 切換、敬請期待、詳細、轉職成功與失敗、重讀）、`SkillsScreen.test.tsx`（只剩技能欄）、`jobTexts` 的 12 職齊全。
- `tools/assets`：三類的規格與缺圖報告測試。
- `./scripts/check.sh` exit 0；實機看 624／700／780 三種高度的列表、詳細、彈窗。

**範圍**

- 範圍內：上面的後端、前端、`tools/assets`、內容圖上傳、設計素材匯入、`docs/art/README.md`。
- 範圍外：Non-Goals 列的項目；admin 不動。

## Risks / Trade-offs

- [職業圖上限是估計] → 實作時先 `--dry-run` 量，超過再調規格與 spec。
- [R2 上傳後刪不掉] → 先 `--dry-run` 看預覽與鍵，再正式上傳；鍵由內容檔檢查。
- [`/api/jobs` 變大：12 職 × 每職技能 × 每級數值列] → 實測正式內容未壓縮約 132 KB（gzip 約 8 KB），比原估（與 `/api/skills` 的 7.3 KB 同量級）大約 18 倍；nginx 與 API 都沒開壓縮。使用者 2026-12-02 決定接受現況，之後覺得慢再處理（例如 nginx 開 gzip）。
- [轉職不卸裝備改變舊行為] → 舊存檔不受影響（不需要 migration）；延後清單記著之後的裝備失效規則。
