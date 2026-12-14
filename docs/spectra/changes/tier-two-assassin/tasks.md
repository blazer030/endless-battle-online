## 1. 新零件（Domain、載入、說明文字；這一組結束時內容還沒用到它們）

- [ ] 1.1 開場回合（design「新零件三：開場回合（`openingRounds`）」；skill-effects「Effects limited to the opening rounds」）：先寫失敗測試「常駐、對手 `HitRating` −15%、`openingRounds` 3 的效果在第 1～3 回合有效、第 4 回合無效」，再做讀取與戰鬥；接著自己的能力增減、帶 `openingRounds` 的常駐 `Stun`（那幾回合內每次對手出手前照現有暈眩規則擲、過抵抗，之後不擲）各一條測試。完成時規格的三個情境都有通過的測試；沒有 `openingRounds` 的常駐 `Stun` 載入時被拒絕（新的規則，正式內容沒有這種技能）。
- [ ] 1.2 傷害倍率看對手的 HP（design「新零件一：傷害倍率看對手的 HP（`opponentHitPointsBelow`）」；skill-strikes「A damage adjustment can depend on the opponent's HP」）：先寫失敗測試「對手 300／1000 時 200% 的一下是 200、299／1000 時是 260」，再做 `DamageMultiplier` 的 `opponentHitPointsBelow` 讀取、每一下各自判斷、寵物代擋時仍讀主人的 HP、怪物同樣成立；載入拒絕照規格例表每一列各一條測試；出手說明那一行照規格的例句。完成時規格的四個情境都有通過的測試。
- [ ] 1.3 迴避觸發放寬與必定命中／必定暴擊（design「煙霧彈：迴避觸發放進持續中的輔助技能」「新零件二：必定命中／必定暴擊的下一次出手（`GuaranteedStrike`）」；skill-effects「An effect can start when the caster evades」「Guaranteeing the hits of the next action」）：先寫失敗測試「常駐 `GuaranteedStrike` 兩項皆 true，迴避後的下一次普通攻擊必中且暴擊、再下一次照常判定」，再做效果的讀取與戰鬥（只保證暴擊、一次行動的每一下、被暈眩算用掉、寵物不算）；然後放寬 `Evaded`：輔助技能有條件的一級裡，只有持續期間的迴避算數、觸發後保留到下一次出手結束，照規格「Inside a lasting support skill only evasions during the skill count」的表四列各一條測試。原有三個迴避情境的測試不改、照樣通過。
- [ ] 1.4 斬殺（design「新零件四：斬殺（`Execute`）」；skill-effects「Executing a weakened opponent on a critical hit」）：先寫失敗測試「最大 HP 1000、剩 300 的對手被暴擊 160 後剩 140，被斬殺歸零，記一筆 `triggerKind` `Executed`、傷害 140 的技能事件」（`BattleEvents.cs` 的 `SkillTriggerKind` 加值、`SkillEffectTrigger` 加 `CriticalHit`），再照規格補齊：門檻在那一下打完之後看、非暴擊不算、兩面的一下任一份暴擊就算、不屈撐住、不受傷害上限限制、斬殺先於反射、寵物與持續傷害與被沉默都不觸發、同一次行動剩下的出手不打。完成時規格的七個情境與每張表的每一列都有通過的測試。
- [ ] 1.5 [after: 1.1, 1.3, 1.4] 載入限制（skill-effects「The assassin parts are refused where they are not supported」）：照例表每一列各一條測試（拒絕的 15 列、放行的 5 列），錯誤是 `GameContentException`、訊息點名技能與等級；後台存草稿共用同一套檢查（`SkillPartRules.LevelPartsProblem`）。
- [ ] 1.6 [after: 1.5] 怪物同樣成立與說明文字（skill-effects「The assassin parts work for both sides」「Effect text describes the assassin parts」；design「說明文字」）：怪物帶 `openingRounds`、`GuaranteedStrike`、`Execute` 各一條戰鬥測試；`SkillSummary` 產生例表的五句文字，各一條測試。例句和 `SkillSummary` 現有用字不合時停下回報，由主對話改規格。

## 2. 內容

- [ ] 2.1 [after: 1.6] 確認要害狙擊與奇襲用得到的現有零件（design「要害狙擊：一筆出手，命中值用現有的能力增減」「奇襲：常駐效果加開場回合」）：先各寫一條測試——攻擊技能同一級、自己 `HitRating` −50%、`rounds` 1 的能力增減只算在這一招的那一下（命中值 1000 的施放者這一下照 500 判定，下一回合的普通攻擊照 1000）；載入接受常駐、對手、百分比的 `EvasionRating` 增減，戰鬥從第一回合生效。現有程式已經如此就只留測試；不是的話回報，在這個變更裡補上並說明改了什麼。
- [ ] 2.2 [after: 2.1, 1.2] 刺客的內容（design「技能編號」「舊的五招只從職業拿掉」「學習金額與發動條件」「硬規則」；tier-two-assassin-skills「job-14 is 刺客 and teaches three skills」「要害狙擊」「煙霧彈」「奇襲」「致命暗殺」）：`skills.json` 新增 skill-731、732、733 並把 skill-609 改寫成致命暗殺；`job-skills.json` 的 job-14 換成三招。內容測試核對規格三張表的每一級與致命暗殺，以及舊五招仍在、仍被怪物與道具使用、學過的角色仍看得到；規格裡要害狙擊三個情境、煙霧彈兩個情境、奇襲兩個情境、致命暗殺兩個情境各有戰鬥測試。技能的 `description`（一句情境文字）照機制成品刺客頁的語氣寫，不寫操作說明。測試與前端裡用到 job-14 舊技能關聯或「致命」名稱的地方跟著改，回報改了哪些。
- [ ] 2.3 [after: 2.2] 移除 mission-320、mission-321、mission-322 與 monster-476，並更新規格例子對應的測試（design「mission-320、321、322 與 monster-476 移出內容」「規格裡的例子」；missions「Completing a mission」的「The official missions grant no skill for now」；wog-content-import「Missions, monsters and recipes use the extended rules」「Monster and weapon skills are imported」）：先確認存檔裡有 monster-476 這個物種的寵物時寵物頁與冒險怎麼處理（寫一條測試或實機重現），會出錯就停下回報；再從 `missions.json`、`monsters.json`、`encounters.json`、`monster-skills.json` 移除這四筆與它們的列，回報各移除幾列；匯入數量的測試把它們列為例外；「假死」的測試改成沒有職業教、怪物照樣使用。完成時載入正式內容的測試通過，內容裡找不到這四個編號。

## 3. 戰報與後台

- [ ] 3.1 [after: 1.4] 斬殺的戰報（design「戰報與畫面」；adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」）：重新產生 OpenAPI 與前端 `schema.ts`；前端轉換層認得 `Executed`；戰報照表寫出玩家與怪物的兩句，斬殺打倒怪物時戰鬥照致命一擊結束，對手撐住時先寫斬殺再寫撐住；舞台照現有技能持續傷害的方式顯示數字，不播技能發動的演出。每一句與兩個新情境各有前端測試。
- [ ] 3.2 [after: 1.6] 後台技能紀錄與表單（content-draft「Skill records carry the assassin parts」；admin-console「The skill form edits the assassin parts」）：紀錄帶 `openingRounds`、`GuaranteedStrike`、`Execute`、`trigger` `CriticalHit`、`DamageMultiplier` 的 `opponentHitPointsBelow`，讀出再寫回不變、壞掉的零件回 400 且草稿不變；表單可以設定這些欄位，預覽顯示產生的文字。重新產生 admin 的 OpenAPI 與 `schema.ts`。規格的五個情境各有測試。

## 4. 圖示

- [ ] 4.1 [after: 2.2] 技能圖示（design「圖示」；tier-two-assassin-skills「The four assassin skills have icons」）：依賴 EBO-design 交付四張來源圖（skill-731、732、733、609）；拿到後用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入，`pnpm cli missing skills` 不再列出這四招。圖還沒到就先完成其他任務，這一項留著並在回報註明。

## 5. 驗收

- [ ] 5.1 [after: 2.3, 3.1, 3.2] 平衡報告重存基準，回報 job-14 在各地點四個數字的變化；其他職業的列若有變要找出原因。
- [ ] 5.2 [after: 5.1] 實機：盜賊熟練度 Lv 3 的測試角色轉成刺客，學三招並裝上，打一段冒險——要害狙擊與煙霧彈會發動、技能頁與職業頁的說明文字和規格的表一致、沒有讀取失敗或頁面錯誤；後台打開 skill-731 Lv 10 能看到 `opponentHitPointsBelow`、skill-733 Lv 5 能看到 `openingRounds`。回報 commit 清單、改了期望值的測試、沒做到的實機項目（致命暗殺要練滿才有）、範圍外發現的問題。
- [ ] 5.3 [after: 5.2] `./scripts/check.sh` exit code 0。
