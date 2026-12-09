## Context

現況（2026-12-09 讀程式確認）：

- 每打倒一隻怪，`RewardFormulas.JobExperience` 回傳怪物內容的 `jobExperience`（1～4），`AdventureSimulator` 乘上 `JobExperience` 倍率後，同一個數字同時加進現職的熟練度與技能點（`JobGain(JobId, Proficiency, SkillPoints)`）。熟練度在 `AdventureService` 寫入時封頂，技能點不封頂。
- 傭兵戰鬥（`MercenarySimulator`）也累加 `jobExperience`，不乘倍率，由 `AdventureService.MergeJobGains` 併進同一筆。
- 升級只有一個函式 `LevelUp.Apply`，四個地方呼叫：冒險戰鬥、傭兵戰鬥、任務獎勵（`MissionRewards`）、經驗膠囊（`ConsumableUse`）。
- 技能每一級有 `money` 與 `proficiency`（技能點花費）。`SkillService.LearnAsync(skillId, jobId)` 用 `jobId` 決定扣哪個職業的技能點；「以前當過的職業」＝有熟練度紀錄的職業。
- 心得書（`ConsumableKind.ProficiencyBook`，24 本）只加技能點、不加熟練度。出現在：Domain 的 `ConsumableKind`、`ConsumableUse`；`JsonGameContent` 的內容檢查；`items.json`（24 本）、`monsters.json`（6 隻怪各掉一本 LV1）、`missions.json`（任務 258、259、260 各要交 2 本）；測試內容 `test-job-notes`；遊戲前端 `inventory.ts`、`bagText.ts`；後台 `ItemVo.ts`、`itemLabels.ts`；`scripts/import-wog45.py`；兩份 OpenAPI 與 `schema.ts`（產生檔）；`README.md`。商店、配方、勳章所、任務獎勵、寶箱都沒有引用。
- 存檔裡道具 id 不在內容的列，`InventoryRepository.ToEntry` 讀取時略過（資料庫保留，內容加回來就恢復）。
- 資料表 `character_job_proficiency(character_id, job_id, proficiency, skill_points)`；目前最新的 migration 是 `V000000030`。
- 平衡報告沒有職業經驗或熟練度欄位。

使用者 2026-12-09 的決定：每升一級給現職 400 熟練度（練滿不再給、不轉給別的職業、一次升多級每級都給）；技能點整個拿掉、升技能只花現有金幣價；第一次學要正在當那個職業、學過的轉職後可繼續升；技能書關卡這次不做；職業經驗加倍的密藥與住宿改乘升級給的 400；怪物的 `jobExperience` 欄位整個拿掉；現有技能點作廢。

使用者 2026-12-09 第二輪的決定（`/spectra-ingest`）：

- 任何來源的升級都給熟練度（跟原本的設計一樣）；膠囊的用途是拿經驗，升級給熟練度是另一回事，不用另外限制。
- 職業經驗加倍的密藥與修練廂房保留、乘在 400；傭兵戰鬥造成的升級也乘。
- 心得書的功能移掉；任務之後還會重新檢視，這次先不改任務內容。
- 學過的技能可以任意升，限制只在取得。
- 要有專屬的升級彈窗：結算只顯示拿到多少經驗等，按確定後再出現升級彈窗，顯示 Lv 升到多少、每項能力提升多少等。
- 技能頁照設計稿 v138。
- v139 的升級彈窗：一次升多級合計成一張；能力 0 也列（淡色）；熟練度段寫獲得、等級跨越、習得奧義；背包用膠囊升級只跳彈窗、不出提示；完成任務升級也跳同一張彈窗。
- 看著戰報時升級不跳彈窗（A 案）；戰報要有獨立的「升級」篩選，不跟「觸發」放一起（v140）。

使用者 2026-12-09 第三輪的決定（升級行，v141～v143）：

- 升級行只有顏色和文字太單調，要有文字特效、前面放 icon：選 C 案的底帶，icon 換成 A 案的金箭頭＋月桂。掉落、觸發先不加 icon（「有比較特別的再加就好」）。
- 要考慮一口氣升很多級（「因為可以轉生，所以還是有可能在低等的時候打強的怪」）：同一場戰鬥的升級合成一格，舞台演出只播一次。
- 不要自動折行，「直接分 2～4 行這樣，不用斷一半」：等級、能力值上升、熟練度上升（有的話）、熟練度升級（有的話）各一行。
- 能力成長那一行放不下時只在「HP SP」與四項能力之間換行；等級與熟練度等級兩行粗體、另外兩行淡褐一般粗細。

下面的決定除了標「使用者定」的以外，都是 Claude 定的，使用者可以改。

## Design Source

- Source: claude.ai 成品「EBO 新比例畫面」v143（畫布版本 id `1796795400-16c3`；技能頁是 v138 `1796792256-0ac4` 的內容，升級彈窗是 v139 `1796792958-dd57`，升級分頁是 v140 `1796793747-dc6e`，升級行的底帶、icon、動畫是 v142 `1796795016-a2db`，升級行分行是 v143），板子 CharacterFit、AdventureFit、BagFit；EBO-design 的筆記 `design-proficiency-from-level-ups-v138.md`（共享筆記資料夾，§1～§3 技能頁、§11 升級彈窗、§12 升級分頁、§14 升級行的底帶、icon、動畫、§15 升級行分行；§5、§6、§13 與 §14 的單行寫法作廢）、截圖在 `.design-work/shots/`（`cf2-skills*.png`、`cmp-lv1.png`、`cmp-lv2.png`、`cmp-baglv.png`、`cmp-lvtab.png`、`cmp-lvtab780.png`、`av-offFull.png`、`cmp-lvfinal.png`、`cmp-lvrows780.png`、`cmp-lvrows624.png`）。
- 使用者已同意：技能頁（v138）、升級彈窗與離線結算（v139）、即時冒險 A 案與「升級」分頁（v140）、升級行的樣式、同一場合成一格與固定分行（v142、v143）。
- 沒有稿：任務板上的升級彈窗（同一個元件，蓋在任務單上，不需要另外的版面）。
- 顏色照硬規則用 `theme.css` 的變數：下表的色碼先找數值相同的既有變數，沒有才新增變數（`Palette` 不用加）。

技能頁（v138）：

| 項目 | 內容 |
| --- | --- |
| 切換列 | 拿掉右邊的「技能點 N」與虛線分隔；名稱與副標往右延伸，右邊只剩 ⌄ 圓鈕；空出來的位置不放東西（錢袋就在手帳正上方） |
| 切換列副標 | 現職 `Class I・見習・已學 2 / 4 招`；其他職業 `已學 N 招`，不寫分母 |
| 職業清單 | 只列現職與教過已學技能的職業（至少一招 Lv ≥ 1）；現職沒學過技能也列；依 Class 分組，組名旁的數字＝這組列出的職業數 |
| 清單每格副標 | 現職是「現職」綠章；其他職業 `已學 N 招`，11px，位置與樣式同原本的「技能點 N」 |
| 技能卡花費 | `升級需要 27,000 金錢`／`學習需要 N 金錢`，錢不夠時金額紅字（原本的 `.no`） |
| 停用原因 | 只剩 `前置技能：X Lv N`、`金錢不足`，兩個都有時用「・」接 |
| 失敗彈窗 | 伺服器拒絕只剩 `金錢不足` 等現有原因，技能點不足的狀態已刪 |
| 示意狀態 | skills、skillsMoney、skillsPrereq、skillsPast、skillsPick、skillsPickNone；已刪 skillsPts、upNgPts |

升級彈窗（v139，冒險、背包、任務共用同一個元件）：

| 項目 | 內容 |
| --- | --- |
| 紙與位置 | 同離線結算的證書紙（border 18，border-image slice 170 fill／54px，底 `#EDE4CE`）；置中、左右 32、padding 2 14 10；彈入動畫同短結算（popIn）；點外面或「確定」都關 |
| 標題 | `升級`，思源宋體 19／900、字距 .24em，下面一條虛線 |
| 等級 | `Lv 9 → 12`，宋體 15／900；數字 Cinzel 20、金色 `#B07A00`、加光暈；上下距 10／6 |
| 六項能力 | 兩欄三列：力量｜智力、敏捷｜精神、HP 上限｜SP 上限，欄距 16；每格名稱 13px `#5A4428`、右邊數值 Cinzel 14／700 綠 `#2F6A4A`（例 `+6`），每格下面一條虛線；0 也列，數值改 400、淡色 `#A8926E`，格子位置固定 |
| 熟練度段 | 上距 12；小標 `戰士熟練度`（樣式同結算的段標）；`獲得 +1,200`（綠）；跨級加 `等級 Lv 1 → Lv 2`；這次練滿寫 `等級 Lv 4 → Max` 再加 `習得奧義 不屈`（宋體 900 金褐 `#8A5A00`）；這次加 0 時整段不出 |
| 按鈕 | `確定`，寬 150，同結算 |

| 示意狀態 | Lv | 力量 | 智力 | 敏捷 | 精神 | HP 上限 | SP 上限 | 熟練度段 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lvFull | 9 → 12 | +6 | +1 | +4 | +2 | +126 | +18 | 戰士：獲得 +1,200、等級 Lv 1 → Lv 2 |
| lvMax | 9 → 15 | +12 | +2 | +8 | +5 | +251 | +37 | 戰士：獲得 +2,400、等級 Lv 1 → Lv 2 |
| lvMastery | 162 → 163 | +3 | +0 | +1 | +1 | +58 | +9 | 戰士：獲得 +400、等級 Lv 4 → Max、習得奧義 不屈 |
| lvMaxed | 162 → 163 | +2 | +1 | +1 | +0 | +61 | +7 | 不出 |
| lvBoost | 9 → 10 | +2 | +0 | +1 | +0 | +42 | +8 | 戰士：獲得 +600 |

離線結算（v139）：只放戰鬥場數、勝敗四格、獲得（經驗、金錢）、花費、道具、任務、捕捉、傭兵；拿掉 `Lv 9 → 12` 列與熟練度列，其餘版面不變。

背包（v139）：膠囊造成升級時不出提示條、直接跳升級彈窗；沒升級時提示 `使用了 9000經驗膠囊：經驗值 +9,000`（不寫「，升級了！」）；提示條維持一行加省略號。

戰報（v140）：

| 項目 | 內容 |
| --- | --- |
| 分頁 | 全部／掉落／觸發／升級；樣式不變（13px、padding 5 10 6、間距 4，選中粗體加底線 `#B0322A`）；每個寬 46、四個合計 196，分頁列寬 366 |
| 獎勵行 | `獲得經驗 14、金錢 7。` |
| 升級的種類 | 新種類 `level`，只在「全部」「升級」出現；樣式見下面「戰報的升級行」 |
| 其他種類 | normal 墨色、muted `#9A8462`、drop `#7A5208` 粗、trigger `#9A2A1E` 粗（都不變） |
| 即時升級 | 不跳彈窗；舞台照現有演出（頭上「升級！」、Lv 閃 3 秒）；一場連升多級只播一次、Lv 直接跳到最後 |

戰報的升級行（v142 的底帶、icon、動畫；v143 的分行）。同一場戰鬥的升級是一格：一個底帶、一個 icon，裡面 2～4 行（成長行換行時 5 行）。

| 項目 | 值 | `theme.css` 變數 |
| --- | --- | --- |
| 版面 | 一格 `display:flex; align-items:flex-start; gap:5px`；icon 在行首，文字一欄 `flex:1`，從 icon 右邊（18＋5）開始，390 寬時可用寬 315；每行 13px、行高 1.45（19px），行間不另加距 | — |
| 底帶 | `linear-gradient(90deg, rgb(242 193 78 / .34), rgb(242 193 78 / 0) 90%)`，圓角 3，padding 2px 6px，margin 0 -6px | 新增 `--adventure-log-level-band-rgb: 242 193 78` |
| icon | 金箭頭＋月桂，18×18，`drop-shadow(0 1px 1px rgb(60 35 10 / .35))` | 陰影新增 `--adventure-log-level-icon-shadow-rgb: 60 35 10` |
| ① 等級 | `升級！Lv 10`／`升級！Lv 3 → 15`，`#2F6A4A`、700 | 新增 `--adventure-log-level: #2f6a4a`（跟 `--adventure-log-drop`、`--adventure-log-trigger` 並列） |
| ② 成長 | `HP+504 SP+96 力量+24 智力+3 敏捷+12 精神+4`，`#5A3A1C`、400；成長 0 不列 | `--umber-mid`（已有） |
| ③ 熟練度 | `熟練度 +4,800`，`#5A3A1C`、400；加 0 時不出 | `--umber-mid` |
| ④ 熟練度等級 | `戰士熟練度 Lv 1 → Lv 2`，`#2F6A4A`、700；跨級才出 | `--adventure-log-level` |
| ④ 練滿 | `戰士熟練度 Lv 4 → Max，習得奧義「不屈」`，`#8A5A00`、700 | 新增 `--adventure-log-level-mastery: #8a5a00`（升級彈窗的「習得奧義」同色，一起用這個變數） |
| ② 的換行 | 分兩組：`HP SP` 一組、四項能力一組；外層 `display:flex; flex-wrap:wrap; column-gap:7px`，每組 `white-space:nowrap`，組內項距是空白加 `word-spacing:4px`；放不下只在兩組之間換行 | — |

| 動畫（`src/motion/timings.ts`） | 值 | 內容 |
| --- | --- | --- |
| `LEVEL_LINE_BAND_MS` | 600 | 底帶由左展開（background-size 0 → 100%），ease-out |
| `LEVEL_LINE_ICON_POP_MS` | 400 | icon 從 0.4 倍、透明彈出，`cubic-bezier(.2,.9,.3,1.4)` |

- 兩個動畫同時開始；只在這一格剛加進戰報時播一次，捲動、切分頁、別的行加進來都不重播；`prefers-reduced-motion: reduce` 時不播。
- icon 是設計素材：原圖 `.design-work/out/lv-arrow.png`（324×347，去背），用 `cd tools/assets && pnpm cli design <分類> <名稱> <來源圖>` 轉進 `frontend/src/assets/<分類>/`（分類與名稱由實作者照現有素材的放法決定，例如 `adventure`）。
- 實測寬度（可用 315）：`HP+504 SP+96 力量+24 智力+3 敏捷+12 精神+4` 寬 295，一行；六項都 `+9,999` 寬 411，換成兩行（120 與 284）。四項能力都到五位數才會超出，目前不會發生。
- 格高：升一級加熟練度 3 行 61；連升加熟練度加跨級 4 行 79；早已練滿 2 行 42；最壞 5 行 98。
- 示意狀態（板子群組「戰報升級行（2026-12-09 定稿）」）：lvNew、lvMulti、lvKinds、lvWorst、liveMulti。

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

冒險戰鬥、傭兵戰鬥、任務獎勵、經驗膠囊都經過 `LevelUp.Apply`，全部都給，給升級當下的職業（使用者 2026-12-09 同意，膠囊不另外限制）。理由：玩家看到的是「升級」，不會分辨經驗從哪裡來；只給其中幾種要另外解釋。

### 倍率看升級當下有沒有 JobExperience 加成

使用者定：加倍改乘升級給的 400。Claude 定的細節：

- 冒險戰鬥：沿用現有判定，用那一場開打時刻的密藥與住宿倍率。
- 傭兵戰鬥：用那一場的戰鬥時刻（`MercenaryFight.At`）。使用者 2026-12-09 同意傭兵造成的升級也乘。傭兵戰鬥原本不吃任何倍率，這是新加的；不加的話同一次離線結算裡兩條時間軸的升級拿到不同的量，沒辦法跟玩家解釋。
- 任務獎勵、經驗膠囊：用請求當下。
- 每一級各算一次：`Buffs.Scale(400, 倍率)`，四捨五入照現有做法（×1.5＝600、×1.1＝440、兩者都有＝660）。

### 封頂在升級當下算，升級事件帶實際加上的量

`LevelUpEvent` 新增 `Proficiency`：這一級實際加到現職的熟練度（乘過倍率、封頂後；練滿時是 0）。模擬器因此要知道現職目前的熟練度與上限（五級門檻合計），由呼叫端傳入；一次升多級時逐級累加、逐級封頂。`AdventureService` 寫入時仍用 `ProficiencyLevel.Gain` 再封一次當保險（兩者算出來要相同）。

同一次結算先跑傭兵、再跑冒險，冒險的起始熟練度＝原值＋傭兵這次加上的量。

### 一次結算裡的熟練度等級加成沿用結算開始時的值

熟練度等級加成（`levelBonuses`）現在就是整段結算用開始時的值，中途升到下一級熟練度等級不會立刻生效，下一次結算才算。這次不改。

### 技能點拿掉，學習與升級只扣金幣

使用者定。技能每一級的 `proficiency` 欄位從 `skills.json`、Domain、後台紀錄拿掉，`money` 不動。精通技能原本規定「金幣與技能點花費都是 0」，改成只規定金幣是 0。

### 沒學過要現職有教，學過不看職業

使用者定規則（2026-12-09 再確認：只要已取得就可以任意升，限制都在取得上）；Claude 定 API：`POST /api/skills/learn` 不再收 `jobId`——沒有技能點後，它唯一的用途（選扣哪個職業的點數）消失了。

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
| 戰鬥 `levelUp` 事件 | — | 新增 `proficiency`、`jobName`、`proficiencyLevelBefore`、`proficiencyLevelAfter`、`masterySkillName`（見「同一場戰鬥的升級合成一格，固定分行」） |
| 結算 `summary` | `jobExperience` | 改名 `proficiency`（這段期間實際加上的熟練度合計，含傭兵戰鬥造成的升級） |
| `GET /api/characters/me` 的 `proficiencies[]` | `jobId`、`proficiency`、`skillPoints` | 拿掉 `skillPoints` |
| 技能總覽 | 頂層 `skillPoints`、`jobs[].skillPoints`、`next.proficiency`、`next.skillPoints`、`next.enoughProficiency`、`next.enoughSkillPoints` | 全部拿掉 |
| `POST /api/skills/learn` 請求 | `skillId`、`jobId` | 只有 `skillId` |
| `POST /api/inventory/use` 回應 | `skillPoints` | 拿掉；升級給的熟練度在 `levelUp.proficiency` |
| `POST /api/adventure/advance`、`/offline`、`/api/inventory/use`、`/api/missions/complete` 回應 | — | 新增 `levelUp`（見「升級回報放在會升級的回應上」） |

### 心得書功能移除，種類 ProficiencyBook 整個拿掉

**Supersedes**: 心得書改給現職熟練度，練滿時拒絕使用

使用者定：心得書的功能移掉。Claude 定的做法：

- `ConsumableKind.ProficiencyBook` 從 Domain 拿掉，連同 `ConsumableUse` 的分支、`JsonGameContent` 的 `usesAmount` 判斷、遊戲前端 `inventory.ts`／`bagText.ts`、後台 `ItemVo.ts`／`itemLabels.ts`、`scripts/import-wog45.py`、測試內容的 `test-job-notes`。內容檔（含後台草稿）出現這個種類時載入失敗。
- `PROFICIENCY_FULL` 不新增；`UseOutcome.SkillPoints` 拿掉（不改名）——沒有道具直接給熟練度了，膠囊升級給的量走升級回報。
- 心得書不再是「會改變角色的道具」，`ConsumableUse.SettlesFirst` 不用加它。

### 任務要交的三本改成材料，其餘 21 本移除

任務 258（舞者修煉）、259（獸師修煉）、260（魔導師修煉）各要交 2 本 LV1 心得書。使用者定：這次不改任務。所以：

- 舞者心得書LV1（`item-1859`）、獸師心得書LV1（`item-1860`）、魔導心得書LV1（`item-1855`）留在 `items.json`，改成 `category: "Material"`、拿掉 `consumable` 與 `amount`，id、名稱、價格、`shopLevel`、`shopSellable` 不動。材料是現有分類裡唯一「不能用、可以賣、任務可以收」的；用鑰匙或勳章會帶進別的規則。
- 掉這三本的怪（無聲鬥士、月光皇族、金屬破壞者）與三個任務不改。
- 其餘 21 本（`item-1853`、`1854`、`1856`～`1858`、`2239`～`2254`）從 `items.json` 刪掉；瘟疫殭屍、墓地亡靈、幽靈史萊姆掉的狂戰士／風水／騎士心得書LV1 那一筆掉落一起刪，同一隻怪的其他掉落不動。
- 2026-12-09 查過 `backend/content/*.json`：這 21 本只出現在 `items.json` 與上面三隻怪的掉落，商店、配方、勳章所、任務、寶箱都沒有引用；`frontend/src/assets/content-manifest.json` 沒有它們的圖。
- `scripts/import-wog45.py`：原版 `d_type` 6 的道具，上面三本輸出成材料，其餘用 `gaps.exclude` 排除（連帶不輸出它們的掉落）。腳本不用重跑，改完用現有的腳本測試或 `--dry-run` 確認不再輸出 `ProficiencyBook`。

### 存檔裡被移除的道具沿用既有做法

`InventoryRepository.ToEntry` 對內容裡沒有的道具 id 回 null：背包不列、資料庫保留。21 本被移除的心得書照這個做法，不寫 migration、不補償（只有本機與測試站）。留下的三本因為分類從消耗品變材料，存檔裡的會出現在材料分頁；材料分頁因此超過容量時會怎樣沒有查過，由任務 3.5 在本機資料確認。

### 升級回報放在會升級的回應上

升級彈窗要顯示「Lv 從幾到幾、每項能力加多少、HP／SP 上限加多少、熟練度加多少」。現在的 API 給不出來：

- 結算只回報最後 30 秒的事件，離線 8 小時升的級大多沒有 `levelUp` 事件；`summary.levelsGained` 只有級數，`offline.levelBefore` 只有起點等級。
- `POST /api/inventory/use` 與 `POST /api/missions/complete` 只有 `levelsGained`。
- 前端沒有「升級前的角色」可以相減（開 App 第一個請求就是結算）。

所以四個回應都加 `levelUp`（沒升級是 null）：`levelBefore`、`levelAfter`、`growth`（`strength`、`intelligence`、`agility`、`spirit`）、`maxHealthPointsGrowth`、`maxManaPointsGrowth`、`jobId`、`jobName`、`proficiency`、`proficiencyLevelBefore`、`proficiencyLevelAfter`、`masterySkillName`（這次練滿且職業有奧義才有，否則 null）。後六個是設計稿 v139 的熟練度段要的：前端沒有每個職業的門檻與奧義可查，而且規則只能寫在 Domain。轉職是獨立的請求（`JobService`），不會發生在這四個請求裡面，所以一份回報的熟練度都算在同一個職業。數字在 Domain 從 `LevelUp.Apply` 的結果加總（例如 `LevelUpReport.From(events, levelBefore)`），Api 只轉欄位。

- 結算：涵蓋整次結算（含事件窗口外、含傭兵戰鬥造成的升級）。
- 使用道具：頂層 `levelUp` 只算道具本身給的級數；使用前先結算的那一段在 `offline.levelUp`。兩段分開、不合併：頂層的由背包馬上顯示，`offline.levelUp` 跟著那份離線結算走（見「升級彈窗的出現時機」）。
- `summary.proficiency`、`levelsGained`、`offline.levelBefore` 留著不動（已有畫面在用），跟 `levelUp` 的關係：`summary.levelsGained` 只算冒險本身的升級，傭兵戰鬥造成的升級在 `mercenary.levelsGained`，所以 `levelUp.levelAfter − levelUp.levelBefore = summary.levelsGained + mercenary.levelsGained`；`summary.proficiency` 含傭兵那段，等於 `levelUp.proficiency`（2026-12-09 審查後由 Claude 定：摘要行的場數、經驗、金錢都只講冒險，升級數維持同一個口徑）。

### 升級彈窗的出現時機

使用者定（2026-12-09，看過 v139）：

- 離線結算：「離開期間」彈窗拿掉等級行與熟練度列；關掉後有升級才接著開升級彈窗。
- 看著戰報時升級：不跳彈窗（A 案）。舞台照現有升級演出，戰報寫升級行。
- 背包用膠囊升級：只跳升級彈窗、不出提示條；沒升級照舊一行提示（不再寫「，升級了！」）。
- 完成任務升級：等待層拿掉後開在任務單上；任務單的「升到 LvN」不動。
- 一次升多級合計成一張；用證書紙，一個「確定」。

Claude 定的細節（可改）：

- 升級彈窗只跟著「離開期間」彈窗出現：離開不到 10 分鐘（沒有結算彈窗）的升級不跳彈窗。理由：跟 A 案同一個原則——剛剛還在玩的人不打斷；這種升級若在最後 30 秒內，戰報有升級行。代價：在別的畫面待了幾分鐘期間升的級，只看得到等級數字變了。
- 使用道具前先結算的那一段（`offline.levelUp`）不在背包顯示：那份離線結算若被留到進冒險頁時顯示（既有規則：離開 10 分鐘以上且有戰鬥），它的升級彈窗跟在那張結算後面；沒被留下就不顯示。這樣每一張升級彈窗只對應一份回報，不需要合併。
- 兩份結算連著顯示時（留下的那份＋進場結算），順序是 結算一 → 升級一 → 結算二 → 升級二。

**Supersedes**：這一節取代先前的三個細節——「看著戰鬥時升級，播放到最後一個 `levelUp` 事件時開彈窗」「沒有離開期間彈窗但有升級時直接開」「彈窗還開著又有新的升級就合併成同一個」。使用者選了 A 案（不打斷掛機），彈窗不會在播放中出現，也就不會疊在一起；`level-up-popup` 規格原本的「Several reports are shown as one popup」與 `src/game/` 的合併函式一併取消。

### 戰報的升級行有自己的種類與分頁

使用者定：升級要有獨立的篩選，不跟「觸發」放一起。現況：`battleLog.ts` 把 `levelUp` 事件寫成 `kind: "trigger"`，`LogTab` 只有 `all`／`drop`／`trigger`。改成 `LogLineKind`、`LogTab` 各加 `"level"`，升級行用 `kind: "level"`，`logLinesForTab` 不用改；`AdventureLog.tsx` 的分頁加「升級」排最後。顏色是 EBO-design 的提案（待使用者確認）。

### 同一場戰鬥的升級合成一格，固定分行

使用者定：同一場戰鬥連升多級要合起來（轉生後低等打強怪會一次升很多級）；升級行固定分行、不自動折行；樣式是底帶加金箭頭 icon。下面的做法是 Claude 定的：

- **哪些事件算同一場**：`LevelUp.Apply` 一次回傳的升級事件在回應裡是連著的（中間沒有別的事件）。前端把「連續的 `levelUp` 事件」當成一場，在 `src/game/` 合成一筆（等級前後、成長合計、熟練度合計、熟練度等級前後、奧義名稱），戰報加一格、舞台播一次演出、狀態欄的 Lv 直接到最後。兩場戰鬥各自升級時中間隔著下一場的事件，所以是兩格。
- **第 ④ 行的資料放在事件上**：熟練度等級的門檻與奧義只有 Domain 知道，而且事件窗口只有最後 30 秒，不能拿整個回應的 `levelUp` 回報來用（那是整段結算的合計）。所以每個 `levelUp` 事件多帶 `jobName`、`proficiencyLevelBefore`、`proficiencyLevelAfter`、`masterySkillName`（那一級把職業從未滿帶到 5 且職業有奧義才有，否則 null），算法跟升級回報同一套（`ProficiencyLevel.Of`、職業的 `MasterySkillId`）。前端合併時取第一個事件的 before、最後一個的 after、任一個非 null 的奧義名稱。
- **第 ① 行的升級前等級**：第一個事件的 `newLevel − 1`，不另外加欄位。
- **成長行的資料形狀**：`src/game/` 回傳兩組（`HP`、`SP` 一組，四項能力一組）的項目陣列，由畫面分組排版；不用在字串裡塞不可見字元。
- **練滿但職業沒有奧義**：第 ④ 行寫到 `Max` 為止，一樣用練滿的顏色。
- **動畫只播一次**：戰報每一格的 key 穩定（現有的 `LogLine.id`），「剛加進來」的標記只在那一格被加進戰報的那一次存在；切分頁、捲動、別的行加進來都不重新掛上標記。

**Supersedes**：取代先前「戰報與結算的文字」裡的單行寫法（`升級！Lv 9（HP+42 SP+8 力量+2 敏捷+1），熟練度 +400`、一次升多級每級一行、沿用 `describeGrowth` 不改）與 Design Source 裡「升級行的綠色待確認」。已完成的任務 1.1 把 `LevelUpEvent` 定成只多一個 `Proficiency`，這裡再多四個欄位，由新任務 5.5 補上。

### 怪物的 jobExperience 欄位整個拿掉

使用者定。`monsters.json`、`MonsterDefinition`、`MonsterFormula`（後台的預設值公式）、`MonsterRecord`、後台表單、`scripts/import-wog45.py`、測試內容都拿掉。內容檔出現 `jobExperience`（怪物）或 `proficiency`（技能等級）時載入失敗並指出檔案與鍵，避免舊試算表匯回來又帶進去。`tools/content-sheet` 的欄位是從資料推出來的，預期不用改程式，只更新測試資料。

### 資料庫刪掉 skill_points 欄位

新增 `backend/db/ddl/V000000031__drop_job_skill_points.sql`：`ALTER TABLE character_job_proficiency DROP COLUMN skill_points;`。這是刪欄位，不是硬規則 3 列的 `DROP TABLE`／`DROP VIEW`／`DROP DATABASE`／`TRUNCATE`。步驟：寫 migration → `docker compose up -d` → `./scripts/scaffold-db.sh` → 改 repository。現有技能點作廢（使用者定），不做資料轉換。

### 戰報與結算的文字

- 每場獎勵那一行：`獲得經驗 X、金錢 Y。`（拿掉熟練度）。
- 升級那一格：同一場的升級合成一格，分行寫 `升級！Lv N`（連升寫 `升級！Lv a → b`）、成長（`HP+N SP+N 力量+N 智力+N 敏捷+N 精神+N`，0 不列）、`熟練度 +N`（合計大於 0 才有）、`{職業名}熟練度 Lv x → Lv y`（跨級才有；練滿寫 `Max`，有奧義再接 `，習得奧義「{名稱}」`）。
- 離線結算：「獲得」只有經驗與金錢；等級與熟練度改由升級彈窗顯示。
- 升級彈窗：`升級`、`Lv a → b`、`力量 +N`、`智力 +N`、`敏捷 +N`、`精神 +N`、`HP 上限 +N`、`SP 上限 +N`（0 寫 `+0`）；熟練度段 `{職業名}熟練度`、`獲得 +N`、`等級 Lv x → Lv y`（滿級寫 `Max`）、`習得奧義 {名稱}`，這次加 0 時整段不出。
- 背包：三本留下的心得書是材料，沒有效果列、沒有「使用」；膠囊沒升級的提示是 `使用了 {名稱}：經驗值 +N`，升級時沒有提示。
- 技能頁：不再出現「技能點」三個字；花費列 `升級需要 X 金錢`／`學習需要 X 金錢`；不足原因剩前置技能與金錢不足。

## Implementation Contract

**Behavior**

- 角色每升一級，升級當下的職業熟練度加 `round(400 × JobExperience 倍率)`，加到五級門檻合計為止。
- 打怪本身不再給熟練度；技能點不存在。
- 學技能只扣金幣。

**Interface / data shape**

- Domain：`LevelUpEvent(AtSeconds, NewLevel, Growth, MaxHealthPointsGrowth, MaxManaPointsGrowth, Proficiency, JobName, ProficiencyLevelBefore, ProficiencyLevelAfter, MasterySkillName)`；`RewardEvent` 沒有 `JobExperience`；`AdvanceSummary.JobExperience` 改名 `Proficiency`；`JobGain(JobId, Proficiency)`；`JobProficiency(JobId, Proficiency)`；`UseOutcome` 沒有 `SkillPoints`；`ConsumableKind` 沒有 `ProficiencyBook`；新增升級回報（`levelBefore`、`levelAfter`、能力與 HP／SP 上限成長合計、職業 id 與名稱、熟練度、前後的熟練度等級、這次習得的奧義名稱）；`MonsterDefinition` 沒有 `JobExperience`；技能等級定義沒有 `Proficiency`；`MercenaryRun.JobExperience` 改成這次加上的熟練度。
- Application：`IJobProficiencyRepository.AddAsync(characterId, jobId, proficiencyDelta)`，沒有 `SpendSkillPointsAsync`；`SkillService.LearnAsync(accountId, skillId)`。
- API：見上面「API 欄位」表。OpenAPI 兩份文件與兩份 `schema.ts` 用 `dotnet build`、`pnpm generate:api` 重新產生，不手改。
- 內容：`monsters.json` 每筆沒有 `jobExperience`；`skills.json` 每一級沒有 `proficiency`；`items.json` 沒有 `ProficiencyBook`，三本任務用的心得書是材料，其餘 21 本與它們的掉落移除。
- 資料庫：`V000000031__drop_job_skill_points.sql`。

**Failure modes**

- 學習：`400` 加原因代碼（順序 `WRONG_JOB`、`PREREQUISITE`、`MAX_LEVEL`、`NOT_ENOUGH_MONEY`），不改任何資料。
- 使用留下的三本心得書：`400`、`NOT_USABLE`（材料本來就不能用）。
- 內容檔帶舊鍵或 `ProficiencyBook`：載入失敗，`GameContentException` 指出檔案與鍵（或道具）。
- 後台存檔帶舊欄位：沿用後台現有的錯誤格式（`{field, message}`），不改成代碼。

**Acceptance criteria**

- `./scripts/check.sh` exit code 0。
- 全 repo（不含 `docs/`、封存的變更、migration 歷史檔）搜尋不到指「技能點」的 `skillPoints`／`SkillPoints`／`skill_points`／`enoughProficiency`／`NOT_ENOUGH_PROFICIENCY`，也搜不到怪物的 `jobExperience` 與 `ProficiencyBook`。**注意**：`SkillCostKind.SkillPoints`、`ReduceSkillPointsEffect`、補給的 SP 等指的是戰鬥用的 SP，不是技能點，不能動；`BuffKind.JobExperience` 保留。
- 各 delta spec 的 scenario 都有對應測試。
- 實機：看著戰報升級時戰報多一格升級（分行、有 icon 與底帶、剛出現時播一次動畫）、出現在「升級」分頁而且不跳彈窗，一場連升多級只有一格；離線結算關掉後跳升級彈窗；膠囊升級只跳彈窗；技能頁沒有技能點、學技能只扣金幣、留下的三本心得書在材料分頁且不能用。

**Scope boundaries**

- 範圍內：上面列的規則、API、內容、資料庫、畫面文字、升級彈窗、後台表單。
- 範圍外：技能書、金幣定價、400 的調整、平衡報告新增欄位、任務 258～260 的內容、即時冒險的升級彈窗或小卡（B、C 案）、離開不到 10 分鐘的升級通知。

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
- **留下的三本心得書名不符實**：名字還叫心得書、卻是不能用的材料，任務 259 的獎勵是 0 金錢。使用者說任務之後會重新檢視，到時一起處理。
- **存檔裡的心得書消失**：持有 21 本被移除心得書的角色，背包不再列出（資料庫的列還在）。部署前用 `SELECT item_id, COUNT(*) FROM character_inventory WHERE item_id IN (…) GROUP BY item_id` 看本機與測試站有幾筆，回報數字即可，不用處理。
- **短暫離開的升級沒有彈窗**：在別的畫面待不到 10 分鐘期間升的級不會通知。→ Claude 的決定，使用者覺得漏掉的話，改成「進冒險頁的結算有升級就開」只要改 `level-up-popup` 一條需求。
- **被換掉的留存結算**：既有規則是留存的離線結算只留離開最久的一份，被換掉那份的升級回報跟著丟掉。很少發生（要連續用兩次道具、兩次都離開超過 10 分鐘），接受。
- **連續的升級事件當成一場**：如果之後有別的來源讓兩場戰鬥的升級事件連在一起（中間沒有任何事件），會被合成一格。現在每場戰鬥至少有遭遇、攻擊、獎勵事件，不會發生；用測試「兩場各自升級是兩格」釘住。
- **升級格的動畫靠穩定的 key**：戰報列若被重新掛載（例如 key 改用陣列索引）動畫會重播。→ 任務 8.6 的元件測試釘住「切分頁後沒有重播標記」。
- **升級回報與既有欄位重複**：`levelUp.proficiency` 與 `summary.proficiency`、`levelAfter − levelBefore` 與 `levelsGained` 是同一件事的兩種寫法。→ 用同一份 Domain 結果算，並寫測試比對。
