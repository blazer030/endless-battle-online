<!--
每個任務照 TDD 做：一次一個失敗測試、寫剛好讓它通過的程式、綠了才重構；結構性變更與行為性變更分開 commit。
每個任務結束時 `./scripts/check.sh` exit 0 才 commit。
任何任務只要讓 `dotnet build` 改到 `backend/openapi`，就在同一個任務裡跑 `cd frontend && pnpm generate:api`、`cd admin && pnpm generate:api`，並補上 admin 因此缺的標籤。
後台以整檔轉換讀 `skills.json`：1.1～1.6 的測試用測試自己組的內容，不把新欄位寫進 `backend/EndlessBattle.Tests/TestContent/skills.json` 或正式內容；要到 1.7 後台紀錄認得之後才寫。
規則只寫在 Domain；內容檔用完整名稱；`backend/openapi` 與 `schema.ts` 只用產生的。
-->

## 1. 零件

- [x] 1.1 條件 `AllyHitPointsBelow`：規格 skill-effects「Activation conditions are a list」新增的句子與「Restores and cleanses can go to an ally」的情境「The condition looks at both allies」（例表六列），測試放 `backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs`；條件不擲骰，沒有在場寵物時與 `HitPointsBelow` 同一顆種子的事件完全相同。design「『我方』是誰」。實作前讀 design「用可選的 `target: "Ally"`，不新增效果種類」與「前幾次審查留下的做法（實作時照做）」，後面每一項都照做。
- [x] 1.2 `Restore` 的 `target: "Ally"` [after: 1.1]：情境「The heal goes to the ally with the lower share of HP」（四列，含相等給主角、補到上限）、「Without a pet on the field it heals the caster」（五列）、「A share of the maximum is of the ally's maximum」；補到寵物時施放事件 `heal` 0、緊接一筆 `caster` `Pet`、`triggered` true 的事件。測試 `AllyRestoreTests.cs`。design「選對象」「回復量怎麼算」「事件」。對象的範圍照 design「『我方』是誰（Claude 的決定，可改）」。
- [x] 1.3 `lowHitPoints` 改看被補的對象 [after: 1.2]：規格「A restore can be multiplied while the caster's HP is low」改的那一句與情境「The low-HP multiplier reads the ally that is healed」（兩列）；沒有 `target` 的回復仍看施放者（既有的 `RestoreLowHitPointsTests` 不改預期值）。
- [x] 1.4 `RestoreOverTime` 的 `target: "Ally"` [after: 1.2]：情境「A restore over rounds stays with the ally picked at the cast」「The restore over rounds ends when the pet falls」（含 `PetRevive` 當場回場）；每跳記 `caster` `Pet`、`lasting` true 的事件；`percentOfMaximum` 用對象的最大 HP；補到主角時事件與現在相同。測試 `AllyRestoreOverTimeTests.cs`。design「持續回復與寵物倒下」。規格「Restoring over rounds」改的那一句。
- [ ] 1.5 `Cleanse` 的 `target: "Ally"` [after: 1.1]：規格「Removing harmful effects from the caster」改的兩句、情境「The cleanse goes to the ally that has a harmful effect」（四列）、「The heal and the cleanse of one cast go to different allies」；馴獸師那條改的句子（沒有 `target` 的淨化仍不解寵物身上的，既有測試不改）。測試 `AllyCleanseTests.cs`。馴獸師那條是規格「The tamer parts beside the parts of the other tier-two jobs」。
- [ ] 1.6 載入時的拒絕與說明文字 [after: 1.4, 1.5]：規格「The ally parts are refused where they are not supported」例表十五列（併進 `JsonGameContentTests` 的 Theory，斷言訊息含技能與等級）、「Effect text describes the ally parts」例表五列（`SkillSummaryTests`）；規則寫在 `SkillPartRules`、後台預覽共用（`SkillPreviewTextTests` 各一條）；`target` 寫 `null` 要拒絕。design「哪些組合不收（載入時拒絕）」。
- [ ] 1.7 後台紀錄與兩份 OpenAPI [after: 1.6]：規格 content-draft「Skill records carry the ally parts」兩個情境（`AdminSkillTests`、`SkillCodecTests`：沒寫 `target` 的紀錄寫回不帶鍵、全部技能往返不變）；重產 `backend/openapi` 與兩份 `schema.ts`；之後才能把新欄位寫進 `TestContent` 與正式內容。

## 2. 內容

- [ ] 2.1 治癒術與祝福之曲改成我方單體 [after: 1.7]：`backend/content/skills.json` 的 skill-772 十級、skill-707 五級照 design「內容」改，其餘數值不變；規格 tier-two-priest-skills「治癒術」與 tier-one-job-skills「樂手 skills」的全部情境用正式技能跑整場戰鬥（既有情境的預期值不變，新增「It heals the pet when the pet is lower」「Level 5 cleanses the pet when only the pet is afflicted」「祝福之曲 restores the pet when the pet is lower」）；沒帶寵物時改前改後同一顆種子的事件相同；`backend/balance-baseline/report.json` 重算後沒有變動（有變動在 4.1 回報原因）。

## 3. 畫面與後台

- [ ] 3.1 寵物被玩家技能持續回復的戰報與舞台 [after: 2.1]：規格 adventure-screen「The log and the stage show a lasting restore of the pet by the player's skill」兩個情境，測試 `frontend/src/game` 的 `battleLog.test.ts`、`stageModel.test.ts`；先查現有 `caster` `Pet`、`lasting` true 的事件怎麼處理，寵物自己的持續技能的句子不能被改掉。
- [ ] 3.2 後台技能表單 [after: 1.7]：規格 admin-console「The skill form edits the ally parts」兩個情境（`admin/src/content/skills` 的表單與轉換測試；留在施放者時存檔不帶 `target`；全部技能經表單往返不變），補條件與對象的標籤。

## 4. 收尾

- [ ] 4.1 檢查與實機確認 [after: 3.1, 3.2]：`./scripts/check.sh` exit 0；照 design 的 Implementation Contract「驗收」實機走一遍——帶寵物的角色裝治癒術與祝福之曲，打到寵物受傷，確認戰報有寵物被補血的句子、舞台上寵物血條上升；回報平衡基準有沒有變、預期值改了的既有測試、沒做的事。
