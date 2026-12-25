## Why

使用者 2026-12-25 要調整一階與二階共十四個職業的補正與熟練度獎勵，讓各職業的定位更明顯、熟練度練滿的回饋更大。其中四項現有規則做不到：熟練度獎勵寫小數百分比（劍士 +1.5%）、同一級給兩筆獎勵（元素劍士 Lv 5 力量與智力各 +2%）、熟練度加暴擊傷害（魔導師，程式已能算、規格與後台沒開放）、熟練度加持續傷害（咒術師，目前只有技能能加）。

## What Changes

- **等級獎勵的格式**：`proficiencyLevelBonuses` 從「剛好五筆、第 n 筆是 Lv n」改成每筆帶 `level`（1～5）的清單，五個等級各至少一筆、同一級可以多筆。內容檔、後台職業紀錄與表單、遊戲 API 的筆數、角色頁的熟練度獎勵格都跟著改。**BREAKING**（內容檔與後台職業紀錄的格式）。
- **百分比可以寫到一位小數**：職業補正與等級獎勵的 `Percent` 值可以是一位小數（1.5、2.5），`Flat` 仍是整數；合計後套一次、四捨五入（.5 遠離零）不變。API 與前端的值改成可帶小數的數字。
- **新的補正目標 `DamageOverTime`**：只能用 `Percent`，加在角色自己的技能造成的持續傷害上，與技能的 `DamageOverTimeBoost` 百分比相加。
- **暴擊傷害可以當等級獎勵**：規格與後台原本寫等級獎勵只有 14 個目標，改成與職業補正相同（含兩種暴擊傷害與持續傷害，共 17 個）。
- **十四個職業的數值**：補正與熟練度獎勵改成使用者給的數值（design.md 有完整的表）；咒術師的魔法暴擊改看智力 0.6＋敏捷 0.55。
- **樂手的祝福之曲（skill-707）**：每回合回復量從精神×30%～65% 改成精神×150%～250%。
- **規格不再列職業數值表**：咒術師與元素劍士兩份規格裡的職業數值表拿掉，只留名稱、階級、轉職條件與行為；`job-mastery-rewards` 的正式內容情境不再寫戰士每級力量 +10。
- 不推翻裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）的條目；職業補正與熟練度獎勵是 Spectra 之後才有的規則，這次調整的是已封存變更 job-bonuses、job-mastery-rewards 的內容與格式。

## Non-Goals (optional)

- 三階以上的職業、職業成長值、傷害設定、熟練度費用、奧義技能都不動。
- 不新增「持續傷害」的能力明細或角色頁數值欄，只在熟練度獎勵與背包的已達成獎勵清單出現。
- 其他二階職業規格（刺客、吟遊詩人、格鬥家、騎士等）裡「補正維持原樣」的句子是當時那次變更的敘述，沒有寫出數值，這次不改；舊規格全面清掉內容表另開變更。
- 平衡（這些數值夠不夠、會不會太強）不在這次判斷，照使用者給的數值寫；平衡報告基準重算後把差異回報主 session。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `job-bonuses`: 補正的值可以是一位小數的百分比；新增目標 `DamageOverTime` 與它的效果
- `job-mastery-rewards`: 等級獎勵改成帶 `level` 的清單、同一級可多筆、目標與補正相同；已達成獎勵與 API 跟著改
- `content-draft`: 後台職業紀錄的等級獎勵改成新格式與新檢查
- `admin-console`: 職業表單的等級獎勵改成可增減的清單，百分比可輸入一位小數
- `character-screen`: 職業詳細的熟練度獎勵格可以顯示一級多筆、小數百分比、持續傷害與暴擊傷害
- `tier-one-job-skills`: 祝福之曲各級的回復量
- `tier-two-hexer-skills`: 咒術師職業條文不再列數值表
- `tier-two-elemental-swordsman`: 元素劍士職業條文不再列數值表

## Impact

- Domain：backend/EndlessBattle.Domain/Content/JobBonus.cs、JobDefinition.cs，Jobs/ReachedLevelBonuses.cs，Characters/JobBonusRules.cs、DerivedStats.cs、CombatBridge.cs，Battle/CombatantState.cs、WogBattle.cs（持續傷害）
- Application：backend/EndlessBattle.Application/Jobs/JobService.cs、Admin/Content/JobRecord.cs、JobBonusCheck.cs、Balance/JobAbilitiesService.cs
- Infrastructure：backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs、JobCodec.cs
- Api：backend/EndlessBattle.Api/Endpoints/Contracts.cs；OpenAPI 文件（backend/openapi）與兩份 schema.ts 重新產生
- Tests：backend/EndlessBattle.Tests（補正、等級獎勵、持續傷害、內容結構檢查、TestContent 的職業）
- content：backend/content/jobs.json、skills.json；backend/balance-baseline/report.json 重算
- frontend：frontend/src/game/jobBonus.ts、jobPages.ts、inventory.ts，frontend/src/api/skillData.ts、inventoryData.ts，角色頁職業詳細
- admin：admin/src/content/jobs（JobVo、JobConverter、JobFormModal）
- tools/content-sheet：職業表的等級獎勵欄位跟著新格式（匯出再匯入要一致）
