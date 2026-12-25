## Why

怪物在內容檔只記 Lv 1 的整數，遇到時每級乘 1.05。等級高的怪換回 Lv 1 之後數字很小（Lv 83 的一般怪傷害約 3.5、護甲約 2.1），整數差一格就是三成以上，「傷害高」和「一般」分不出來。使用者 2026-12-25 決定：Lv 1 數值可以寫小數，「頂多就一位」。第四大區（Lv 61～85）的怪物要用到，所以排在它前面。

## What Changes

- 怪物紀錄裡會隨等級放大的欄位，可以寫到小數一位：`healthPoints`、`manaPoints`、`physicalDamage`、`magicDamage`、`physicalArmor`、`magicArmor`、`strength`、`intelligence`、`agility`、`spirit`、`experience`、`money`，以及直接給的八個戰鬥值（`hit`、`evasion`、`physicalCritical`、`magicCritical`、`physicalCriticalResistance`、`magicCriticalResistance`、`magicResistance`、`statusResistance`）。
- 超過一位小數（例如 3.25）時載入失敗，訊息指出怪物與欄位；後台存草稿時同樣擋下。
- 遇到時的數值＝內容的值 × 1.05^(等級−1)，四捨五入成整數；Lv 1 也四捨五入（3.5 在 Lv 1 是 4）。打鬥、獎勵、寵物用到的永遠是整數，小數只存在內容檔與放大的那一步。
- 現有內容全部是整數，放大結果與現在完全相同；這次不改任何怪物的數值。
- 後台怪物表單這些欄位可以輸入一位小數；`tools/content-sheet` 匯出、匯入保留小數。
- 不會放大的欄位（`element`、`encounterRate`、`stability`、`armorPenetration`）維持整數。

## Non-Goals (optional)

- 不調整任何怪物的數值，也不改每級 1.05 倍的規則；各地點基準怎麼排（後面的區域同等級不能比前面弱）是另一個變更。
- 兩位以上的小數不做（使用者：「頂多就一位就好」）。
- 道具、職業、技能的數值不開放小數。
- 遊戲 API 與遊戲前端不變：它們只看得到遇到時的整數。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `monster-levels`: 怪物的 Lv 1 數值可以寫到小數一位，遇到時（含 Lv 1）四捨五入成整數；超過一位小數時載入失敗。
- `content-draft`: 後台的怪物紀錄與試算表接受並保留一位小數，超過一位時存草稿被擋下。
- `admin-console`: 怪物表單的經驗欄可以輸入一位小數。

## Impact

- Domain：`backend/EndlessBattle.Domain/Content/MonsterDefinition.cs`、`backend/EndlessBattle.Domain/World/MonsterLevel.cs`，以及直接讀怪物 Lv 1 數值的地方（`backend/EndlessBattle.Domain/Pets/`、`backend/EndlessBattle.Domain/Progression/RewardFormulas.cs`、`backend/EndlessBattle.Domain/World/MonsterFormula.cs`）。
- Infrastructure：`backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs`、`backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs`。
- Application：`backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs` 與同資料夾的怪物檢查、`backend/EndlessBattle.Application/Balance/BalanceReportService.cs`。
- Api：admin 的 OpenAPI 文件（`backend/openapi/EndlessBattle.Api_admin.json`）欄位型別從整數變成數字，`admin/src/api/schema.ts` 重新產生。
- admin：`admin/src/content/monsters/`（表單輸入與檢查）。
- tools：`tools/content-sheet/src/`（怪物表的數字欄）。
- Tests：`backend/EndlessBattle.Tests`、admin 與 content-sheet 的測試。
- content：`backend/content/monsters.json` 不改。
