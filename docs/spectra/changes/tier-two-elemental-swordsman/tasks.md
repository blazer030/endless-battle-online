## 1. 新零件（Domain、載入、說明文字；這一組結束時內容還沒用到它們）

- [ ] 1.1 發動條件 SP 低於（design「新零件二：發動條件「SP 低於」（`SkillPointsBelow`）」；skill-effects「A skill can wait for low skill points」）：先寫失敗測試「`SkillPointsBelow` 50、最大 SP 200 的技能在 SP 100 時不發動、99 時發動」，再做條件的讀取與判斷（用扣消耗前的 SP、不擲骰、不成立時不擲 `Chance`、最大 SP 0 不成立）。完成時規格的三個情境與例表每一列都有通過的測試，沒有這個條件的戰鬥耗用的亂數不變。
- [ ] 1.2 一部分轉成真實傷害（design「新零件一：一部分轉成真實傷害（`TrueDamageShare`）」；skill-strikes「Part of a hit can be true damage」）：先寫失敗測試「護甲前 200 的物理出手帶 `TrueDamageShare` 30，對手的物理護甲把 140 減成 70，這一份是 130」，再做出手調整的讀取與結算（真實的那部分不過護甲、魔法抵抗、減傷；其餘照原類型；兩面的一下每一份各自拆；事件的類型不變；怪物的出手同樣成立）、載入拒絕與出手說明的句子。完成時規格的六個情境與載入例表每一列都有通過的測試；反射與單次傷害上限對這種出手的結果各補一條測試確認照規格（整份護甲前的傷害、合計）。
- [ ] 1.3 下一擊（design「新零件三：下一擊（`NextHit`）」；skill-effects「Strengthening the next hit」）：先寫失敗測試「物理傷害 100～100 的持有者第 1 回合輔助階段發動 `NextHit` `damagePercent` 30，第 1 回合的普通攻擊護甲前 130、第 2 回合 100」，再做效果的讀取與戰鬥：兩面的一下兩份都吃到、多段只有第一下、沒打中也用掉、被暈眩不用掉、追加出手與寵物與反射與持續傷害不吃也不用掉、`alwaysCritical` 照 `AlwaysCritical`、再發動不疊、不同技能的相加、不算持續中的效果（冷卻結束就能再發動）。完成時規格的六個情境與兩張例表每一列都有通過的測試。
- [ ] 1.4 隨機屬性（design「新零件四：隨機屬性（`element` `Random`）」；skill-effects「Element effects can roll a random element each round」）：先寫一條測試確認現況「同一方有兩個固定屬性的效果時，技能順序在後的蓋過前面的」（不是的話停下回報）；再寫失敗測試「常駐 `DefenseElement` `Random`、怪物屬性 2、兩回合的屬性擲骰是 3 與 1，兩回合攻擊事件的 `elementMultiplier` 是 1.2 與 0.8」，然後做 `Random` 的讀取、每回合在寵物步驟之後與輔助階段之前擲（玩家、在場寵物、怪物；先攻擊屬性再防禦屬性）、`excludeDisadvantaged` 的候選（照例表四列）、對手無屬性時六個候選、候選升冪排列第 k 個、不記事件。完成時規格的五個情境都有通過的測試，其中「Battles without the effect are unchanged」用既有的固定亂數戰鬥測試不改期望值來證明。
- [ ] 1.5 [after: 1.1, 1.3, 1.4] 載入限制（skill-effects「The elemental swordsman parts are refused where they are not supported」）：照例表每一列各一條測試（拒絕 15 列、放行 5 列），錯誤是 `GameContentException`、訊息點名技能與等級；檢查放在 `SkillPartRules`，後台存草稿共用同一套。
- [ ] 1.6 [after: 1.5, 1.2] 怪物與寵物同樣成立與說明文字（skill-effects「The elemental swordsman parts work for both sides」「Effect text describes the elemental swordsman parts」；design「說明文字」）：規格四個情境（怪物的 `NextHit`、怪物的隨機防禦屬性對上玩家的固定攻擊屬性、怪物的 `SkillPointsBelow`、寵物的 `NextHit`）各一條戰鬥測試；`SkillSummary` 產生例表的八句與固定屬性原本的句子，各一條測試。例句和 `SkillSummary` 現有用字不合時停下回報，由主對話改規格。

## 2. 內容

- [ ] 2.1 [after: 1.6] 確認用得到的現有零件（design「元素斬：兩面的出手加兩個效果」「元素護體與元素共鳴：隨機屬性加現有零件」「元素汲取：條件、回復與下一擊」）：各寫一條測試——攻擊技能同一級、`rounds` 0 的 `ElementAdvantage` 20 會算在這一招兩面的出手上（物理 200～200、Lv 5 的 108%、剋制時護甲前 311）；載入接受常駐、`Any` 的 `DamageReduction`，戰鬥從第一回合生效；載入接受常駐、自己的 `PhysicalDamage`／`MagicDamage` 百分比增減；有條件、沒有消耗、只有 `Restore`（`SkillPoints`、`percentOfMaximum`）的輔助技能會發動並回復 SP。現有程式已經如此就只留測試；不是的話回報，在這個變更裡補上並說明改了什麼。
- [ ] 2.2 [after: 2.1] 新職業的紀錄（design「職業編號與上一階」「職業數值是暫定值」「硬規則」；tier-two-elemental-swordsman「job-18 is 元素劍士, a second-tier job of 戰士 and 術士」）：先寫失敗測試「正式內容有 job-18，名稱、階級、`parentId`、兩筆熟練度條件與規格表的每個欄位都相符」，再在 `jobs.json` 新增這一筆（這時還沒有技能與奧義技能的內容，`masterySkillId` 與技能關聯留到 2.3 一起加，讓這一項結束時內容能載入）。轉職的 API 測試照規格例表四列（只有戰士、只有術士、兩個都沒有、兩個都有）；公開職業清單的測試核對 job-18 的兩個條件與 `startingHealthPoints` null；普通攻擊兩份的測試。寫死職業數量或清單的測試（`OfficialJobStatsTests`、`JsonGameContentTests`、`OfficialContentSnapshotTests`、`TierOneJobSkillsTests` 等）跟著改，原本十二個職業的期望值不動；回報改了哪些。不改任何轉職或載入的程式。
- [ ] 2.3 [after: 2.2] 四招的內容（design「技能編號」「學習金額與發動條件」；tier-two-elemental-swordsman「元素斬」「元素汲取」「元素護體」「元素共鳴」）：`skills.json` 新增 skill-791、792、793、613，`job-skills.json` 加 job-18 的三筆，job-18 的 `masterySkillId` 填 skill-613。內容測試核對規格三張表的每一級與元素共鳴；規格裡元素斬三個戰鬥情境、元素汲取三個、元素護體兩個、元素共鳴三個，以及「Mastery is reached at proficiency level 5」各有測試。技能的 `description`（一句情境文字）照機制成品元素劍士頁的語氣寫，不寫操作說明。完成時載入正式內容的測試通過。

## 3. 後台與職業頁

- [ ] 3.1 [after: 1.6] 後台技能紀錄與表單（content-draft「Skill records carry the elemental swordsman parts」；admin-console「The skill form edits the elemental swordsman parts」）：紀錄帶 `SkillPointsBelow`、`NextHit`、`element` `Random` 與 `excludeDisadvantaged`、`TrueDamageShare`，讀出再寫回不變、壞掉的零件回 400 且草稿不變；表單可以設定這些欄位，預覽顯示產生的文字；怪物表單的屬性選項沒有 `Random`。重新產生 admin 的 OpenAPI 與 `schema.ts`（不手改）。規格 admin-console 的五個情境與 content-draft 的「A broken part is rejected」各有測試。
- [ ] 3.2 [after: 2.3, 3.1] 內容往返（content-draft「Skill records carry the elemental swordsman parts」的「Round trip」「The content sheet keeps the new keys」）：後台讀出四招與 job-18 再原樣寫回，草稿與正式內容相同（API 測試）；`cd tools/content-sheet && pnpm cli export` 再 `import`，`git diff backend/content` 沒有差異。
- [ ] 3.3 [after: 2.2] 職業頁文字（tier-two-elemental-swordsman「The job pages name 元素劍士」）：先把 `jobTexts.test.ts` 的職業清單加上 job-18（失敗），再在 `frontend/src/game/jobTexts.ts` 加英文名 `Spellblade` 與規格的介紹句；補一條職業詳細的測試：戰士 Lv 3、術士 Lv 0 時兩個條件一勾一叉、按鈕寫「還有 1 項條件未達成」、「前一階職業」是戰士。不改任何版面與樣式。

## 4. 圖

- [ ] 4.1 [after: 2.3] 技能圖示（design「圖」；tier-two-elemental-swordsman「The four elemental swordsman skills have icons」）：依賴 EBO-design 交付四張來源圖（skill-791、792、793、613）；拿到後用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入，`pnpm cli missing skills` 不再列出這四招。圖還沒到就先完成其他任務，這一項留著並在回報註明。
- [ ] 4.2 [after: 2.2] 職業圖（design「圖」；tier-two-elemental-swordsman「元素劍士 has job images」）：先補一條前端測試確認清單沒有 job-18 的圖時，職業列表與職業詳細顯示該類佔位圖與戰士的印章、沒有讀取失敗（規格「Before the images arrive」）。依賴 EBO-design 交付五張來源圖（立繪男、女，職業圖示、職業場景、職業詳細背景）；拿到後用 `pnpm cli import portraits job-18-male <來源圖>` 等指令匯入，`pnpm cli missing` 不再列出這五個鍵，並量圖補上 job-18 的立繪位置常數（人物左右邊界、列表頭像位置、詳細頁位置、腳底偏移），實機看職業列表、職業詳細、轉職彈窗與冒險舞台的位置。圖還沒到就先完成其他任務，這一項留著並在回報註明。

## 5. 驗收

- [ ] 5.1 [after: 2.3, 3.2, 3.3] 平衡報告重存基準：回報 job-18 在各地點的四個數字，以及其他十二個職業的列變了多少；其他職業預期會小幅變動（參考能力總和是所有職業的平均），變動幅度大或方向不一致時找出原因再存。
- [ ] 5.2 [after: 5.1] 實機：戰士與術士熟練度都到 Lv 3 的測試角色，職業列表二階看得到元素劍士、轉職成功；學三招並裝上，打一段冒險——元素斬與元素汲取會發動、普通攻擊與元素斬一下有物理與魔法兩個數字、技能頁與職業頁的說明文字和規格的表一致、沒有讀取失敗或頁面錯誤；只有戰士 Lv 3 的角色看到兩個條件一勾一叉、不能轉。後台打開 skill-793 Lv 5 能看到 `excludeDisadvantaged`、skill-791 Lv 10 能看到 `TrueDamageShare`。回報 commit 清單（結構性與行為性分開）、改了期望值的測試、沒做到的實機項目（元素共鳴要練滿才有）、範圍外發現的問題。
- [ ] 5.3 [after: 5.2] `./scripts/check.sh` exit code 0。
