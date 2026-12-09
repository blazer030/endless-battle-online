## Why

熟練度與技能點現在都是「每打倒一隻怪拿 1～4 點」。兩個問題：

- 技能點幾乎拿不夠（騎士全部技能練滿要 54 萬點），技能練滿後又會一直溢出，是個沒有用途的數字。
- 熟練度跟打幾隻怪綁在一起，打弱怪刷熟練度最快，跟角色成長脫節。

使用者 2026-12-09 的決定：熟練度改成每升一級固定給，技能點整個拿掉，升技能只花金幣。

## What Changes

- 每升一級，升級當下的職業得到 400 熟練度；一次升多級每一級都給；練滿（五級門檻合計）後不再給，多的不轉給別的職業。戰鬥、傭兵、任務獎勵、經驗膠囊造成的升級都算。
- 職業經驗加倍的密藥與住宿（`JobExperience`）改成乘在升級給的 400 上；傭兵戰鬥造成的升級也照戰鬥當下的倍率乘（傭兵戰鬥原本不吃倍率）。
- **BREAKING** 打怪不再給熟練度與技能點：怪物內容的 `jobExperience` 欄位從內容檔、匯入腳本、後台、試算表拿掉；戰鬥的獎勵事件不再有 `jobExperience`；傭兵戰鬥不再另外給職業經驗。
- **BREAKING** 技能點拿掉：技能每一級的 `proficiency`（技能點花費）欄位拿掉，學習與升級只扣現有的金幣價（價格不動）；`character_job_proficiency.skill_points` 欄位刪除，現有技能點作廢。
- **BREAKING** 學技能的 API 簡化：`POST /api/skills/learn` 不再收 `jobId`。沒學過的技能要現職有教才能學；學過的技能不論現在是什麼職業都能繼續升。技能總覽拿掉 `skillPoints`、`enoughSkillPoints`、`enoughProficiency` 與每一級的技能點花費；拒絕原因拿掉 `NOT_ENOUGH_PROFICIENCY`、`NOT_LEARNED`、`JOB_UNKNOWN`。總覽裡「其他職業」從「有熟練度紀錄的職業」改成「教過已學技能的職業」。
- **BREAKING** 「心得書」的功能移掉：消耗品種類 `ProficiencyBook` 整個拿掉。24 本裡任務 258～260 要交的三本（舞者、獸師、魔導心得書LV1）改成不能使用的材料，任務與掉落不動；其餘 21 本連同三隻怪的掉落從內容移除。存檔裡持有被移除道具的列照既有做法不顯示。
- 新增升級彈窗：會升級的四個回應（結算、離線結算、使用道具、完成任務）帶 `levelUp`（升級前後的等級、每項能力與 HP／SP 上限的成長合計、職業、得到的熟練度、前後的熟練度等級、這次習得的奧義）；離線結算彈窗只顯示拿到的經驗等，關掉後有升級才跳升級彈窗（一次升多級合計成一張）；背包用膠囊升級只跳升級彈窗、不出提示；任務獎勵升級也用同一個彈窗。看著戰報時升級不跳彈窗。
- 戰報多一個「升級」分頁：升級改成自己的種類，只在「全部」「升級」出現，不再出現在「觸發」。同一場戰鬥升的級合成一格，固定分 2～4 行（等級、能力成長、熟練度、熟練度等級與奧義），行首有 icon、後面有淡金底帶，剛出現時播一次展開動畫；舞台的升級演出一場只播一次。戰鬥的 `levelUp` 事件多帶 `jobName`、`proficiencyLevelBefore`、`proficiencyLevelAfter`、`masterySkillName`。
- 升級事件帶這一級實際加上的熟練度；結算摘要的 `jobExperience` 改名 `proficiency`，是這段期間實際加上的熟練度合計；使用道具回應的 `skillPoints` 拿掉；角色的 `proficiencies[]` 拿掉 `skillPoints`。
- 畫面：技能頁拿掉技能點（切換列、技能卡的花費與不足原因；設計稿 v138，使用者已同意），戰報的熟練度從每場獎勵移到升級那一行，離線結算拿掉等級行與熟練度列，背包不再有心得書的效果與使用。升級彈窗、離線結算與「升級」分頁照設計稿 v139、v140。
- 後台：怪物表單拿掉職業經驗輸入，技能表單拿掉每一級的技能點輸入。

## Non-Goals (optional)

- 技能書關卡（升到某幾級要用技能書、有成功率）：使用者決定另開變更。
- 金幣價格重新定價：先沿用現有價格，量到金幣收入後再調。
- 400 這個數字依職業階級區分、或隨怪物強度變化：先用同一個數字，怪物重調後再算。
- 現有技能點換成金幣或其他補償：直接作廢（只有本機與測試站）。
- 密藥與住宿的種類名稱 `JobExperience` 改名：內容、存檔與 API 都沿用這個名稱，只改它乘的對象。
- 任務 258～260 的內容與獎勵：使用者決定之後重新檢視任務時再改。
- 轉生、戰力與經驗、怪物與地圖重調。

## Capabilities

### New Capabilities

- `level-up-popup`: 會升級的回應帶升級回報；升級彈窗的內容與出現時機

### Modified Capabilities

- `job-proficiency-levels`: 熟練度的來源改成升級；封頂規則不再提技能點
- `skill-learning`: 學習與升級只花金幣；不再選職業；總覽拿掉技能點
- `skill-effects`: 技能每一級不再帶技能點花費；學習不再扣技能點
- `elixir-buffs`: `JobExperience` 倍率改乘升級給的熟練度
- `item-use`: 心得書種類拿掉；使用回應不再帶技能點
- `adventure-catch-up`: 摘要的職業經驗改成熟練度
- `adventure-screen`: 離線結算拿掉等級行與熟練度列；戰報的熟練度改跟著升級；戰報加「升級」分頁；留存的離線結算後面接升級彈窗
- `job-change`: 轉職保留的項目不再提技能點
- `game-api-contract`: 獎勵事件、摘要與技能總覽的欄位
- `character-screen`: 技能頁拿掉技能點
- `bag-screen`: 道具詳情拿掉心得書的效果列；膠囊升級時不出提示、改跳升級彈窗
- `content-draft`: 怪物紀錄拿掉 `jobExperience`、技能每一級拿掉技能點
- `admin-console`: 怪物與技能表單拿掉對應輸入
- `job-mastery-rewards`: 精通技能的條件與拒絕情境不再提技能點

## Impact

- Affected specs: 上列 14 個 capability，加上新的 `level-up-popup`。
- Affected code:
  - Domain：backend/EndlessBattle.Domain/Items/ConsumableKind.cs、Progression/LevelUp.cs、RewardFormulas.cs、JobProficiency.cs、ProficiencyLevel.cs，Adventure/AdventureSimulator.cs、AdventureRun.cs，Mercenaries/MercenarySimulator.cs，Missions/MissionRewards.cs，Items/ConsumableUse.cs、Buffs.cs，Battle/BattleEvents.cs，Content/MonsterDefinition.cs，World/MonsterFormula.cs，Skills/SkillDefinition.cs，ErrorCodes.cs
  - Application：Adventure/AdventureService.cs、Skills/SkillService.cs、Inventory/InventoryService.cs、任務完成的服務、IJobProficiencyRepository、Admin/Content/MonsterRecord.cs、SkillRecord.cs
  - Infrastructure：熟練度 repository、Content/JsonGameContent.cs、MonsterCodec.cs、SkillCodec.cs，scaffold 產生檔（由腳本重產）
  - Api：Endpoints/BattleEventResponses.cs、Contracts.cs、技能 endpoint；backend/openapi 兩份文件與兩份 schema.ts（重新產生）
  - 資料庫：backend/db/ddl 新增一版 migration（刪 `skill_points` 欄位）
  - 內容：backend/content/monsters.json、skills.json、items.json，scripts/import-wog45.py，backend/EndlessBattle.Tests/TestContent
  - 遊戲前端：frontend/src/api（adventureData、skillData、characterData、inventoryData）、frontend/src/game（battleEvents、battleLog、offlineSummary、skillOverview、skills、bagText、inventory、character、characterScreen）、frontend/src/ui 新增升級彈窗（冒險、背包、任務三個畫面掛上）、frontend/src/ui/character/SkillsPage.tsx、frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - 後台：admin/src/content/monsters、admin/src/content/skills、admin/src/content/items（ItemVo.ts、itemLabels.ts）
  - 文件：README.md 的功能列表
  - 工具：tools/content-sheet（欄位由資料推出，預期只要更新測試資料）
  - 平衡報告：不顯示職業經驗，預期不受影響；基準是否變動由任務確認
