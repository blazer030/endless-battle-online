## 1. 新零件（Domain、載入、說明文字；這一組結束時內容還沒用到它們）

- [x] 1.1 反射（design「新零件一：反射（`Reflect`）」；skill-effects「Reflecting damage back」）：`Reflect` 的讀取、持續期間每一下命中後的反射（護甲前的傷害 × 百分比、照那一份的類型過攻擊方護甲與減傷、兩份合計成一次）、不擲命中暴擊魔法抵抗、不看屬性、不算命中、不再被反射；那一下把持有者打到 0 HP 不反射、靠 `Endure` 撐住照樣反射；反射打倒攻擊方時剩下的出手不打；`restore` 的回復；每次反射記一筆 `triggered`、`triggerKind` `Reflected` 的技能事件（`BattleEvents.cs` 的 `SkillTriggerKind` 加值）。測試照規格的六個情境與「What is not reflected」的表逐列寫。
- [x] 1.2 單次傷害上限（design「新零件二：單次傷害上限（`DamageCap`）」；skill-effects「Capping the damage of a single blow」）：`DamageCap` 的讀取、對一下攻擊（各份合計，超過時先扣魔法那一份）、持續傷害每一跳、削減目前 HP 的傷害的上限，算在護甲、魔法抵抗、減傷之後，事件回報上限後的傷害，多個上限取最低。測試照規格的五個情境。
- [x] 1.3 [after: 1.1, 1.2] 兩個零件一起與載入限制（skill-effects「Capping the damage of a single blow」的「The reflected share is not capped by the holder's own cap」；skill-effects「The knight parts are refused where they are not supported」）：反射量不受持有者自己的上限影響、攻擊方的上限會限制它受到的反射；載入檢查照例表每一列各一條測試，錯誤訊息點名技能與等級。
- [x] 1.4 [after: 1.3] 怪物同樣成立與說明文字（skill-effects「The knight parts work for both sides」「Effect text describes the knight parts」）：怪物帶 `Reflect`、怪物帶 `DamageCap`（含寵物的出手也受限）各一條測試；`SkillSummary` 產生例表的三句文字，各一條測試。

## 2. 內容

- [x] 2.1 [after: 1.4] 確認盾擊與凜然用得到的現有零件（design「盾擊：用現有零件」「凜然：用現有零件」）：先各寫一條測試——攻擊技能的出手會吃到同一級、照 `PhysicalArmor` 算的 `BonusDamage`（物理傷害 100～100、物理護甲 200、倍率 0.5 → 護甲前 200）；載入接受常駐、對手、百分比的 `HitRating`／`PhysicalCriticalRating`／`MagicCriticalRating` 增減，戰鬥從第一回合生效。現有程式已經如此就只留測試。並補上對手的暴擊傷害點數（skill-effects「Lowering the opponent's critical damage」）：載入放行對手的 `PhysicalCriticalDamage`／`MagicCriticalDamage`（只接受 `amount`）、戰鬥裡加在攻擊方那一面的暴擊傷害上且不低於 100、怪物同樣成立、說明文字；測試照規格的三個情境。
- [x] 2.2 [after: 2.1] 騎士的內容（design「技能編號」「舊的七招只從職業拿掉」「學習金額與發動條件」；tier-two-knight-skills「job-11 is 騎士 and teaches three skills」「盾擊」「反擊」「凜然」「聖盾」）：`skills.json` 新增 skill-721、722、723 並把 skill-606 改寫；`job-skills.json` 的 job-11 換成三招。內容測試核對規格三張表的每一級與聖盾，以及舊七招仍在、仍被怪物與道具使用、學過的角色仍看得到；規格裡盾擊三個情境、反擊兩個情境、凜然與聖盾的情境各有戰鬥測試。技能的 `description`（一句情境文字）照機制成品騎士頁的語氣寫，不寫操作說明。測試裡用到 job-11 舊技能關聯的地方跟著改，回報改了哪些。
- [x] 2.3 [after: 2.2] 移除 mission-323、mission-324 與 monster-475，並把規格例子對應的測試換成還在的內容（design「mission-323、324 與 monster-475 移出內容」「規格裡的例子換成還在的內容」；missions「Completing a mission」的「The official missions grant no skill for now」「Board details for the mission board screen」；mission-objectives「A mission can require a skill level」；missions-screen「Mission sheet」；wog-content-import「Missions, monsters and recipes use the extended rules」；skill-learning「Learning rejections and their order」；public-game-data「Public job list with skills」；job-change「Job list carries each job's skills」）：從 `missions.json`、`monsters.json`、`encounters.json`、`monster-skills.json` 移除這三筆與它們的列，回報各移除幾列；匯入數量的測試把它們列為例外；後端與前端測試裡用 mission-323／skill-424、騎士學反擊（skill-153）當正式內容例子的地方改用 mission-334／skill-384 與魔導師學魔力爆發（skill-183，前置 skill-165 Lv 3，最高 8 級），回報改了哪些檔案。

## 3. 戰報與後台

- [x] 3.1 [after: 1.4] 反射的戰報（design「戰報與畫面」；adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」）：重新產生 OpenAPI 與前端 `schema.ts`；前端轉換層認得 `Reflected`；戰報照表寫出玩家與怪物、有回復與沒回復的四句，以及反射打倒怪物時戰鬥照致命一擊結束；舞台照現有的技能持續傷害與回復顯示數字，不播技能發動的演出。
- [x] 3.2 [after: 1.4] 後台技能紀錄與表單（content-draft「Skill records carry the knight parts」；admin-console「The skill form edits the knight parts」）：紀錄帶 `Reflect`（含 `restore`）與 `DamageCap`、讀出再寫回不變、壞掉的零件由草稿檢查回報；表單可以選這兩種效果並設定欄位，預覽顯示產生的文字。重新產生 admin 的 OpenAPI 與 `schema.ts`。

## 4. 圖示

- [x] 4.1 [after: 2.2] 技能圖示（design「圖示」；tier-two-knight-skills「The four knight skills have icons」）：依賴 EBO-design 交付四張來源圖（skill-721、722、723、606）；拿到後用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入，`pnpm cli missing skills` 不再列出這四招。圖還沒到就先完成其他任務，這一項留著並在回報註明。

## 5. 驗收

- [x] 5.1 [after: 2.3, 3.1, 3.2] 平衡報告重存基準，回報 job-11 在各地點四個數字的變化；其他職業的列若有變要找出原因。`./scripts/check.sh` exit 0。
- [x] 5.2 [after: 5.1] 實機：戰士熟練度 Lv 3 的測試角色轉成騎士，學三招並裝上，打一段冒險——盾擊與反擊會發動、戰報出現反射的句子、技能頁與職業頁的說明文字和規格的表一致、沒有讀取失敗或頁面錯誤；後台打開 skill-722 Lv 10 能看到 `restore`。回報 commit 清單、改了期望值的測試、沒做到的實機項目、範圍外發現的問題。
