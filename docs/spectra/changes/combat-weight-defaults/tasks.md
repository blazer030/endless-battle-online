## 1. 預設權重

- [x] 1.1 「預設權重改兩項，怪物跟著改」（Requirement: Battle ratings come from weighted stats）：先寫失敗測試——沒有職業、力量 9、智力 4、敏捷 6、精神 12 的戰鬥者，命中、迴避、物理暴擊是 6，物理暴擊抵抗是 9，魔法暴擊是 4，魔法暴擊抵抗、魔法抵抗、異常狀態抵抗是 12（Scenario: A monster uses the default weights）；再改 `CombatWeights.Default` 讓它通過。水妖的例子（Requirement: Monsters use the same formulas with their content values）照新的 GIVEN／THEN 調整後通過。四項能力都是 0 的兩條情境（A stat of 0 stays 0、Two zeros do not divide by zero）與「Default weights give the same chances as before」的測試照新的 GIVEN 調整後通過。驗證：`cd backend && dotnet test` 全綠。
- [x] 1.2 能力規格的條文（Requirement: Four base stats）：沒有職業、精神 20 的戰鬥者魔法暴擊抵抗是 20（Scenario: Magic critical resistance reads spirit）有測試涵蓋；原本驗「魔法暴擊看精神」的測試改成驗新規則或移除，並在回報裡列出改了哪幾條。驗證：`dotnet test` 全綠。 [after: 1.1]

## 2. 職業內容

- [x] 2.1 「12 個職業全部改成新預設」：先寫失敗測試——正式內容的每個職業 `physicalCriticalResistance` 都只有力量 1、`magicCritical` 都只有智力 1，術士與魔導師的 `magicArmor` 仍含智力；再改 `backend/content/jobs.json`。驗證：該測試與內容載入測試通過。 [after: 1.1]
- [x] 2.2 「刺客的調整」：先寫失敗測試——正式內容的 job-14 職業補正只有敏捷 +15%（沒有物理護甲的補正），`criticalDamage.physical` 仍是 175；再改內容。驗證：測試通過；用刺客角色的能力明細確認物理護甲沒有 −10% 的項目。 [after: 2.1]
- [x] 2.3 後台（Requirement: The job form edits combat weights；Scenario: A new job starts with the default weights）：新增職業時帶入的預設權重是新預設（物理暴擊抵抗力量 1、魔法暴擊智力 1），先寫失敗測試再改；怪物表單或報告裡若有說明「沒填時看敏捷／精神」的文字，改成符合新預設。先查 `admin/src/content/jobs/jobCombatWeights.ts` 與怪物表單現況，沒有寫死舊預設就在回報註明不用改。驗證：`cd admin && pnpm check` exit code 0。 [after: 2.1]

## 3. 平衡報告與收尾

- [x] 3.1 重存平衡基準 `backend/balance-baseline/report.json`，並把重存前後各職業的勝率與每秒傷害差異存成筆記回報（哪些職業變動超過 2 個百分點或 10%，列出來）。驗證：`BalanceTests` 與基準比對的測試通過。 [after: 2.2]
- [x] 3.2 實機確認：用任一職業的角色打開角色頁能力明細與背包換裝預覽，物理暴擊抵抗的來源顯示力量、魔法暴擊的來源顯示智力，沒有讀取失敗。驗證：回報截圖。 [after: 2.2]
- [x] 3.3 `./scripts/check.sh` exit code 0。 [after: 2.3, 3.1, 3.2]
