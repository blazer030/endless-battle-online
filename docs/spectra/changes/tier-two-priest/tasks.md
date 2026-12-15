## 1. 新零件（Domain、載入、說明文字；這一組結束時內容還沒用到它們）

- [ ] 1.1 回復量在 HP 低時乘倍率（design「新零件一：回復量在 HP 低時乘倍率（`lowHitPoints`）」；skill-effects「A restore can be multiplied while the caster's HP is low」）：先寫失敗測試 `Restore_LowHitPoints_DoublesHealFromDamageBelowThreshold`（最大 HP 1000、`onHit` 回復傷害 20%、低於 50% ×2、那一下 300：HP 500 回 60、HP 499 回 120），再做 `Restore` 的 `lowHitPoints` 讀取與結算（四捨五入前乘、讀付完消耗後的 HP、和 `criticalMultiplier` 同時成立）；接著照規格補「照智力的回復」「回 SP 也看 HP」各一條測試。完成時規格的三個情境都有通過的測試。若讀取或結算前需要先整理現有程式（抽方法、搬移），獨立成一個結構性 commit，前後測試都綠。
- [ ] 1.2 傷害倍率看雙方的 HP 比例（design「新零件二：傷害倍率看雙方的 HP 比例（`opponentHitPointsShareAboveOwn`）」；skill-strikes「A damage adjustment can depend on the two sides' HP shares」）：先寫失敗測試 `DamageMultiplier_OpponentShareAboveOwn_AppliesOnlyAgainstHealthierOpponent`（自己 400／1000、200% 的一下：對手 4000／10000 是 200、4001／10000 是 250），再做欄位讀取、每一下各自判斷、讀的對手和 `opponentHitPointsBelow` 相同、怪物同樣成立；載入拒絕照規格例表每一列各一條測試；出手說明那一行照規格的例句。完成時規格的五個情境都有通過的測試。
- [ ] 1.3 解除減益（design「新零件三：解除減益（`Cleanse`）」；skill-effects「Removing harmful effects from the caster」）：先寫失敗測試 `Cleanse_EndsStunBeforeDamageOverTimeBeforeStatChange`（身上有暈眩、持續傷害、護甲 −20% 各一個，`count` 1 只解掉暈眩），再做 `Cleanse` 的讀取與戰鬥：解除順序、同一種先解剩餘回合多的、被解除的效果當場失效、對手那一招能再發動的時間不變、常駐與對手自己的增益不解、沒有減益時什麼都不做。完成時規格的五個情境與每張表的每一列都有通過的測試（`WogBattle` 層級，含一條寵物在場時照 pet-combat 規則判斷的測試）。
- [ ] 1.4 每回合回復可以常駐、可以照最大值比例（design「新零件四：每回合回復可以常駐、可以照最大值比例」；skill-effects「Restoring over rounds」）：先寫失敗測試 `RestoreOverTime_AlwaysOn_RestoresShareOfMaximumEveryRound`（最大 SP 500、常駐 2%：SP 300 回 10、495 回 5、500 不記事件），再做 `percentOfMaximum` 的讀取、常駐一級 `rounds` 0 的放行與每回合回復、事件時間等於該回合開頭且不佔戰鬥時間、合奏不放大；有發動條件的一級也能用 `percentOfMaximum` 且照舊佔一個動作。原有三個情境的測試不改、照樣通過；完成時規格新增的三個情境都有通過的測試。
- [ ] 1.5 低血回復（design「新零件五：低血回復（`Rescue`）」；skill-effects「Restoring once when HP falls low」）：先寫失敗測試 `Rescue_RestoresOnceWhenDamageLeavesHolderBelowThreshold`（最大 HP 1000、剩 400、被打 151 後剩 249，回 400 變 649，記一筆 `triggerKind` `Rescued`、heal 400 的技能事件；`BattleEvents.cs` 的 `SkillTriggerKind` 加 `Rescued`），再照規格補齊：剛好 250 不觸發、致命的一下不觸發、每場一次、持續傷害與削減目前 HP 與反射都算而 HP 消耗不算、不屈撐住後接著回復且事件順序正確、斬殺先於回復、多下出手每一下之後各檢查。完成時規格的六個情境與每張表的每一列都有通過的測試。
- [ ] 1.6 [after: 1.1, 1.3, 1.4, 1.5] 載入限制（skill-effects「The priest parts are refused where they are not supported」）：照例表每一列各一條測試（拒絕的 19 列、放行的 4 列），錯誤是 `GameContentException`、訊息點名技能與等級；後台存草稿共用同一套檢查（`SkillPartRules.LevelPartsProblem`）。先用一條測試確認正式內容沒有「常駐一級的 `RestoreOverTime`」因新規則載不起來。
- [ ] 1.7 [after: 1.2, 1.6] 怪物、寵物同樣成立與說明文字（skill-effects「The priest parts work for both sides」「Effect text describes the priest parts」；design「學習金額與說明文字」）：怪物帶 `lowHitPoints`、`Cleanse`、常駐 `RestoreOverTime`、`Rescue` 各一條戰鬥測試，寵物帶 `Rescue` 一條；`SkillSummary` 產生例表的六句文字，各一條測試。例句和 `SkillSummary` 現有用字不合時停下回報，由主對話改規格。

## 2. 內容

- [ ] 2.1 [after: 1.7] 確認聖光與治癒術用得到的現有零件（design「聖光：用現有的回復加兩個新欄位」「治癒術：條件與回復用現有零件」）：先各寫一條測試——攻擊技能出手的 `onHit` `Restore`（`percentOfDamage` 15）照那一下的傷害回復並記一筆 `triggered` 的技能事件（那一下 200、回 30）；輔助技能只有 `HitPointsBelow` 60 一個條件時，HP 1200／2000 不發動、1199／2000 發動並照智力 × 3 回復 300。現有程式已經如此就只留測試；不是的話回報，在這個變更裡補上並說明改了什麼。
- [ ] 2.2 [after: 2.1] 祈禱師的內容與改名（design「技能編號」「舊的 18 招只從職業拿掉」「改名的影響範圍」「默禱與神恩」「職業數值這次不調」「轉職條件這次不動」「硬規則」；tier-two-priest-skills「job-13 is 祈禱師 and teaches three skills」「聖光」「治癒術」「默禱」「神恩」）：先寫失敗的內容測試「job-13 叫祈禱師、教 skill-771／772／773、奧義 skill-608 叫神恩」，再改 `jobs.json`（只改 `name`）、`skills.json`（新增三招、改寫 skill-608）、`job-skills.json`（job-13 的 18 列換成三列）。內容測試核對規格三張表的每一級與神恩，job-13 的成長、補正、權重、熟練度獎勵與轉職條件沒有變（`OfficialJobStatsTests` 不改期望值照樣通過），舊 18 招仍在、monster-88 仍有 skill-198、item-1831 仍有 skill-209、學過的角色仍看得到；規格裡聖光三個、治癒術三個、默禱兩個、神恩兩個戰鬥情境各有測試。技能的 `description`（一句情境文字）照機制成品祈禱師頁的語氣寫，不寫操作說明。前端 `jobTexts.ts` 的 job-13 英文副標改 `Priest`、介紹換成新的一句，`ui/character/testing.ts` 那一列改名；`TierOneJobSkillsTests` 的 job-13 那一列改成三招。回報改了哪些測試的期望值。
- [ ] 2.3 [after: 2.2] 移除 mission-331、mission-332、mission-333 與 monster-483（design「mission-331、332、333 與 monster-483 移出內容」；missions「Completing a mission」的「The official missions grant no skill for now」；wog-content-import「Missions, monsters and recipes use the extended rules」）：先確認 monster-483 不是可孵化的物種（`MonsterDefinition.Hatchable`；是的話停下回報）；先把 `WogImportTests` 的移除清單與怪物技能總數改成新的期望（紅），再從 `missions.json`、`monsters.json`、`encounters.json`、`monster-skills.json` 移除這四筆與它們的列（預期遭遇 4 列、怪物技能 3 列），回報各移除幾列。完成時載入正式內容的測試通過，內容裡找不到這四個編號，monster-482 與 recipe-179 還在。

## 3. 戰報與後台

- [ ] 3.1 [after: 1.4, 1.5] 低血回復與常駐回復的戰報（design「戰報與畫面」；adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」）：重新產生 OpenAPI 與前端 `schema.ts`；先寫失敗的前端測試「玩家的 `Rescued` 事件寫成 `<skill>發動，你回復 400 點 HP。`」，再讓轉換層認得 `Rescued`、戰報寫出玩家與怪物的兩句、撐住後先寫撐住再寫回復、舞台照現有回復顯示數字且不播技能發動的演出；另一條測試確認和回合事件同一時間、不佔時間的 `lasting` 事件會寫出戰報，後面的事件照自己的時間播放。規格新增的兩句與兩個情境各有前端測試。
- [ ] 3.2 [after: 1.7] 後台技能紀錄與表單（content-draft「Skill records carry the priest parts」；admin-console「The skill form edits the priest parts」）：先寫失敗的 API 測試「讀出 skill-771 再寫回，草稿與正式內容相同」（放在 2.2 之後跑才有這四招；之前先用測試內容的技能），再讓紀錄帶 `lowHitPoints`、`percentOfMaximum`、`Cleanse`、`Rescue`、`opponentHitPointsShareAboveOwn`，壞掉的零件回 400 且草稿不變；表單可以設定這些欄位，預覽顯示產生的文字。重新產生 admin 的 OpenAPI 與 `schema.ts`。規格的七個情境各有測試。

## 4. 圖示

- [ ] 4.1 [after: 2.2] 技能圖示（design「圖示」；tier-two-priest-skills「The four priest skills have icons」）：依賴 EBO-design 交付四張來源圖（skill-771、772、773、608）；拿到後用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入，`pnpm cli missing skills` 不再列出這四招。圖還沒到就先完成其他任務（畫面顯示佔位圖），這一項留著並在回報註明。

## 5. 驗收

- [ ] 5.1 [after: 2.3, 3.1, 3.2] 平衡報告重存基準，回報 job-13 在各地點四個數字與平均回合數的變化；其他職業的列若有變要找出原因。
- [ ] 5.2 [after: 5.1] 實機：術士熟練度 Lv 3 的測試角色轉成祈禱師（職業名稱顯示祈禱師、英文副標 Priest），學三招並裝上，打一段冒險——聖光會發動並回復 HP、HP 低於 60% 時治癒術會發動、默禱每回合回復 SP 且戰鬥節奏沒有停頓（逐格看回合開頭的畫面）、技能頁與職業頁的說明文字和規格的表一致、沒有讀取失敗或頁面錯誤；後台打開 skill-771 Lv 10 能看到 `lowHitPoints` 與 `opponentHitPointsShareAboveOwn`、skill-773 能看到 `percentOfMaximum`。回報 commit 清單（結構性與行為性分開）、改了期望值的測試、沒做到的實機項目（神恩要練滿才有）、範圍外發現的問題。
- [ ] 5.3 [after: 5.2] `./scripts/check.sh` exit code 0。
