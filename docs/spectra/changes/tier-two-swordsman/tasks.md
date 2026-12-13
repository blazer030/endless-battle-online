## 1. 新零件（Domain、載入、說明文字；這一組結束時內容還沒用到它們）

- [x] 1.1 出手的一筆可以等前面全部命中（design「新零件一：出手的一筆可以等前面全部命中」；skill-strikes「A strike entry can wait for the earlier entries」）：`when: AllPreviousStrikesHit` 的讀取、載入檢查（第一筆不得帶、其他值拒絕）、發動時的略過規則、不影響 `AllStrikesHit`、說明文字 `全部命中後再造成 …`。測試照規格的表與四個情境。
- [x] 1.2 確認並固定「前一筆的命中後效果對同一次發動的後一筆生效」（design「十字斬：兩筆出手，第一筆帶命中後效果」；tier-two-swordsman-skills「十字斬」的「The first hit lowers the armor for the second」「The first hit misses」）：先寫這兩條測試；現有程式若已經如此就只留測試，否則補上並回報改了什麼。
- [x] 1.3 常駐的無視護甲與累加（design「新零件三：常駐的無視護甲，可以累加」；skill-effects「Ignoring armor as a standing effect」）：`ArmorIgnore` 的讀取、載入檢查、和出手調整 `IgnoreArmor` 相加（上限 100）、真實傷害不受影響、`stacking` 的層數（從 0 起、命中後加層、該下不吃新層、落空不加、每場重來）、說明文字兩句。
- [x] 1.4 減少冷卻與普通攻擊命中的觸發（design「新零件四：減少冷卻，以及「普通攻擊命中」的觸發」；skill-effects「Reducing cooldowns when a normal attack lands」）：`ReduceCooldown`、`trigger: NormalAttackHit`、只減指定角色的主動技能、不低於 0、技能出手與追加出手不算、兩面的普通攻擊算一次、每次生效記一筆 `triggered` 的技能事件、說明文字。
- [x] 1.5 持續回合的延長（design「新零件二：持續回合可以延長」；skill-effects「Lasting effects can be extended by attack skill hits」）：`extension` 的讀取、載入檢查、攻擊技能命中時加回合到上限、普通攻擊不算、「還在持續不能再發動」用延長後的回合、說明文字。
- [x] 1.6 [after: 1.1, 1.3, 1.4, 1.5] 怪物同樣成立（skill-effects「The swordsman parts work for both sides」）：怪物帶 `ArmorIgnore` 的測試，並確認其餘零件走的是同一段程式（各一條怪物側的測試）。並用一條測試核對 skill-effects「Effect text describes the swordsman parts」表裡的四句說明文字。

## 2. 內容

- [x] 2.1 [after: 1.6] 劍士的內容（design「技能編號」「舊的五招只從職業拿掉」「學習金額」「發動條件」；tier-two-swordsman-skills「job-10 is 劍士 and teaches three skills」「十字斬」「戰吼」「斬鐵」「劍意」；tier-one-job-skills 修改後的「Tier-one jobs teach the new skills」）：`jobs.json` 的 job-10 改名劍士；`skills.json` 新增 skill-711、712、713 並把 skill-605 改寫成劍意；`job-skills.json` 的 job-10 換成三招。寫內容測試核對規格三張表的每一級，以及舊五招仍在、仍被怪物與武器使用、學過的角色仍看得到。技能的 `description`（一句情境文字）照機制成品劍士頁的語氣寫，不寫操作說明。測試裡用到正式內容「狂戰士」名稱或 job-10 舊技能的地方跟著改，回報改了哪些。
- [x] 2.2 [after: 2.1] 任務獎勵與學技能拒絕順序的規格對齊（design「任務的技能獎勵不必是該職業教的技能」「載入檢查多加的限制」；missions「Completing a mission」的兩個新情境「A reward skill the required job does not teach」「A reward skill that does not exist」；skill-learning「Learning rejections and their order」例表第二列改用騎士學反擊）：放寬的載入規則與兩條載入測試已在 2.1 期間完成；這裡補一條完成 `mission-286` 後 `job-10` 角色學會 `skill-414` Lv 1、`skillGranted` 為 true 的測試，並確認 skill-learning 例表每一列都有對應的測試值；skill-effects「The swordsman parts are refused where they are not supported」例表每一列各有一條載入測試（表與程式不符時回報，不自行改規格）。
  - 變更註記（2026-12-13）：使用者決定把給技能的任務移出內容後，「完成 `mission-286` 學會 `skill-414`」那條測試改用測試內容裡不由該職業教的獎勵技能；missions 規格的情境也改成不指名正式任務。
- [x] 2.3 [after: 2.2] 把給技能的任務與受牽連的任務移出內容（design「任務的技能獎勵不必是該職業教的技能」的移除表；missions「The official missions grant no skill for now」；wog-content-import「Missions, monsters and recipes use the extended rules」的例外）：移除 `mission-258`、`260`、`286`～`289`、`318`、`319` 與任務怪 `monster-473`（含它的遭遇列與怪物技能列）；獎勵技能的機制保留；存檔裡指到已移除任務的紀錄會被任務板與擊殺計數略過，各有一條測試；正式內容沒有任務給技能、也沒有這八個任務的測試；匯入數量的測試把它們列為例外。規格裡拿被移除任務當例子的地方改用還在的任務：mission-objectives「A mission can require a skill level」、missions「Board details for the mission board screen」、missions-screen「Mission sheet」改用 `mission-323`／`skill-424`，item-use「No item gives proficiency or skill points」改用 `mission-259`，對應測試同步。

## 3. 後台

- [x] 3.1 [after: 1.6] 後台技能紀錄與表單（content-draft「Skill records carry the swordsman parts」；admin-console「The skill form edits the swordsman parts」）：紀錄帶新欄位、讀出再寫回不變、壞掉的零件由草稿檢查回報；表單可以編輯出手的 `when`、`ArmorIgnore`（含 `stacking`）、`ReduceCooldown`、觸發 `NormalAttackHit`、`extension`，預覽顯示產生的文字。重新產生 OpenAPI 與兩份 `schema.ts`。

## 4. 圖示

- [x] 4.1 [after: 2.1] 技能圖示（design「圖示」；tier-two-swordsman-skills「The four skills have icons」）：依賴 EBO-design 交付四張來源圖（skill-711、712、713、605）；拿到後用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入，`pnpm cli missing skills` 不再列出這四招。圖還沒到就先完成其他任務，這一項留著並在回報註明。

## 5. 驗收

- [x] 5.1 [after: 2.1, 3.1] 平衡報告重存基準，回報 job-10 在各地點四個數字的變化；其他職業的列若有變要找出原因。`./scripts/check.sh` exit 0。
- [x] 5.2 [after: 5.1] 實機：戰士熟練度 Lv 3 的測試角色轉成劍士，學三招並裝上，打一段冒險——十字斬與戰吼會發動、技能頁與職業頁的說明文字和規格的表一致、職業名稱顯示劍士、沒有讀取失敗或頁面錯誤；後台打開 skill-711 Lv 10 能看到第三筆的 `when`。回報 commit 清單、改了期望值的測試、沒做到的實機項目、範圍外發現的問題。
