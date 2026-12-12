<!--
每個新零件的任務都是一條直的切片：Domain 的行為、內容載入檢查（SkillPartsReader／JsonGameContent）、技能說明文字（SkillSummary）、後台技能紀錄的欄位與來回轉換（Application/Admin/Content 與技能 codec）一起做完，
以規格對應條目的情境與例子寫測試。TDD 一次一個測試；先寫失敗測試再寫實作。
每個零件的任務也包含後台前端「讀得進、存得回」：`admin/src/content/skills/` 的 SkillVo、SkillConverter 與表單值帶著新欄位走，加 converter 測試；設定與清除的表單控制項留在 5.2。內容任務（1.4、2.4、3.4、4.6）結束時 `cd admin && pnpm check` 必須通過（正式內容每一招都要能過後台前端的轉換；寫死的技能數量跟著改）。
在第 1～4 組換內容之前，現有戰鬥測試與平衡基準不得改變（沒用到新零件的技能結果與耗用亂數不變）。
-->

## 1. 戰士與盜賊

- [x] 1.1 效果的「HP 低於比例才生效」：`whileHitPointsBelow` 照規格 skill-effects「An effect can require the caster's HP to be low」運作（每一下各自判斷、載入檢查表、後台紀錄帶這個欄位；說明文字照規格 skill-effects「Effect text describes the new parts」的表，之後每個零件的說明文字都照這張表，各寫一條 `SkillSummary` 測試；零件的寫法照 design.md「每個新機制對應一個通用零件」）。先寫 `SkillCasterTests` 的失敗測試「門檻下減傷加倍」與「同一次出手中途跨過門檻」，再寫 `JsonGameContent` 載入檢查例子表的測試；`dotnet test --filter-class "*SkillCasterTests"` 與內容載入測試通過。
- [x] 1.2 效果的「迴避後生效到下一次出手結束」：`trigger: Evaded` 照規格 skill-effects「An effect can start when the caster evades」運作（三個情境、載入檢查、說明文字 `迴避後下一次出手 …`、後台紀錄）。先寫 `WogBattleSkillTests` 的失敗測試「先被打再出手只加這一回合」與「出手後才迴避帶到下一回合」。 [after: 1.1]
- [x] 1.3 生效時機 `AnyStrikeCritical` 與效果 `ResetCooldown`：照規格 skill-strikes「Level effects can wait for the strikes」的新情境與「An effect can keep the skill off cooldown」的例子表運作（含載入檢查、說明文字 `任一下暴擊後 不進入冷卻`、後台紀錄）。先寫 `WogBattleSkillTests` 的失敗測試「一下暴擊後下一回合可再選」，三列例子各一條。 [after: 1.2]
- [x] 1.4 先拿掉「每一級效果種類要相同」的限制：照規格 skill-effects「Skills are assembled from conditions, costs and effects」改過的條文，每一級的效果各自設定（可以增加、減少、換掉），條件與消耗仍要每級同種類同順序；載入（`JsonGameContent.ValidateComposedSkill`）、後台的檢查與表單、技能說明與試算表工具都要能處理各級效果不同的技能，三個情境的例子各寫測試。再做內容：`skills.json` 加入 skill-701 重斬、skill-702 鐵壁、skill-705 連擊、skill-706 急影，數值照規格 tier-one-job-skills「戰士 skills」「盜賊 skills」的表、編號照 design.md「新技能用新編號，舊技能留著」與規格「Tier-one jobs teach the new skills」（5 級、沒有前置、學習金額），角色與冷卻照 battle-turn-flow「Existing skills carry a provisional role and cooldown」改過的條文（這 12 招不套舊的換算表）；`job-skills.json` 的 job-6、job-8 只剩這四招的關聯。同時規格 skill-strikes「Attack skill levels can define a strike」的「正式內容不得有出手設定」改成新情境。先寫內容測試（`backend/EndlessBattle.Tests/Content/`）的失敗測試：四招每級數值與規格表相同、job-6 與 job-8 的關聯、四個情境（重斬 Lv 1、鐵壁 Lv 5 低血、連擊 Lv 5 暴擊、急影 Lv 5 迴避後）。因為換了職業技能而變的現有測試逐條更新並列在回報裡；用正式內容舊技能當例子的規格情境照規格差異改：skill-learning「Skill overview lists the current job's skills and other learned skills」「Learning raises a skill by one level」「Learning rejections and their order」、job-change「Job list carries each job's skills」、public-game-data「Public job list with skills」（`SkillServiceTests`、`JobServiceTests`、`PublicEndpointsTests`）。 [after: 1.3]
- [x] 1.5 第 1 組驗收：`dotnet build` 沒有警告、`dotnet test` 全綠，跑平衡報告（`BalanceReportService`，與 `BalanceTests` 同一套參考角色），把戰士與盜賊各地點的勝率與 DPS 相對基準的變化回報給主 session；這一步先不重存基準。 [after: 1.4]

## 2. 術士

- [x] 2.1 SP 消耗的「目前值的比例（有上限）」：`percentOfCurrent`、`maximum` 照規格 skill-effects「A skill point cost can be a share of the current SP」的例子表運作（四列各一條測試、載入檢查、說明文字 `SP 目前值×10%（最多 50）`、後台紀錄）。先寫 `SkillCasterTests` 的失敗測試「430 SP 扣 43」。 [after: 1.5]
- [x] 2.2 出手調整 `DamagePerSkillPointSpent`：照規格 skill-strikes「Damage can grow with the skill points spent」的例子表與武器附帶技能的情境運作（design.md「魔力奔流期間，魔力過載照「原本會消耗的量」加傷害」的部分在 4.2 驗證）（載入檢查、說明文字 `每消耗 1 SP 傷害 +1.4%`、後台紀錄）。先寫 `WogBattleSkillTests` 的失敗測試「消耗 43 SP 時傷害 ×1.602」。 [after: 2.1]
- [x] 2.3 時機 `AfterMagicHit` 與回復的 `criticalMultiplier`：照規格 skill-effects「Skills can follow the caster's magic hits」的四個情境運作（載入檢查、說明文字開頭 `魔法命中後 `、`（暴擊時 ×2）`、後台紀錄的時機選項）。先寫 `WogBattleSkillTests` 的失敗測試「魔法命中 400 傷害回 8 SP」。做之前若需要把 `SkillCaster.CastAfterPhysicalHit` 整理成兩種時機共用的形狀，先以結構性變更單獨 commit，前後測試都綠。 [after: 2.2]
- [x] 2.4 內容：`skills.json` 加入 skill-703 魔力過載、skill-704 魔力吸收，數值照規格 tier-one-job-skills「術士 skills」的表；`job-skills.json` 的 job-7 只剩這兩招。先寫內容測試的失敗測試：每級數值、job-7 的關聯、兩個情境（魔力過載 430 SP、魔力吸收 Lv 5 暴擊）。 [after: 2.3]
- [x] 2.5 第 2 組驗收：`dotnet build` 沒有警告、`dotnet test` 全綠，跑平衡報告，把術士各地點的勝率、DPS 與每場 SP 變化回報給主 session。 [after: 2.4]

## 3. 樂手

- [x] 3.1 效果 `RestoreOverTime`：照規格 skill-effects「Restoring over rounds」與 battle-turn-flow「A round runs in a fixed order」的新步驟運作（三個情境＋「持續傷害之後才回復」的情境、載入檢查、說明文字 `每回合回復 HP 精神×30%，3 回合`、後台紀錄）。先寫 `WogBattleSkillTests` 的失敗測試「第 2 回合發動，第 3～5 回合各回 30」。 [after: 2.5]
- [x] 3.2 出手來源 `NormalAttack`：照規格 skill-strikes「Attack skill levels can define a strike」「Strike settings are checked at load」的新例子載入與檢查（沒有 `damageType`、`judgedAs`），傷害照施放者的普通攻擊計算再乘百分比（說明文字 `造成 20% 普通攻擊的傷害`、後台紀錄）。先寫 `RoundResolverTests` 或 `WogBattleSkillTests` 的失敗測試「物理傷害 100 的普通攻擊 20% 是 20」。 [after: 3.1]
- [x] 3.3 時機 `AfterNormalAttackHit`：照規格 skill-strikes「Skills can follow the caster's normal attack」的六個情境運作（暈眩照 design.md「迴響的暈眩照現有的暈眩規則」，事件照 design.md「追加出手與撐住用現有的技能事件表示」），技能事件帶 `triggerKind` `FollowUp`（戰鬥事件與 API 的技能事件多 `triggerKind` 欄位，值 null／`FollowUp`／`Endured`；`dotnet build` 重新產生 OpenAPI，`cd frontend && pnpm generate:api`）。先寫 `WogBattleSkillTests` 的失敗測試「普通攻擊命中後多一筆 FollowUp 技能事件與一筆攻擊事件」。 [after: 3.2]
- [x] 3.4 內容：`skills.json` 加入 skill-707 祝福之曲、skill-708 迴響，數值照規格 tier-one-job-skills「樂手 skills」的表（發動條件照 design.md「祝福之曲加上「HP 低於 80%」的發動條件」）；`job-skills.json` 的 job-9 只剩這兩招。先寫內容測試的失敗測試：每級數值、job-9 的關聯、三個情境（祝福之曲 Lv 1、HP 80% 以上不放、迴響 Lv 1），以及「Other jobs keep their skills」「Skills of the original game stay usable」兩個情境（舊 16 招還在 `skills.json`、學過 skill-21 的盜賊照樣能裝能用）。 [after: 3.3]
- [x] 3.5 第 3 組驗收：`dotnet build` 沒有警告、`dotnet test` 全綠，跑平衡報告，把樂手各地點的勝率與 DPS 變化回報給主 session。 [after: 3.4]

## 4. 奧義

- [x] 4.1 效果 `Endure`：照規格 skill-effects「Enduring a lethal blow」的三個情境運作（出手、持續傷害、削減目前 HP 都算；技能事件 `triggerKind` `Endured`；載入檢查、說明文字 `HP 歸零時以 1 HP 撐住（每場 1 次）`、後台紀錄）。先寫 `WogBattleSkillTests` 的失敗測試「50 HP 吃 300 傷害剩 1，第二下倒下」。 [after: 3.5]
- [x] 4.2 效果 `FreeSkillPoints`：照規格 skill-effects「Free skill point costs」的兩個情境運作（發動它的那一次照付、`percentOfCurrent` 仍算出量給 `DamagePerSkillPointSpent`；載入檢查、說明文字 `技能不消耗 SP，3 回合`、後台紀錄）。先寫 `WogBattleSkillTests` 的失敗測試「第 1、3 回合 0 SP，第 5 回合 8 SP」。 [after: 4.1]
- [x] 4.3 效果 `ActsFirst`：照規格 skill-effects「Acting first」與 battle-turn-flow 步驟 7 運作（只有一方有時不擲先攻骰；雙方都有時照舊；載入檢查、說明文字 `必定先手`、後台紀錄）。先寫 `WogBattleSkillTests` 的失敗測試「敏捷 10 對 500 仍先攻且不耗亂數」。 [after: 4.2]
- [x] 4.4 效果 `BuffAmplify`：照規格 skill-effects「Amplifying buffs」的例子表（五列各一條測試；算哪些技能照 design.md「合奏放大哪些效果」）與常駐技能不受影響的情境運作（載入檢查、說明文字 `每有一招發動中的輔助技能，增益效果 +10%`、後台紀錄）。先寫 `SkillCasterTests` 的失敗測試「一招發動中的 +20% 變 +22%」。 [after: 4.3]
- [x] 4.5 怪物同樣適用：照規格 skill-effects「The new parts work for both sides」在 `WogBattleMonsterSkillTests` 寫兩條測試（怪物撐住一次、怪物的每回合回復排在玩家之後），用 `EndlessBattle.Tests/TestContent/` 的測試怪物技能；正式的怪物內容不動。 [after: 4.4]
- [x] 4.6 內容：`skills.json` 的 skill-601 不屈、skill-602 魔力奔流、skill-603 先機、skill-604（改名合奏）改成規格 tier-one-job-skills「Mastery skills of the tier-one jobs」的內容，舊效果全部拿掉；`jobs.json` 的 `masterySkillId` 不變。先寫內容測試的失敗測試：四招的零件與四個情境（不屈一次、魔力奔流後重斬 0 SP、先機先攻、合奏讓祝福之曲回 33）。用到這四招舊效果的現有測試（包含 `tools/content-sheet` 的測試資料若引用正式內容）逐條更新並列在回報裡。 [after: 4.5]
- [x] 4.7 第 4 組驗收：`dotnet build` 沒有警告、`dotnet test` 全綠，跑平衡報告，把一階四個職業（含奧義的影響，若參考角色有裝）的數字回報給主 session。 [after: 4.6]

## 5. 後台、畫面與圖示

- [x] 5.1 後台技能紀錄來回不變：照規格 content-draft「Skill records carry the tier-one parts」，12 招經 admin API 讀出再寫回、發布後 `skills.json` 逐位元組相同；寫錯的零件在草稿寫入時被拒絕。在 `backend/EndlessBattle.Tests/Api/Admin/` 的技能測試類別先寫這兩條失敗測試；`cd admin && pnpm generate:api` 重新產生型別。 [after: 4.7]
- [ ] 5.2 後台技能表單：照規格 admin-console「The skill form edits the tier-one parts」，`admin/src/content/skills/` 的表單能設定與清除每個新零件（新時機、六種新效果各自的欄位、`whileHitPointsBelow`、`trigger`、`criticalMultiplier`、`AnyStrikeCritical`、`percentOfCurrent`／`maximum`、`DamagePerSkillPointSpent`、`NormalAttack` 時隱藏類型與判定欄位）。先寫 `SkillEffect.test.tsx`、`SkillConditionCost.test.tsx`、`SkillStrike.test.tsx`、`SkillConverter.test.ts` 的失敗測試（兩個情境＋每種新零件轉換一條）；`cd admin && pnpm check` 通過。 [after: 5.1]
- [ ] 5.3 戰鬥紀錄：照規格 adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」的例子表，`frontend/src/game/battleLog.ts` 寫出八種事件的文字，舞台不為這些事件播放施放演出。先寫 `battleLog` 測試的失敗測試「玩家的持續回復寫成 你回復 30 點 HP」，例子表每列一條；`cd frontend && pnpm check` 通過。 [after: 5.1]
- [ ] 5.4 試算表工具：`cd tools/content-sheet && pnpm cli export` 再 `pnpm cli import` 後 `backend/content/skills.json`、`job-skills.json` 不變（新零件的欄位能來回）；不能來回時補上欄位對應與一條測試；`cd tools/content-sheet && pnpm check` 通過。 [after: 4.7]
- [ ] 5.5 技能圖示的匯入規格：照規格 content-assets「Content image categories and output specifications」改過的 `skills` 列（128×128、置中裁切填滿、不透明），`tools/assets/src/process.ts` 的設定與處理方式跟著改，`docs/art/README.md` 技能圖示那一列更新。先寫 `tools/assets` 的失敗測試「360×360 不透明方圖匯入 skills 得到 128×128 不透明」；`cd tools/assets && pnpm check` 通過。 [after: 4.7]
- [ ] 5.6 技能框改成圓角方框：照規格 character-screen「Skill icons sit in rounded square frames」與 design.md「技能框改成圓角方框」「Design Source」的變數、尺寸表與狀態，六個地方（角色頁技能卡、學會技能彈窗、職業頁、冒險技能列、技能欄位卡、背包）換成 CSS 方框；冒險技能列與技能欄位卡照規格 adventure-screen 改過的「Skill rail」「Skill slot sheet」「Mastery skills in the skill slot sheet and the skill rail」改成放圖示、名稱放 aria-label 與 tooltip；刪掉兩張舊圓框圖與它們的預載、測試、README 那一列。行為測試先寫失敗測試「技能列的欄位以技能名稱為 accessible name、空欄位讀作 空」並更新原本斷言前兩字的測試；樣式不寫測試，由主 session 實機看 390×624 與 390×780；`cd frontend && pnpm check` 通過（`theme.test.ts` 仍綠）。 [after: 5.3]
- [ ] 5.7 匯入技能圖示：來源圖在 `.design-work/out/skill-codex/skill-<技能編號>.png`（design.md「圖示」），用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 逐張匯入 skill-701～708 與 skill-601～604；驗證 `pnpm cli missing skills` 的缺圖清單沒有這 12 個編號（規格 tier-one-job-skills「The twelve skills have icons」）。上傳需要 repo 根目錄的 `.env.r2`；沒有或上傳失敗時這一項保持未完成並回報，不要印出金鑰檔內容。 [after: 5.5]

## 6. 收尾

- [ ] 6.1 重存平衡基準：四組內容都進去後重算並存 `backend/balance-baseline/report.json`（用後台平衡報告現有的基準儲存，`AdminBalanceEndpointsTests`／`FileBalanceBaselineStoreTests` 涵蓋的那條路），`BalanceTests` 通過；把新舊基準的差異摘要回報給主 session。 [after: 5.2] [after: 5.4] [after: 5.6]
- [ ] 6.2 `./scripts/check.sh` exit code 0（背景執行時不接 `; echo`）。 [after: 6.1]
