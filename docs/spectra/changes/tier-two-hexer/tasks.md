## 1. 新零件（Domain、載入、說明文字；這一組結束時內容還沒用到它們）

- [ ] 1.1 疊層的持續傷害（design「新零件一：持續傷害的疊層（`layers`）」；skill-effects「Damage over time can build up in layers」；combat-formulas「Spirit resists stun, silence and damage over time」）：先寫失敗測試「`onHit` 的持續傷害每層 20、`rounds` 4、`layers` 每次 2 層最多 5 層，第 1、3、5 回合命中、對手抵抗率 0，第 2～9 回合開頭的持續技能事件傷害是 40、40、80、80、100、100、100、100，第 10 回合沒有」，再做 `DamageOverTime` 的 `layers` 讀取、施加時擲一次抵抗（過了加層並重新計算回合、沒過都不變）、每一跳的量＝一層 × 層數先乘再四捨五入、不佔技能的「持續中」（冷卻 1 的招第 1、3 回合都放得出來）、技能事件帶 `layers`。完成時規格的四個情境與 combat-formulas 表上「A layered application passes at」那一欄都有通過的測試；沒有 `layers` 的持續傷害的既有測試不改、照樣通過；沒帶新零件的戰鬥耗用的亂數不變。
- [ ] 1.2 強化持續傷害（design「新零件二：強化持續傷害（`DamageOverTimeBoost`）」；skill-effects「Strengthening damage over time」）：先寫失敗測試「常駐 `DamageOverTimeBoost` `percent` 15，原本 100 的一跳變 115」，再做效果的讀取與結算：好幾招的百分比相加、`critical` 時每一跳照持有者魔法那一面的暴擊率與暴擊傷害擲一次、各項先乘完才乘抵抗率並四捨五入一次、技能事件帶 `critical`（`BattleEvents.cs` 的 `SkillEvent` 加欄位）、暴擊的一跳不觸發斬殺、沒有疊層的持續傷害也吃、被沉默照樣有效。完成時規格三個情境與例表六列各有通過的測試。
- [ ] 1.3 技能發動機率的增減（design「新零件三：技能發動機率的增減（`SkillActivationChance`）」；skill-effects「Changing the activation chance of skills」）：先寫失敗測試「對手帶 `Chance` 100 的技能、身上有 `SkillActivationChance` −50%，擲出 50 發動、擲出 51 不發動」，再做 `SkillStat` 的新項目、`BattleModifiers` 的對應欄位與擲 `Chance` 條件時套用（同一招相加、不同招相乘、夾在 0～100、照樣擲骰、同一回合稍後擲的技能也算）。完成時規格兩個情境與例表六列各有通過的測試；常駐技能、效果自己的 `chance`、暈眩與沉默的機率不變。
- [ ] 1.4 [after: 1.1, 1.2, 1.3] 載入限制（skill-effects「The hexer parts are refused where they are not supported」）：照例表每一列各一條測試（拒絕的 16 列、放行的 6 列），錯誤是 `GameContentException`、訊息點名技能與等級；後台存草稿共用同一套檢查（`SkillPartRules.LevelPartsProblem`）。
- [ ] 1.5 [after: 1.4] 怪物與寵物同樣成立、說明文字（skill-effects「The hexer parts work for both sides」「Effect text describes the hexer parts」；design「說明文字」）：規格四個情境各一條戰鬥測試（怪物的層分主角與寵物各算、寵物倒下兩邊的層都消失而主角的層照跳、怪物的強化、怪物降主角的發動機率而寵物不受影響）；`SkillSummary` 產生例表的七句文字，各一條測試。例句和 `SkillSummary` 現有用字不合時停下回報，由主對話改規格。

## 2. 職業與技能內容

- [ ] 2.1 [after: 1.5] 確認虛弱印記與厄運用得到的現有零件（design「虛弱印記：現有的對手能力增減，Lv 10 加發動機率」「厄運：現有的對手戰鬥值增減，Lv 5 加強化持續傷害」）：先各寫一條測試——輔助技能對手 `PhysicalDamage`、`MagicDamage` −10% 與 `HitRating` −30% 持續 3 回合，第 1～3 回合有效、第 4 回合恢復；常駐、對手 `StatusResistanceRating` −30% 時，異常狀態抵抗值 1000 的對手面對精神 1000 的施放者，暈眩、沉默、持續傷害的一跳與疊層的施加都照抵抗值 700 算。現有程式已經如此就只留測試；不是的話回報，在這個變更裡補上並說明改了什麼。
- [ ] 2.2 [after: 2.1] 咒術師的職業紀錄（design「職業編號、技能編號與同名的施毒」「職業紀錄：兩個前置職業、parentId 用術士」「職業數值（暫定，Claude 擬的）」「硬規則」；tier-two-hexer-skills「job-19 is 咒術師 and requires 術士 and 盜賊」）：動工前先確認 job-19、skill-614、skill-801～803 沒有被占用。先寫失敗的內容測試「正式內容有 job-19，欄位等於規格的表」，再在 `jobs.json` 新增 job-19（這時 `masterySkillId` 指到的 skill-614 還不存在的話，和 2.3 的奧義一起放進同一個 commit，維持每個 commit 都載得起來）；API 測試（Testcontainers）照規格「Both jobs are needed」的四列與「The job list shows both conditions」。`frontend/src/game/jobTexts.ts` 加 job-19 的英文名與一句描述並補前端測試。確認存檔不需要 migration（`job_id` 是字串），需要的話停下回報。
- [ ] 2.3 [after: 2.2] 咒術師的技能內容（design「施毒：一筆出手，命中後疊毒」「蝕骨：強化持續傷害的暴擊」「學習金額與發動條件」；tier-two-hexer-skills「job-19 teaches three skills」「施毒 (skill-801)」「虛弱印記」「厄運」「蝕骨」）：`skills.json` 新增 skill-801、802、803、614，`job-skills.json` 新增 job-19 的三筆。內容測試核對規格三張表的每一級與蝕骨，以及 skill-434 內容不變、沒有職業教、怪物照樣使用、學過的角色仍看得到；規格裡施毒兩個戰鬥情境、虛弱印記兩個、厄運兩個、蝕骨兩個、同名兩招並存一個，各有測試。技能的 `description` 照機制成品咒術師頁的語氣寫一句情境文字，不寫操作說明。
- [ ] 2.4 [after: 2.3] 寫死職業數量的測試（design「平衡報告與寫死職業數量的測試」）：`OfficialJobStatsTests` 的兩處 `Assert.Equal(12, …)` 改成 13、`TierOneJobSkillsTests.Only_these_jobs_teach_skills` 的清單加 job-19，以及其他因為多一個職業或四招技能而失敗的既有測試（例如依技能編號排除新技能的清單）；回報改了哪些測試的期望值與原因。完成時 `cd backend && dotnet test` 全綠。

## 3. 戰報與後台

- [ ] 3.1 [after: 1.2] 層數與持續傷害暴擊的戰報（design「戰鬥事件與戰報」；adventure-screen「Battle log lines for layered and critical damage over time」）：技能事件的回應加 `critical` 與 `layers`，重新產生 OpenAPI 與前端 `schema.ts`；前端轉換層帶出兩個欄位；戰報照表寫出五句，暴擊的一跳把怪物打倒時戰鬥照持續傷害致死結束；舞台把暴擊的一跳用現有暴擊數字的樣式顯示、不播技能發動的演出。每一句與第二個情境各有前端測試。
- [ ] 3.2 [after: 1.5] 後台技能紀錄與表單（content-draft「Skill records carry the hexer parts」；admin-console「The skill form edits the hexer parts」）：紀錄帶 `layers`、`DamageOverTimeBoost`、`SkillActivationChance`，讀出再寫回不變（內容沒寫的鍵不會多出來）、壞掉的零件回 400 且草稿不變；表單可以設定這些欄位，預覽顯示產生的文字。重新產生 admin 的 OpenAPI 與 `schema.ts`。content-draft 兩個情境的技能部分與 admin-console 三個情境各有測試。
- [ ] 3.3 [after: 2.3, 3.2] 正式內容在後台與試算表工具來回不變（content-draft「Skill records carry the hexer parts」的 Round trip 情境）：API 測試——後台讀 skill-801、802、803、614 與 job-19 再原樣寫回，草稿的紀錄等於正式內容（job-19 的兩筆熟練度條件順序不變）；在暫存目錄跑 `cd tools/content-sheet && pnpm cli export <暫存.xlsx>` 再 `pnpm cli import <暫存.xlsx>`，`git diff --stat backend/content` 沒有差異。有差異就停下回報，在這個變更裡修工具。

## 4. 圖

- [ ] 4.1 [after: 2.3] 技能圖示（design「圖」；tier-two-hexer-skills「The hexer has job images and skill icons」）：依賴 EBO-design 交付四張來源圖（skill-801、802、803、614）；拿到後用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入，`pnpm cli missing skills` 不再列出這四招。圖還沒到就先完成其他任務，這一項留著並在回報註明。
- [ ] 4.2 [after: 2.2] 職業圖（design「圖」；tier-two-hexer-skills「The hexer has job images and skill icons」）：依賴 EBO-design 交付立繪男女、職業圖示、職業場景、職業詳細背景與戰鬥圖；拿到後用 `pnpm cli import portraits job-19-male|job-19-female`、`job-icons job-19`、`job-scenes job-19`、`job-backgrounds job-19` 匯入，`pnpm cli missing` 不再列出這五張，並照 `docs/art/README.md` 量立繪的 `figureBounds`、`feetOffsets`、`headCenters`、`detailPortraitLefts` 補進前端對照表；戰鬥圖只收進素材庫、不接進遊戲。圖到之前先用前端測試確認規格「The job is shown before its images arrive」（沒有圖時顯示佔位圖、印章用術士的、沒有讀取失敗）；圖還沒到這一項留著並在回報註明，不擋其他任務。

## 5. 驗收

- [ ] 5.1 [after: 2.4, 3.1, 3.3] 平衡報告重存基準（design「平衡報告與寫死職業數量的測試」）：回報 job-19 在各地點的四個數字；其他職業的列若有變，確認是不是「所有職業的平均能力總和」多了一個二階職業造成的，回報變動幅度，另有原因要找出來。
- [ ] 5.2 [after: 5.1] 實機：術士與盜賊熟練度都是 Lv 3 的測試角色轉成咒術師，學三招並裝上，打一段冒險——施毒每 2 回合發動一次、戰報的層數往上疊、虛弱印記會發動、技能頁與職業頁的說明文字和規格的表一致、沒有讀取失敗或頁面錯誤；只有術士達標的角色在職業詳細看到兩個條件一勾一叉、轉職鈕停用；術士的進階路線多一列咒術師；後台打開 skill-801 能看到並修改 `layers`、打開 job-19 能看到兩筆熟練度條件。逐項截圖。回報 commit 清單（結構性與行為性分開）、改了期望值的測試、沒做到的實機項目（蝕骨要練滿才有）、範圍外發現的問題。
- [ ] 5.3 [after: 5.2] `./scripts/check.sh` exit code 0。
