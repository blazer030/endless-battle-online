## Context

現況（2026-12-09 讀程式確認）：

- 每打倒一隻怪，`RewardFormulas.JobExperience` 回傳怪物內容的 `jobExperience`（1～4），`AdventureSimulator` 乘上 `JobExperience` 倍率後，同一個數字同時加進現職的熟練度與技能點（`JobGain(JobId, Proficiency, SkillPoints)`）。熟練度在 `AdventureService` 寫入時封頂，技能點不封頂。
- 傭兵戰鬥（`MercenarySimulator`）也累加 `jobExperience`，不乘倍率，由 `AdventureService.MergeJobGains` 併進同一筆。
- 升級只有一個函式 `LevelUp.Apply`，四個地方呼叫：冒險戰鬥、傭兵戰鬥、任務獎勵（`MissionRewards`）、經驗膠囊（`ConsumableUse`）。
- 技能每一級有 `money` 與 `proficiency`（技能點花費）。`SkillService.LearnAsync(skillId, jobId)` 用 `jobId` 決定扣哪個職業的技能點；「以前當過的職業」＝有熟練度紀錄的職業。
- 心得書（`ConsumableKind.ProficiencyBook`）只加技能點、不加熟練度。
- 資料表 `character_job_proficiency(character_id, job_id, proficiency, skill_points)`；目前最新的 migration 是 `V000000030`。
- 平衡報告沒有職業經驗或熟練度欄位。

使用者 2026-12-09 的決定：每升一級給現職 400 熟練度（練滿不再給、不轉給別的職業、一次升多級每級都給）；技能點整個拿掉、升技能只花現有金幣價；第一次學要正在當那個職業、學過的轉職後可繼續升；技能書關卡這次不做；職業經驗加倍的密藥與住宿改乘升級給的 400；怪物的 `jobExperience` 欄位整個拿掉；現有技能點作廢。

下面的決定除了標「使用者定」的以外，都是 Claude 定的，使用者可以改。

## Design Source

- Source: 還沒有。等 EBO-design 出稿後，用 `/spectra-ingest` 補上成品版本號與數值表。
- 要出稿的畫面：技能頁（切換列、職業清單、技能卡的花費列與不足原因）、戰報的升級那一行、離線結算、背包心得書的說明與使用結果。
- 這份規格只寫行為與文字，不寫位置、尺寸、顏色。

## Goals / Non-Goals

**Goals:**

- 熟練度只從升級來，數字固定、可預期。
- 技能點從規則、資料、API、畫面、內容檔完全消失。
- 學技能的規則簡化成一句：沒學過要現職有教，學過就能繼續升。

**Non-Goals:**

- 技能書關卡、金幣重新定價、依階級區分每級熟練度、舊技能點補償（見 proposal）。
- 密藥與房型的種類名稱 `JobExperience` 不改名。

## Decisions

### 每升一級給 400 熟練度，數字放在 Domain 一處

使用者定：400、一次升多級每級都給。常數放 Domain（例如 `ProficiencyRules.PerLevelUp`），`LevelUp.Apply` 是唯一發放的地方。400 不放內容檔——只有一個數字，之後要依階級區分時再搬。

### 四種升級來源都給熟練度

冒險戰鬥、傭兵戰鬥、任務獎勵、經驗膠囊都經過 `LevelUp.Apply`，全部都給，給升級當下的職業。理由：玩家看到的是「升級」，不會分辨經驗從哪裡來；只給其中幾種要另外解釋。

### 倍率看升級當下有沒有 JobExperience 加成

使用者定：加倍改乘升級給的 400。Claude 定的細節：

- 冒險戰鬥：沿用現有判定，用那一場開打時刻的密藥與住宿倍率。
- 傭兵戰鬥：用那一場的戰鬥時刻（`MercenaryFight.At`）。傭兵戰鬥原本不吃任何倍率，這是新加的；不加的話同一次離線結算裡兩條時間軸的升級拿到不同的量，沒辦法跟玩家解釋。
- 任務獎勵、經驗膠囊：用請求當下。
- 每一級各算一次：`Buffs.Scale(400, 倍率)`，四捨五入照現有做法（×1.5＝600、×1.1＝440、兩者都有＝660）。
- 心得書不吃倍率（它不是升級）。

### 封頂在升級當下算，升級事件帶實際加上的量

`LevelUpEvent` 新增 `Proficiency`：這一級實際加到現職的熟練度（乘過倍率、封頂後；練滿時是 0）。模擬器因此要知道現職目前的熟練度與上限（五級門檻合計），由呼叫端傳入；一次升多級時逐級累加、逐級封頂。`AdventureService` 寫入時仍用 `ProficiencyLevel.Gain` 再封一次當保險（兩者算出來要相同）。

同一次結算先跑傭兵、再跑冒險，冒險的起始熟練度＝原值＋傭兵這次加上的量。

### 一次結算裡的熟練度等級加成沿用結算開始時的值

熟練度等級加成（`levelBonuses`）現在就是整段結算用開始時的值，中途升到下一級熟練度等級不會立刻生效，下一次結算才算。這次不改。

### 技能點拿掉，學習與升級只扣金幣

使用者定。技能每一級的 `proficiency` 欄位從 `skills.json`、Domain、後台紀錄拿掉，`money` 不動。精通技能原本規定「金幣與技能點花費都是 0」，改成只規定金幣是 0。

### 沒學過要現職有教，學過不看職業

使用者定規則；Claude 定 API：`POST /api/skills/learn` 不再收 `jobId`——沒有技能點後，它唯一的用途（選扣哪個職業的點數）消失了。

- 技能等級 0：現職要教這招，否則 `WRONG_JOB`。
- 技能等級 ≥ 1：不看職業，只看前置、最高等級、金幣。
- 拒絕原因剩 `WRONG_JOB`、`PREREQUISITE`、`MAX_LEVEL`、`NOT_ENOUGH_MONEY`；`NOT_ENOUGH_PROFICIENCY`、`NOT_LEARNED`（學習用的）、`JOB_UNKNOWN`（學習用的）拿掉。`NOT_LEARNED` 這個代碼在技能欄位（slots）仍在用，代碼本身保留。
- 副作用：任務獎勵給的、沒有任何職業教的技能，學過後也能花金幣升級（以前會被 `WRONG_JOB` 擋）。精通技能不受影響——它不存在已學技能裡，永遠是等級 0、沒有職業教。

### 技能總覽的其他職業改成「教過已學技能的職業」

原本「以前當過的職業」＝有熟練度紀錄。熟練度改由升級給以後，轉職後沒升過級就沒有紀錄，學到的技能會從清單消失。改成：`jobs` 先列現職，再列其他「至少教一招已學技能」的職業（`jobs.json` 順序），只列已學的技能。沒有已學技能的舊職業不再出現。

### API 欄位

| 位置 | 之前 | 之後 |
| --- | --- | --- |
| 戰鬥 `reward` 事件 | `jobExperience` | 拿掉 |
| 戰鬥 `levelUp` 事件 | — | 新增 `proficiency` |
| 結算 `summary` | `jobExperience` | 改名 `proficiency`（這段期間實際加上的熟練度合計，含傭兵戰鬥造成的升級） |
| `GET /api/characters/me` 的 `proficiencies[]` | `jobId`、`proficiency`、`skillPoints` | 拿掉 `skillPoints` |
| 技能總覽 | 頂層 `skillPoints`、`jobs[].skillPoints`、`next.proficiency`、`next.skillPoints`、`next.enoughProficiency`、`next.enoughSkillPoints` | 全部拿掉 |
| `POST /api/skills/learn` 請求 | `skillId`、`jobId` | 只有 `skillId` |
| `POST /api/inventory/use` 回應 | `skillPoints` | 改名 `proficiency`（這次使用實際加到現職的熟練度：心得書的量，或膠囊升級給的量） |

### 心得書改給現職熟練度，練滿時拒絕使用

同樣的數字（175～），加到現職、封頂、不吃倍率。現職已練滿時拒絕使用（`PROFICIENCY_FULL`），不消耗道具——不然玩家會白白吃掉一本。差一點練滿時照用，只加到滿。

心得書會改變熟練度等級（進而改變加成），所以跟經驗膠囊一樣，使用前先結算冒險。

### 怪物的 jobExperience 欄位整個拿掉

使用者定。`monsters.json`、`MonsterDefinition`、`MonsterFormula`（後台的預設值公式）、`MonsterRecord`、後台表單、`scripts/import-wog45.py`、測試內容都拿掉。內容檔出現 `jobExperience`（怪物）或 `proficiency`（技能等級）時載入失敗並指出檔案與鍵，避免舊試算表匯回來又帶進去。`tools/content-sheet` 的欄位是從資料推出來的，預期不用改程式，只更新測試資料。

### 資料庫刪掉 skill_points 欄位

新增 `backend/db/ddl/V000000031__drop_job_skill_points.sql`：`ALTER TABLE character_job_proficiency DROP COLUMN skill_points;`。這是刪欄位，不是硬規則 3 列的 `DROP TABLE`／`DROP VIEW`／`DROP DATABASE`／`TRUNCATE`。步驟：寫 migration → `docker compose up -d` → `./scripts/scaffold-db.sh` → 改 repository。現有技能點作廢（使用者定），不做資料轉換。

### 戰報與結算的文字

- 每場獎勵那一行：`獲得經驗 X、金錢 Y。`（拿掉熟練度）。
- 升級那一行：`proficiency` 大於 0 時在後面加 `熟練度 +N`；等於 0（練滿）不加。
- 離線結算「獲得」的熟練度列讀 `summary.proficiency`，0 時照現有規則省略。
- 背包：心得書說明 `效果 熟練度 +N`；使用結果 `熟練度 +N`（膠囊造成升級時也會出現）。
- 技能頁：不再出現「技能點」三個字；花費列 `升級需要 X 金錢`／`學習需要 X 金錢`；不足原因剩前置技能與金錢不足。切換列與職業清單拿掉技能點後放什麼，等設計稿。

## Implementation Contract

**Behavior**

- 角色每升一級，升級當下的職業熟練度加 `round(400 × JobExperience 倍率)`，加到五級門檻合計為止。
- 打怪本身不再給熟練度；技能點不存在。
- 學技能只扣金幣。

**Interface / data shape**

- Domain：`LevelUpEvent(AtSeconds, NewLevel, Growth, MaxHealthPointsGrowth, MaxManaPointsGrowth, Proficiency)`；`RewardEvent` 沒有 `JobExperience`；`AdvanceSummary.JobExperience` 改名 `Proficiency`；`JobGain(JobId, Proficiency)`；`JobProficiency(JobId, Proficiency)`；`UseOutcome.SkillPoints` 改名 `Proficiency`；`MonsterDefinition` 沒有 `JobExperience`；技能等級定義沒有 `Proficiency`；`MercenaryRun.JobExperience` 改成這次加上的熟練度。
- Application：`IJobProficiencyRepository.AddAsync(characterId, jobId, proficiencyDelta)`，沒有 `SpendSkillPointsAsync`；`SkillService.LearnAsync(accountId, skillId)`。
- API：見上面「API 欄位」表。OpenAPI 兩份文件與兩份 `schema.ts` 用 `dotnet build`、`pnpm generate:api` 重新產生，不手改。
- 內容：`monsters.json` 每筆沒有 `jobExperience`；`skills.json` 每一級沒有 `proficiency`。
- 資料庫：`V000000031__drop_job_skill_points.sql`。

**Failure modes**

- 學習：`400` 加原因代碼（順序 `WRONG_JOB`、`PREREQUISITE`、`MAX_LEVEL`、`NOT_ENOUGH_MONEY`），不改任何資料。
- 心得書在現職練滿時：`400`、`PROFICIENCY_FULL`，不消耗道具。代碼加在 `ErrorCodes`。
- 內容檔帶舊鍵：載入失敗，`GameContentException` 指出檔案與鍵。
- 後台存檔帶舊欄位：沿用後台現有的錯誤格式（`{field, message}`），不改成代碼。

**Acceptance criteria**

- `./scripts/check.sh` exit code 0。
- 全 repo（不含 `docs/`、封存的變更、migration 歷史檔）搜尋不到指「技能點」的 `skillPoints`／`SkillPoints`／`skill_points`／`enoughProficiency`／`NOT_ENOUGH_PROFICIENCY`，也搜不到怪物的 `jobExperience`。**注意**：`SkillCostKind.SkillPoints`、`ReduceSkillPointsEffect`、補給的 SP 等指的是戰鬥用的 SP，不是技能點，不能動；`BuffKind.JobExperience` 保留。
- 各 delta spec 的 scenario 都有對應測試。
- 實機：升級時戰報出現熟練度、技能頁沒有技能點、學技能只扣金幣、心得書加熟練度。

**Scope boundaries**

- 範圍內：上面列的規則、API、內容、資料庫、畫面文字、後台表單。
- 範圍外：技能書、金幣定價、400 的調整、平衡報告新增欄位、畫面版面（等設計稿，`ingest` 後才做版面任務）。

**硬規則**

- 規則 1：400、倍率、封頂都在 Domain；Api 只轉欄位。
- 規則 3：新 migration `V000000031`，不改舊檔；不使用 `DROP TABLE` 類語句。
- 規則 4、5：scaffold 產生檔用腳本重產，不手改。
- 規則 6：內容只改 `backend/content/*.json` 與測試內容。
- 前端規則 9、admin 規則 6：`schema.ts` 重新產生。
- admin 路由：不新增。

## Risks / Trade-offs

- **熟練度速度大幅改變**：練滿一階職業（50,000）要 125 級，三階（100,000）要 250 級。現在的等級曲線下這需要多久，要等怪物重調後量。→ 400 集中一處，之後好調。
- **低等級角色練新職業很快、高等級很慢**：升級所需經驗隨等級上升，同樣 400 熟練度的成本不同。這是使用者接受的方向（之後有轉生）。
- **技能練滿只卡金幣**：一階全技能約 91 萬～347 萬金幣、二階約 1,365 萬～3,353 萬。金幣收入沒量過，可能太快或太慢。→ 使用者決定先沿用，量到再調。
- **刪欄位不可逆**：`skill_points` 刪掉後技能點救不回來。使用者已決定作廢；只有本機與測試站資料。部署到 NAS 前照例先備份。
- **傭兵升級新吃倍率**：傭兵那條時間軸要多帶密藥與住宿資料。→ 若實作時發現代價過大，回報後可改成傭兵升級不乘倍率（規格要跟著改）。
- **載入時拒絕舊鍵**：舊的試算表或草稿匯入會直接失敗。→ 這是要的行為；草稿目錄有舊檔時實作者要一併處理。
