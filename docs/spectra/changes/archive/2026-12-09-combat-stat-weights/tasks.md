## 1. 內容與 Domain：職業的戰鬥能力權重

- [x] 1.1 職業內容可以帶 `combatWeights` 並通過檢查（需求「Jobs define combat weights」；設計「權重放在職業內容的 combatWeights，十項都要寫」）：先寫 `CombatWeightsTests.FindProblem_*`（規格的拒絕表每列一條 Theory 資料、完整的一組通過），在 Domain 新增權重型別與 `FindProblem`；再寫 `JsonGameContentTests.Jobs_CombatWeights_*`（缺鍵、多鍵、合法），`JobCodec`／`JsonGameContent` 載入時呼叫同一個檢查。這一步 `backend/content/jobs.json` 與 `TestContent/jobs.json` 12 個職業先全部填「預設值」（命中、迴避、物理暴擊、物理暴擊抵抗＝agility 1；其餘四項＝spirit 1；physicalArmor、magicArmor 先填設計表的值），角色數值還不使用它。驗證：新測試綠、全部測試綠。
- [x] 1.2 [after: 1.1] 結構性：`BattleRatings.FromStats` 改成收四項能力與一組權重（預設權重寫成 Domain 常數），所有呼叫點（`DerivedStats`、`StatBreakdown`、`CombatBridge`、`CombatantState`）傳預設權重，係數 10 先留著——行為不變。單獨以結構性變更 commit，前後全部測試都綠。
- [x] 1.3 [after: 1.2] 拿掉係數 10（需求「Battle ratings come from weighted stats」）：先寫 `BattleRatingsTests.DefaultWeights_GiveTheSameChancesAsBefore`（敏捷 15 對 6：暴擊率 26.4%、命中 100%）、`Monster_UsesDefaultWeights`（敏捷 6、精神 12 → 6 與 12）、零值兩條（規格「A stat of 0 stays 0」「Two zeros do not divide by zero」），移除 `CombatFormulas.RatingPerStat` 與 `RatingOf`，魔法抵抗的攻方值改成攻方智力、異常狀態抵抗的攻方值是攻方精神本身（設計「魔法抵抗的攻方值改看智力，異常狀態抵抗維持精神」；combat-formulas「Spirit gives magic resistance」新增的情境「The attacker's spirit does not matter」先寫成失敗測試）；怪物例子的期望改成 6 與 12（combat-formulas「Monsters use the same formulas with their content values」的水妖例子）；同一個 commit 把 `jobs.json` 與 `TestContent` 的熟練度獎勵裡戰鬥值固定值 100 改成 10，更新受刻度影響的既有測試數字（只改期望值的刻度，不改測試意圖）。驗證：全部測試綠。
- [x] 1.4 [after: 1.3] 角色的戰鬥值照現職權重算（需求「Battle ratings come from weighted stats」的例子表；設計「戰鬥值＝調整後能力乘權重的和，四捨五入一次，再加裝備與補正」；job-bonuses「Job bonuses adjust stats, ratings and armor」的例子改成命中 20、迴避 22）：先寫 `DerivedStatsTests.Ratings_UseTheJobsCombatWeights`（力量 79、敏捷 13、精神 13，命中權重 力量 0.3＋敏捷 0.7 → 命中 33；加裝備物理暴擊 40 → 53），`DerivedStats.From` 改用 `job.CombatWeights`；`StatBreakdown` 跟著用同一個計算（`Breakdown_ValuesMatchDerivedStats` 的 Theory 加一組非預設權重）。
- [x] 1.5 [after: 1.4] 技能改戰鬥值、不改能力（需求「Skills change battle ratings, not base stats」；設計「技能不能改能力值，只能改戰鬥值」）：先寫 `SkillCasterTests.RatingChange_*`（迴避 200 ＋10% → 220 且命中不變；規格的疊加表四列；先攻不受影響）與 `JsonGameContentTests.Skills_StatChangeOnBaseStat_IsRejected`，`SkillStat` 新增八個 `…Rating`、移除 `Agility` 與 `Spirit`，戰鬥值在進戰鬥時算好（`CombatantState` 不再用當下能力重算），技能說明文字補戰鬥值的寫法（`skillText` 相關測試）。同一項把 `skills.json` 的 11 個技能照設計「現有 11 個改能力的技能換成戰鬥值」的表改掉（含說明文字），`OfficialSkillTests` 加一條「正式技能沒有改能力的 StatChange」。；戰鬥值扣到負時取 0、暴擊傷害最低 100（設計「戰鬥能力最低是 0，不會變負的」，情境「A rating reduced to 0 leaves only the base chance」「Critical damage does not go below 100」）
- [x] 1.6 [after: 1.4] 基本護甲（需求「Base armor comes from weighted stats」）：先寫 `DerivedStatsTests.Armor_AddsBaseArmorFromStats`（規格例子表四列）與 `Armor_WithoutEquipment`（力量 79、精神 13 → 16 與 1），`DerivedStats` 與 `StatBreakdown` 的護甲改成基本護甲＋裝備再套補正；再寫一條戰鬥測試確認怪物護甲仍是內容值、沒有基本護甲。更新既有測試裡「沒裝備護甲為 0」的期望，並補 character-stats「Battle values come from stats, equipment and the stored maximums」的 derived values 例子（物理護甲 33、魔法護甲 8、戰鬥值 20 與 15）。
- [x] 1.7 [after: 1.6] 填入正式權重並移除折進去的補正（設計「暫定的權重表」與「戰鬥值的百分比職業補正折進權重，補正只留基本能力與護甲」）：先寫 `OfficialJobStatsTests.CombatWeights_MatchTheDesignTable`（12 個職業跟預設不同的格子與護甲權重）與 `NoJobBonusTargetsARating`、`RatingLevelBonusesAreTen`（需求「Jobs define combat weights」最後一句），再改 `backend/content/jobs.json`。驗證：內容載入測試綠、全部測試綠。

- [x] 1.8 [after: 1.7] 各職業的暴擊傷害（需求「Jobs define their critical damage」；設計「暴擊傷害是每個職業自己的數值，可以被補正與獎勵加減」）：先寫 `CriticalDamageTests`（職業 170 的暴擊把 200 變 340；規格的補正表四列；怪物與寵物維持 150／130）與內容檢查測試（缺欄位、超出 100～300、`Percent` 補正被拒），`JobDefinition` 加 `CriticalDamage`、`JobBonusTarget` 加兩個目標（只收 `Flat`；job-bonuses「Jobs define bonuses」）、`DerivedStats` 與 `CombatFormulas.RollPart` 改用角色的值；`jobs.json` 與 `TestContent` 填設計的暫定值；角色 API 的 `stats` 多兩個欄位（`CharacterEndpointsTests` 一條）。

## 2. API

- [x] 2.1 [after: 1.7] `GET /api/inventory` 回現職的 `combatWeights` 且不再有 `ratingPerStat`，`GET /api/jobs` 不回權重與暴擊傷害（需求「The inventory reports the current job's combat weights」與 combat-formulas「Battle values and item bonuses use the new names in the APIs」）：先寫 `JobEndpointsTests.Jobs_DoNotCarryCombatWeights`、`InventoryEndpointsTests.Inventory_CarriesCombatWeights_NotRatingPerStat`（Testcontainers）與「A new character's stats」例子的 API 測試，再改 `Contracts.cs` 與服務層；`dotnet build` 重新產生 OpenAPI，`pnpm generate:api` 重新產生 `frontend/src/api/schema.ts`（這一步前端先讓型別過、畫面邏輯在第 3 組改）。
- [x] 2.2 [after: 1.7] 能力明細 API 的戰鬥值與護甲改成 `terms`、移除 `fromStat`（需求「Stat breakdown reports how every value is built」）：先寫 `StatBreakdownTests.Rating_ListsItsTerms`（力量 430 × 0.3＝129、敏捷 171 × 0.7＝119.7、base 249）與 `Armor_ListsItsTermsAndEquipment`（base 86、equipment 785、subtotal 871、value 958），再寫 API 測試 `CharacterEndpointsTests.StatBreakdown_RatingsCarryTerms`；重新產生 OpenAPI 與 `schema.ts`。

## 3. 遊戲前端

- [x] 3.1 [after: 2.1, 1.8] 背包能力面板照 `combatWeights` 算（規格 bag-screen「Stats panel and previews」四個例子；設計「API 直接回權重，背包預覽照權重算」）：先改寫 `bagStats.test.ts` 對應的四條（換劍後命中 13→14、護甲預覽 4→29、戒指預覽 12 與 35、護甲＋HP），`inventoryData` 轉換層把 `combatWeights` 轉成 VO，`bagStats.statsFrom` 改用權重並加上基本護甲；移除 `ratingPerStat`。驗證：`BagStats_ProficiencyLevelBonus*` 等既有測試仍綠（必要時只調整刻度）。
- [x] 3.2 [after: 2.2] 能力明細頁的戰鬥值與護甲列逐項列出能力 × 權重（規格 character-screen「Stat detail page」的例子表）：先改寫 `statDetail.test.ts` 的「which lines a row shows」各列（`精神 168 × 1　168`、命中兩行加合計 249、物理護甲 `力量 430 × 0.2　86`…`871 × 112%　976`、負魔法護甲），`statBreakdown` 轉換層讀 `terms`，`statDetail.ts` 用跟傷害列相同的 term 行；寫死的 ×10 移除。樣式沿用現有 term 行，不寫樣式測試。
- [x] 3.3 [after: 3.2] 能力頁拿掉「明細」入口，只在網址帶 `debug` 參數時出現（規格 character-screen「Abilities page」與設計「遊戲內不顯示權重與算法，明細頁只留作除錯」）：先寫 `CharacterScreen` 測試兩條（沒有參數時兩個標題都沒有「明細」鈕；`?debug` 時有、按下後照舊開啟明細頁），再改；明細頁本身與它的測試留著。職業詳情不加任何權重或暴擊傷害的顯示。

## 4. 後台與工具

- [x] 4.1 [after: 1.7] 職業草稿讀寫 `combatWeights`（規格 content-draft「Job records carry combat weights」）：先寫 admin API 測試 `AdminJobEndpointsTests.Save_ValidCombatWeights_WritesOnlyNonZero` 與 `Save_InvalidCombatWeights_IsRejected`、`Save_CriticalDamageOutOfRange_IsRejected`（錯誤沿用後台現有的 `{field, message}`：`field` 指到出錯的欄位，例如 `combatWeights.physicalArmor.spirit`、`criticalDamage.physical`，不加代碼），再改草稿服務；重新產生 admin 的 OpenAPI 與 `admin/src/api/schema.ts`。
- [x] 4.2 [after: 4.1] 職業表單編輯權重（規格 admin-console「The job form edits combat weights」）：先寫 `JobListPage.test.tsx` 的兩條（改命中權重後送出的 payload、新職業沒填物理護甲被拒並顯示錯誤），再做表單區塊（十列 × 四個數字輸入，護甲不能用的欄位停用；兩個暴擊傷害輸入；補正與獎勵的目標多兩個暴擊傷害、選了就固定為固定值）；`JobConverter`、`saveError` 照現有做法顯示後端回的 `field` 與 `message`，不用補代碼文字。
- [x] 4.3 [after: 1.7] `tools/content-sheet` 匯出與匯入 `combatWeights` 與 `criticalDamage`：先寫 `tables.test.ts` 的往返測試（匯出後匯入，`jobs.json` 逐字相同），再補欄位定義。驗證：`cd tools/content-sheet && pnpm check`。
- [x] 4.4 [after: 1.7] 職業能力對照 API（規格 balance-report「Job abilities comparison」）：先寫 Application 測試 `JobAbilitiesServiceTests.SameStats_UnderTwoJobs`（規格例子：A 480／75／300／60、B 510／65／330／40；回應帶暴擊傷害與 `breakdown`，A 的命中帳目是力量 300 × 0.3 與敏捷 300 × 0.7）與 admin API 測試 `AdminBalanceEndpointsTests.JobAbilities_*`（正常、缺參數、超出範圍），計算放 Application 並呼叫 `DerivedStats`，endpoint 放 `Endpoints/Admin/`。
- [x] 4.5 [after: 4.4] 平衡報告頁的「職業能力對照」區塊：先寫頁面測試（四個輸入預設 100、改力量後以新參數重新請求、表格每個職業一列、展開一列看到該職業的帳目行），再做區塊；現有報告區塊不動。
- [x] 4.6 [after: 1.7] 平衡報告的參考角色有基本護甲與加權的戰鬥值（規格 balance-report「Reference characters apply job bonuses」新例子：命中 22、物理護甲 7）：先寫 `BalanceReportServiceTests.ReferenceCharacter_HasBaseArmorAndWeightedHit`，確認報告走 `DerivedStats`；重錄基準（`PUT /admin/reports/baseline`），回報裡列出各職業勝率或效率變動最大的幾項。

## 5. 收尾

- [x] 5.1 [after: 3.1, 3.2, 4.2, 4.5] 實機確認（遊戲 624 與 780 高、後台）：角色頁、背包能力面板、除錯用明細頁（`?debug`）三處數字一致；不帶 `debug` 時能力頁沒有「明細」鈕；沒穿裝備的角色有護甲；戰士的命中明細列出力量與敏捷兩行；改過的技能（至少急影、壓制、獸騎各一個）在技能頁的說明文字與戰鬥紀錄正確；後台職業表單改權重後存檔再開仍在；職業能力對照改輸入會更新。逐格看畫面並截圖放共享筆記資料夾，列出沒看到的狀態。
- [x] 5.2 [after: 5.1] `./scripts/check.sh` exit code 0；回報：改了刻度的既有測試清單、基準主要變化、11 個技能改後的說明文字、任何與設計文件不同的地方。

## 6. 審查後的修正

- [x] 6.1 加權和先修掉浮點誤差再進位（需求「Battle ratings come from weighted stats」「Base armor comes from weighted stats」；設計「戰鬥值＝調整後能力乘權重的和，四捨五入一次，再加裝備與補正」）：缺陷修正寫兩條——API 層 `InventoryEndpointsTests` 或 `CharacterEndpointsTests` 一條（戰士調整後力量 41、敏捷 46 的命中是 45）與 `BattleRatingsTests` 的最小重現（12.3＋32.2 → 45；獸師精神 50 的異常狀態抵抗 58；術士力量 10、敏捷 240 的物理護甲 8），兩條一起轉綠；`BattleRatings` 與 `DerivedStats.BaseArmorOf` 共用同一個函式。前端 `bagStats.test.ts` 加同一組（45）。另補規格例子表第三列（力量 15、敏捷 15、權重 0.3／0.7 → 15，不是每項各自進位的 16），後端與前端各一條。
- [x] 6.2 [after: 6.1] 補釘住行為的測試（需求「Spirit resists stun, silence and damage over time」「Skill effects apply to the new battle values」「Each part of a strike is rolled between its minimum and maximum」「Skills change battle ratings, not base stats」）：異常狀態抵抗在攻方精神與它的異常狀態抵抗值不同時仍比精神；怪物內容直接填的戰鬥值也被技能改；寵物暴擊傷害維持 150%（物理、魔法都是）；`Battle_PetCriticalIgnoresRatingChanges` 改用 `PhysicalCriticalRating`／對手 `PhysicalCriticalResistanceRating` 並把傷害斷言加回來；兩條先攻測試加上「技能確實生效」的正向斷言。這些預期一開始就通過（守護測試），若有失敗先回報。
- [x] 6.3 [after: 6.1] 職業能力對照讀草稿（需求「Job abilities comparison」；設計「平衡報告加職業能力對照」）：先寫 `AdminBalanceEndpointsTests` 兩條（有草稿時用草稿的權重、參數不是整數時回 `{field, message}`），再改；取草稿的方式比照現有平衡報告，計算仍在 Application／Domain。順手修：`JobCodec.ToCriticalDamageRecord` 遇到 `150.0` 不丟例外（與內容載入一致，先寫測試）。
- [x] 6.4 [after: 6.2, 6.3] `./scripts/check.sh` exit code 0，並在後台實機確認「改職業草稿的權重 → 職業能力對照的數字跟著變」，截圖。

## 7. 固定值技能改回原值

- [x] 7.1 三個固定值被動的內容改回原值（需求「Skills change battle ratings, not base stats」；設計「現有 11 個改能力的技能換成戰鬥值」）：獸騎各級為自己 `HitRating`、`EvasionRating` +150～+2,430；正義火雷各級為對手 `HitRating` 與 `PhysicalCriticalRating` −200～−4,900（兩個效果、同一個數字）；黑渦各級為對手 `MagicResistanceRating` −200～−4,900；各級數字等於 705f25f 那一版對應等級的 `amount`。先改 `OfficialSkillValueNamesTests`（或同類的正式內容測試）釘住三個技能 Lv 1 與最高級的效果，再改 `backend/content/skills.json`；正義火雷的說明文字若有寫效果要跟著改。壓制不動。
- [x] 7.2 [after: 7.1] 重錄平衡基準並回報騎士的變化：同一份腳本比較 705f25f、31327cd 與這次，列出騎士在各份報告的平均勝率，以及 Max／balanced 在中央平原、黑暗沼澤、古代遺跡、廢棄洞窟的存活回合與每小時經驗；獸師、風水師有明顯變化也列出。`./scripts/check.sh` exit code 0。

