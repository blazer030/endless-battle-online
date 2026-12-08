## Context

現況（都開檔確認過）：

- 每個角色、每個職業一列 `character_job_proficiency`（`proficiency`、`skill_points`）。打怪時兩個數字加同一個量（`AdventureSimulator` 產生 `JobGain(job.Id, total, total)`），`JobProficiencyRepository.AddAsync` 用一句 SQL 累加，熟練度**沒有上限**；畫面用 `JobProficiencyDisplay.Full`（3,500）算百分比。
- 轉職條件在 `JobChange.Evaluate`：不是現職、角色等級 ≥ `unlockLevel`、上一階職業（`parentId`）的熟練度 ≥ `proficiencyRequired`、能力需求。`jobs.json` 的 8 個二階職業都是 `unlockLevel` 150、`proficiencyRequired` 3500。
- `GET /api/jobs`（`JobService`）回 `unlockLevel`、`proficiencyRequired`、`levelMet`、`parentProficiencyMet`、`proficiencyPercent`、`proficiency`；`GET /api/public/jobs`（`PublicJobService`）回解鎖等級與需要的熟練度。
- 遊戲前端用到這些欄位的地方：`frontend/src/game/jobPages.ts`（職業清單的標籤與 chips、職業詳情的熟練度與轉職條件）、`frontend/src/game/jobBook.ts`（建角介紹冊的職業資料）、`frontend/src/game/skills.ts` 的 `FullProficiency`、`proficiencyPercent`、`jobReasonText`、`frontend/src/api/characterData.ts` 與 `publicData.ts` 的轉換。角色頁開啟時本來就會讀 `GET /api/jobs`，登記卡可以用清單裡現職那一筆。
- `LEVEL_TOO_LOW` 也用在任務接取（主規格 `missions`），那邊不動。
- 熟練度沒有被任務目標或勳章引用（grep 主規格只有 `missions` 的 `LEVEL_TOO_LOW`，指的是任務等級）。

## Design Source

- 來源：成品「EBO 新比例畫面」v131（id 1796737014-a357），板子 CharacterFit，狀態群組「熟練度 Lv 0～5（2026-12-08）」；EBO-design 2026-12-08 出稿，使用者同日確認（v129 五格分段條 → v130 改一條 → v131 練滿寫 Lv Max）。只改 CharacterFit；TitleFit 建角介紹冊沒有顯示解鎖條件或熟練度。
- 快取：`.spectra/design-cache/job-mastery-levels/CharacterFit.dc.html`、`design-job-mastery-v131.md`（完整數值表）。截圖在 `.design-work/shots/`（cf2-statsHigh／statsMid／statsProfMax、cf2-list1／list1Max／list2Low／list2Dual、cf2-detailWarn／detailCur／detailMax／detailReqMax／detailLow／detailDual、cf2-changeNgLv、cmp-card、cmp-dinfo、cmp-max）。

| 位置 | 左 | 右 | 條 |
| --- | --- | --- | --- |
| 登記卡 | 「熟練度」12.5px #6A5030＋「Lv N」Cinzel 700 12.5px #3A2410 | 「2,450 / 9,000」12.5px #3A2410；Lv 5 留空 | 寬 176（隨卡）、高 7、圓角 4 |
| 職業清單每列 | 「熟練」11px #D9C29A＋「Lv N」Cinzel 700 12px #F1E6CF，固定寬 42 | 不放數字 | 接在 Lv 後、間距 6、填滿剩下的寬（約 126）、高 5、圓角 3 |
| 職業詳情資訊框 | 「熟練度」11px #E3D3B2＋「Lv N」Cinzel 700 12px #FFF6E2 | 進度 11px #E3D3B2；Lv 5 留空 | 寬 158、高 5、圓角 3 |

- 條只表示這一級的進度：填 floor(`proficiencyInLevel` ÷ `proficiencyForNextLevel` × 100)%，Lv 0 也一樣；填色那段圓角跟條一樣。讀取中登記卡的條是空的。
- 條的顏色：登記卡填色 `--character-proficiency-light` → `--character-teal`（#8FD3C0→#2F7A6A），底 `rgb(var(--umber-rgb) / .12)`、內框 1px `rgb(var(--umber-rgb) / .5)`（同現有 `.registration__bar`）；清單與詳情填色 `--job-bar-light` → `--job-bar-dark`（#B8D9A8→#5E9A54），底 `rgb(var(--job-bar-track-rgb) / .18)`。
- Lv 5：字串寫「Lv Max」（Cinzel 沒有小寫，畫面上是「LV MAX」），整條滿、金色。清單與詳情（深底）條 `--job-growth-highest` → `--job-gold`（#FFE3A0→#F0CF8A），Lv 字也換 #FFE3A0；登記卡條 `--job-gold` → `--amber`（#F0CF8A→#B07A2A），Lv 字照舊深棕。
- 清單鎖住：標籤一律「條件未達」；紅色小籤 11px、寬約 60，寫「術士 Lv 3」，最多兩張（列寬 202）；能力需求照舊寫能力名稱。
- 詳情「轉職條件」：每項一列高 36，✕／✓＋「戰士熟練度 Lv 3」13px，右邊「目前 Lv 2」12px（未達 `--job-unmet-text` #FFA898、達成 `--job-met-text` #A8E4D4；5 級寫「目前 Lv Max」）；沒有角色等級那列；「前一階職業」只放 `parentId` 的職業。
- 轉職被拒：通用失敗彈窗，「{職業名}熟練度未達 Lv {等級}」「{能力}不足」。
- 色碼要用 `theme.css` 的變數；上面括號裡的色碼是稿上的值，變數不存在時先確認現有變數再新增（硬規則：顏色只定義在 `theme.css`）。
- 條件要求的等級一律寫數字（門檻不是狀態）；只有角色自己的等級到 5 才寫 Lv Max。

## Goals / Non-Goals

**Goals:**

- 熟練度點數換成 Lv 0～5，門檻寫在職業內容、可由後台調整。
- 轉職條件只看熟練度等級，可以要求多個職業。
- API 回等級、這一級的進度與條件狀態，前端不自己算等級。

**Non-Goals:**

- 每級的被動加乘、奧義、轉職回 1 等與保留能力、新職業、怪物給多少熟練度、技能點。

## Decisions

### 等級由累積點數算出來，不另存等級

使用者的決定：熟練度 Lv 1～5、愈高級要愈多、可以一路練到 Lv 5 不用轉走（2026-12-08：「硬要轉走好像也沒好處……可以一路練到 lv5」）。

Claude 的決定：資料表不加欄位，等級＝累積點數跨過幾個門檻。還沒到第一個門檻是 Lv 0（從來沒當過的職業也是 Lv 0）。這樣門檻調整後等級會自動跟著變，不用搬資料。

### 每級門檻寫在每個職業的內容 `proficiencyLevelCosts`

Claude 的決定：`jobs.json` 每個職業一組五個正整數，依序是升到 Lv 1～5 各要多少點（不是累計值）。不做「依 tier 的共用表」，理由：後台是一筆一筆編輯職業紀錄，放在職業上不用另開一種內容；之後個別職業想練得快或慢也改得動。一階、二階現在都填 4,000／6,000／9,000／13,000／18,000（使用者同意的暫定數字，以「掛一整天約 1 萬熟練度」估，目標練滿約 5 天；這是估計值，要用實際掛機一天拿到的熟練度來確認）。

### 點數封頂在五級的合計

Claude 的決定：累積點數最多到五個門檻的合計（現在是 50,000），到頂後打怪不再加熟練度；技能點是另一個數字，照舊繼續加。舊存檔若已超過合計值，讀出來當成合計值（Lv 5），不改資料。封頂寫在 Domain 的計算裡，repository 只負責寫入算好的增加量或上限。

### 轉職條件是一份「職業＋熟練度等級」清單

使用者的決定：進階只看熟練度等級——上一階 Lv 3、上上階 Lv 5；條件要能列多個職業（複合職業）；不限制練滿才能轉；角色 Lv 150 的條件拿掉。

Claude 的決定：

- `jobs.json` 的 `unlockLevel`、`proficiencyRequired` 拿掉，新增 `proficiencyRequirements`：`[{ "jobId": "job-6", "level": 3 }]`。一階職業是空清單；8 個二階職業各一項「`parentId` 那個職業 Lv 3」。
- `parentId` 保留：它是職業樹（進階路線的顯示、內容檢查），不再參與轉職條件。條件清單裡的職業不一定要是 `parentId`。
- 原因代碼：`SAME_JOB`、每個沒達到的條件各一個 `PROFICIENCY_LEVEL_TOO_LOW:<jobId>`（照清單順序）、`STAT_TOO_LOW:<stat>`。`LEVEL_TOO_LOW`、`PARENT_PROFICIENCY_TOO_LOW` 不再由轉職回傳（`LEVEL_TOO_LOW` 任務接取還在用，代碼保留；`PARENT_PROFICIENCY_TOO_LOW` 沒有其他用途，移除）。

### 現有存檔原樣保留

Claude 的決定：不寫資料 migration。舊制練到 3,500 的角色在新制是 Lv 0（離 Lv 1 差 500）；已經是二階職業的角色不受影響，因為條件只在轉職當下檢查，但轉走之後要達到新條件才能轉回來。目前只有本機與 NAS 上的測試存檔。

### API 回等級與進度，舊欄位先並存再移除

Claude 的決定：

- `GET /api/jobs` 每個職業：`proficiency`（封頂後的累積點數）、`proficiencyLevel`（0～5）、`proficiencyInLevel`（這一級已經累積的點數）、`proficiencyForNextLevel`（升下一級要的點數；Lv 5 時是 null，這時 `proficiencyInLevel` 是 0）、`proficiencyRequirements`（每項 `jobId`、`name`、`level`、`currentLevel`、`met`）、`current`、`eligible`。
- `GET /api/public/jobs` 每個職業：`proficiencyRequirements`（每項 `jobId`、`name`、`level`）。
- 做法分三步（expand → migrate → contract），每一步結束都能 build、測試全綠：先加新欄位、舊欄位照舊回；前端與後台改用新欄位；最後移除舊欄位與 `JobProficiencyDisplay`。中間狀態下，舊欄位 `levelMet`、`parentProficiencyMet` 仍照舊內容欄位計算、可能跟 `eligible` 對不上，只存在於開發途中，不發版。
- 登記卡用 `GET /api/jobs` 裡現職那一筆，`GET /api/characters/me` 的 `jobProficiency` 不加欄位。

### 熟練度用一條進度條，練滿寫 Lv Max

**Supersedes**: job-mastery-levels / 畫面等設計稿

使用者 2026-12-08 的決定，逐版確認：

- 「熟練度我覺得可以一條就好 看 lv 就知道現在是在哪邊」——v129 的五格分段條改成一條，只表示這一級的進度。
- 「可以不用 已練滿，改用 LV Max 取代 5」——練滿時等級寫 Lv Max，右邊不寫字。
- v131 確認「可以」。

EBO-design 的判斷（使用者看過稿沒有反對）：清單每列放不下數字，只有 Lv 與條；紅色小籤只寫需要的等級、不寫目前等級。

Claude 的決定：轉職條件列右邊的「目前 Lv N」在 5 級時也寫「目前 Lv Max」；條件要求的等級照寫數字（已告知使用者，沒有反對）。複合職業的其他條件職業不出現在「前一階職業」，等加複合職業時再決定。

## Implementation Contract

**行為**

- 熟練度等級：`proficiencyLevelCosts` 為 [4000, 6000, 9000, 13000, 18000] 時，累積 0～3,999 點是 Lv 0、4,000 是 Lv 1、10,000 是 Lv 2、19,000 是 Lv 3、32,000 是 Lv 4、50,000 是 Lv 5；累積點數不超過 50,000。
- 轉職：條件清單每一項都要「該職業的熟練度等級 ≥ 需要的等級」，加上不是現職與能力需求；角色等級不再是條件。
- 打怪：現職的熟練度加到封頂為止，技能點照原本的量加。

**介面與資料**

- `jobs.json`：每個職業 `proficiencyLevelCosts`（剛好五個正整數）、`proficiencyRequirements`（`jobId` 要存在、不能是自己、不能重複，`level` 1～5）；沒有 `unlockLevel`、`proficiencyRequired`。
- Domain：一個熟練度等級的計算（由點數與門檻得到等級、這一級的進度、下一級要的點數、封頂後的點數），`JobChange.Evaluate` 改用條件清單；Api 與前端都不自己算。
- `GET /api/jobs`、`GET /api/public/jobs`、`POST /api/jobs/change` 的欄位與原因代碼如上；OpenAPI 與兩份 `schema.ts` 用產生的。
- 後台職業紀錄（`JobRecord`）、表單與 `tools/content-sheet` 的職業欄位跟著內容檔改。

**失敗情況**

- 內容檔的門檻不是五個正整數、條件指到不存在或自己的職業、等級超出 1～5、同一職業重複：載入失敗，訊息指出是哪個職業；後台存檔回 400。
- 轉職條件不足：400 與原因代碼，角色不變。

**驗收**

- 規格 `job-proficiency-levels`、`job-change` 的例子表各有 Domain 或 API 測試。
- 用正式內容載入成功；`./scripts/check.sh` exit code 0。
- 畫面：規格 character-screen 四條需求的情境各有 vitest；實機（舞台高 624 與 780）確認登記卡的字與條有出來、清單各列條的起點對齊、Lv Max 是金色。

**範圍**

- 在內：上面列的後端、內容、API、後台、試算表工具與遊戲畫面（角色頁）。
- 不在內：被動加乘、奧義、轉職回 1 等、新職業、怪物的熟練度數值、技能點。

**硬規則**

- 遊戲規則只寫在 Domain（等級計算、封頂、轉職條件）；Api 只呼叫。
- 內容只放 `backend/content/jobs.json`，測試內容放 `EndlessBattle.Tests/TestContent/jobs.json`。
- 資料表不變，不需要 migration 與 scaffold。
- `frontend/src/api/schema.ts`、`admin/src/api/schema.ts`、`backend/openapi` 都用產生的，不手改。
- admin 路由不新增；職業紀錄的欄位改動走現有的 `/admin/content/jobs`。

## Risks / Trade-offs

- 「掛一天約 1 萬熟練度」是估計值，還沒量過；門檻數字因此是暫定的，量過之後在內容檔調整即可，不用改程式。
- 拿掉角色 Lv 150 的條件後，二階職業只要上一階 Lv 3（19,000 點，約兩天）就能轉，比現在快很多；二階職業對低等角色會不會太強，要等第三段（轉職回 1 等）與怪物重調時一起看。
- 舊存檔的熟練度在新制幾乎歸零（最多 Lv 0 的 87%）；目前只有測試存檔，可以接受。
- 完成後仍不能部署 NAS（怪物還沒重調）。
