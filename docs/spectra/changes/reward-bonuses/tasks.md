## 1. 獎勵加成的規則（Domain）

- [ ] 1.1 「Reward bonus kinds and sources」的型別與加總（設計「三種獎勵加成都用百分比，同種來源相加後乘一次」）：`RewardKind`（Experience、Money、DropRate）、`JobBonusTarget` 多同名三個目標、`RewardBonusEffect(Reward, Percent)`；規則類別算出一個角色三種的總百分比（現職補正的 Percent ＋ 裝在被動欄技能的效果，照裝備等級；低於 −100 當 −100）。一次一個失敗測試（新的 Domain 測試類別）：`total is zero without sources`、`job bonus counts`、`equipped skill counts at its level`、`sources of one kind add up`、`other kinds are not mixed`、`total below minus 100 is floored`，再實作。能力、戰鬥值、護甲、暴擊傷害的計算遇到三個新目標時結果不變：先寫 `reward targets leave stats and ratings unchanged`（`JobBonusRules` 的測試）。
- [ ] 1.2 [after: 1.1] 「Experience of a won fight adds every experience source」，連同 elixir-buffs「Elixir and lodging of the same kind multiply」與 monster-experience「Multipliers and discounts apply to the base experience」的修改（設計「經驗密藥與旅館經驗房併進同一個加總」）：經驗倍率＝1 +（密藥 − 1）+（旅館 − 1）+ 加成 ÷ 100，經驗＝round(固定經驗 × 倍率)，.5 遠離零。照規格例子表逐列寫失敗測試（含只有密藥、只有旅館時與現行 `Buffs.Multiplier(Experience)` 的結果相同，密藥 ×1.05＋旅館 ×1.10 得 1.15），再實作。熟練度與四種戰鬥倍率的 `Buffs.Multiplier` 行為不變（既有測試保持綠）。
- [ ] 1.3 [after: 1.1] 「Money of a won fight is scaled after the roll」（設計「金錢：擲出後再乘」）：照例子表寫失敗測試（100/8→108、13/4→14、10/5→11、0/25→0、加成 0 不動），再實作。
- [ ] 1.4 [after: 1.1] 「Drop rate bonus shrinks each drop's denominator」（設計「掉落：分母除以倍率」）：`DropRoller.Roll` 收掉落加成，分母用整數 ⌊稀有度 × 90 ÷ (100 + p)⌋。先寫失敗測試：例子表每一列的分母；分母不到 1 時一定掉且不擲骰；`zero bonus matches the current denominator for every official rarity`（讀正式內容 `monsters.json` 出現過的每個稀有度，比對 ⌊稀有度 × 90 ÷ 100⌋ 與現行浮點數 ⌊稀有度 × 0.9⌋）。傭兵的分母倍率參數行為不變。若有稀有度兩種算法不同，停下回報，不自行調整。

## 2. 內容載入與檢查

- [ ] 2.1 [after: 1.1] 「Jobs define bonuses」（設計「職業特性放在職業補正，不放熟練度等級獎勵」）：`bonuses` 接受三個獎勵目標且只能 `Percent`；出現在 `proficiencyLevelBonuses` 時拒絕。失敗測試放在 `JobBonus.FindProblem`／`FindLevelBonusProblem` 的測試與 `JsonGameContentTests`：`reward target with percent loads`、`reward target with flat fails`、`reward target in level bonuses fails`，訊息指出職業與第幾筆。
- [ ] 2.2 [after: 1.1] 「Reward bonus effect」的載入：`SkillPartsReader` 讀 `{ kind: "RewardBonus", reward, percent, rounds }`；主動技能、有條件的級別、不認得的 `reward`、`percent` 小於 1 或非整數都載入失敗，訊息指出技能與級別。照規格「accepted and rejected」表逐列寫失敗測試再實作。內容寫回（codec）往返後逐字相同：`reward bonus effect round-trips`。
- [ ] 2.3 [after: 2.2] 「Reward bonus effect」不進戰鬥：同一個亂數種子、有沒有裝 `RewardBonus` 技能，戰鬥事件相同。失敗測試 `battle ignores reward bonus effect`（`WogBattle` 或 `SkillCaster` 的測試），確認不產生技能事件、不佔發動判定的擲骰。
- [ ] 2.4 [after: 2.2] 「Reward bonus effect」的效果文字：`SkillSummary` 對三種產生 `經驗 +N%`、`金錢 +N%`、`掉落率 +N%`，常駐列照舊。失敗測試放 `SkillSummaryTests`。

## 3. 冒險結算套用加成

- [ ] 3.1 [after: 1.2, 1.3, 1.4, 2.3] 打贏的冒險戰鬥套用三種加成（`AdventureSimulator.Run` 與 `Encounter` 都要）：加成由現職與裝備中的技能算一次、整段結算共用。先確認奧義技能是不是跟裝備中的技能走同一份清單進模擬器，把結論寫在回報裡（設計：在同一份就一起算，不在就只算被動欄）。一次一個失敗測試（`AdventureSimulatorTests`）：`no bonus keeps rewards and rolls`（同種子、改動前後的經驗、金錢、掉落與後續擲骰一致）、`experience bonus raises a win`、`money bonus raises a win`、`drop rate bonus shrinks the denominator`、`timeout experience ignores the bonus`、`lost and escaped fights give nothing`。
- [ ] 3.2 [after: 3.1] 「Rewards outside won adventure fights are not changed」：傭兵場次不吃玩家的加成。失敗測試 `mercenary fights ignore reward bonuses`（`MercenarySimulatorTests` 或經 `AdventureService` 的測試，角色帶三種加成、傭兵打贏一場，數字與沒有加成時相同）。任務獎勵與經驗道具的既有測試保持綠，不需要改斷言；若有需要改的，回報原因。
- [ ] 3.3 [after: 3.1] Api 測試（Testcontainers，`AdventureEndpointsTests`）：測試內容裡帶 Experience 補正的職業、裝上 `RewardBonus` 被動的角色打贏一場，回應的經驗與金錢照規格；`TestContent/` 加需要的職業補正與技能。

## 4. 正式內容

- [ ] 4.1 [after: 2.1, 2.2] 「Official content gives each job line its reward」：`jobs.json` 九個職業加一筆補正（術士系 Experience、盜賊系 DropRate、樂手系 Money；一階 5、二階 8）；`skills.json` 新增 `skill-621` 博學、`skill-622` 尋寶、`skill-623` 招財（被動、常駐、五級、每級 4%，金幣 2,000／6,000／14,000／30,000／60,000，說明一句世界觀口吻、不寫操作說明），排在各自職業現有被動之後；`job-skills.json` 各掛到該系三個職業。先寫失敗測試（讀正式內容的測試）：`each job line has its reward bonus`、`warrior line has none`、`reward skills are learnable by their line only`、`reward skills come after the other passives of their jobs`；`OfficialContentSnapshotTests` 的快照更新。
- [ ] 4.2 [after: 4.1, 3.1] 重新產生平衡報告基準（`PUT /admin/reports/baseline` 的那條路，照既有做法）並比對新舊 `backend/balance-baseline/report.json`：回報哪些職業的哪些欄位變了。預期只有術士、魔導師、風水師的每小時經驗變多；勝率、每秒傷害、存活回合有任何變動都要回報並停下。

## 5. admin 與試算表

- [ ] 5.1 [after: 2.1, 2.2] admin 後端：`SkillRecord`、`JobRecord` 存檔時套用同一套內容檢查，違規回 400。失敗測試（`Api/Admin` 的測試）：`saving a reward effect on an active skill is refused`、`saving a flat reward target is refused`、`saving a valid reward effect is stored in the draft`。`dotnet build` 重新產生 `backend/openapi/EndlessBattle.Api_admin.json`。
- [ ] 5.2 [after: 5.1] 「Skill and job forms edit reward bonuses」：`cd admin && pnpm generate:api` 後，技能表單的效果種類多「獎勵加成」（獎勵三選一＋百分比），職業表單的補正目標多經驗、金錢、掉落率且種類固定百分比，等級獎勵的目標清單不出現這三個。先寫失敗的 Vitest（`skillEffectRows`、`SkillConverter`、`jobBonuses` 與表單測試）再實作。
- [ ] 5.3 [after: 4.1] `tools/content-sheet`：正式內容匯出再匯入後 `jobs.json`、`skills.json`、`job-skills.json` 逐字不變。在 `tables.test.ts` 或 `cli.test.ts` 加一條帶 `RewardBonus` 效果與獎勵補正的往返測試；工具本身需要改才改，並回報改了什麼。

## 6. 遊戲前端

- [ ] 6.1 [after: 2.1] 「Reward bonuses are named in job bonus text」：`cd frontend && pnpm generate:api` 後，`src/game/jobBonus.ts` 的目標清單與名稱表多三個（經驗、金錢、掉落率），職業詳情的補正列顯示「經驗 +5%」；背包能力面板、能力明細遇到這三個目標時數值不變、不報錯。先寫失敗的 Vitest：`reward targets parse from the api`（`characterData`、`inventoryData` 的解析）、`job detail shows a reward bonus row`、`bag stats ignore reward targets`，再實作。技能卡的效果文字來自後端，前端只確認顯示得出來（既有技能卡測試加一筆 `經驗 +12%` 的資料）。

## 7. 收尾

- [ ] 7.1 [after: 3.3, 4.2, 5.2, 5.3, 6.1] 規格七份的每個情境與例子都有測試或有記錄的排除理由，對照表列在回報裡。
- [ ] 7.2 [after: 7.1] `./scripts/check.sh` exit code 0（背景跑時不接 `; echo`，以 exit code 判斷）。
- [ ] 7.3 [after: 7.2] 實機確認（主 session）：本機術士裝上博學打幾場，冒險紀錄的經驗比怪物原值多出規格算的量；角色頁技能卡顯示「經驗 +N%」、職業詳情顯示「經驗 +5%」；admin 技能表單能新增獎勵加成並存檔。結果補在這份 tasks 最後。
