## 1. 內容定義等級獎勵與奧義（expand；design「等級獎勵用跟職業補正同一組目標與種類」「奧義是技能內容裡的一般技能，由職業的 `masterySkillId` 指過去」）

- [x] 1.1 職業內容帶五個等級獎勵（規格 job-mastery-rewards「Jobs define five level bonuses and an optional mastery skill」例子表前五列）：`JobDefinition` 加 `ProficiencyLevelBonuses`（沿用 `JobBonus` 型別），`JsonGameContent` 讀 `proficiencyLevelBonuses` 並檢查（剛好五筆、值不為 0、百分比不低於 −100、目標認得；同一職業可重複目標——跟 `bonuses` 的「目標不能重複」不同，檢查寫在 Domain 一處供載入與後台共用）。每列一條載入失敗測試（訊息含職業 id）。`backend/content/jobs.json` 與 `EndlessBattle.Tests/TestContent/jobs.json` 的職業照 design「暫定的等級獎勵與奧義」表填每級獎勵（測試內容另加一個五級目標與種類不同的職業，給規格例子表「levels reached per job」第四列用）。測試 `Load_OfficialJobsCarryLevelBonuses`（戰士五筆 `Strength` `Flat` 10）。這一步還沒有任何計算用到它，行為不變。
- [x] 1.2 [after: 1.1] 職業內容帶奧義技能（同一條需求例子表後六列）：`JobDefinition` 加 `MasterySkillId`（可為 null），載入時檢查技能存在、剛好一級、金幣與技能點花費為 0、不在 `job-skills.json`、沒有被另一個職業指到；每列一條載入失敗測試。`backend/content/skills.json` 新增 12 個奧義技能（先確認 `skill-601`～`skill-612` 沒被用掉；名稱、欄位種類、效果照 design 的表，主動奧義的機率、SP、冷卻、倍率比照該職業最高階主動技能滿級那一列，填的數字列在回報裡），`jobs.json` 12 個職業填 `masterySkillId`；測試內容加兩個奧義（一主動一被動）。測試 `Load_OfficialJobsCarryMasterySkills`（12 個職業都有、戰士的是被動、都只有一級）。
- [x] 1.3 [after: 1.2] 後台職業紀錄帶兩個新欄位（規格 content-draft「Job records carry level bonuses and the mastery skill」三個情境）：`JobRecord`、`JobCodec` 加 `proficiencyLevelBonuses`、`masterySkillId`；存檔時用 1.1、1.2 的 Domain 檢查對草稿的技能與 job-skills 判斷，違反回 400 與欄位名、不寫草稿。先寫 API 測試 `GetJob_CarriesLevelBonusesAndMasterySkill`、`PutJob_FourLevelBonusesAreRefused`、`PutJob_MasterySkillTaughtByAJobIsRefused`。`dotnet build` 更新 admin 的 OpenAPI，`cd admin && pnpm generate:api`。

## 2. 等級獎勵疊加進數值（design「固定值先加、百分比相加後一起乘」「等級獎勵與奧義都由熟練度點數算出來，不另存」）

- [x] 2.1 [after: 1.1] 結構性（行為不變）：`DerivedStats.From`、`EquipmentRules.CanEquip`、`EquipmentBonusCalculator.InactiveReasons` 與 `JobBonusRules` 的入口改成接受「現職補正＋一份已達到的等級獎勵清單」，所有呼叫點先傳空清單；全部既有測試不改斷言通過。單獨一個 ♻️ refactor commit。
- [x] 2.2 [after: 2.1] 已達到的等級獎勵怎麼取（規格 job-mastery-rewards「Reached level bonuses of every job apply permanently」例子表「levels reached per job」四列）：Domain 新增由「角色各職業的熟練度點數＋職業內容」算出已達到獎勵清單的計算（每個職業取前 n 筆，n 用 `ProficiencyLevel.Of`）。先寫失敗測試 `ReachedLevelBonuses_FollowTheTable`。
- [x] 2.3 [after: 2.1] 合併規則（規格 job-bonuses「Job bonuses adjust stats, ratings and armor」新例子表「flat values are added before the summed percent」七列）：同一目標的固定值相加後先加、百分比相加後套一次。先寫失敗測試（每列一個 `[Theory]` 資料），再改 `JobBonusRules`；該需求原有的例子與「Another job's bonuses do not apply」測試維持通過。
- [x] 2.4 [after: 2.2, 2.3] 接上實際的熟練度（規格 job-mastery-rewards 情境「A bonus stays after changing job」「A character with no proficiency level」、API 需求的「stats … SHALL include the reached level bonuses」）：所有呼叫點改傳角色真正的已達到獎勵——角色回應（`CharacterEndpoints.ToResponse` 與其他回角色的 endpoint）、冒險結算與戰鬥（`AdventureService`、`CombatBridge`）、背包與裝備（穿脫、失效判定、鑲嵌、商店預覽等用到 `DerivedStats` 或 `CanEquip` 的服務）。先寫 API 測試（Testcontainers）`Me_StatsIncludeReachedLevelBonuses`（戰士 Lv 3 的術士，力量比沒有熟練度時多 30）與 `Equip_LevelBonusLetsACharacterMeetARequirement`（自己力量 46、戰士 Lv 1，能穿需要力量 50 的武器）。平衡報告的參考角色維持傳空清單（design「平衡報告不套等級獎勵」），加一條測試釘住報告數字不受等級獎勵內容影響。
- [x] 2.5 [after: 2.4] 轉職的能力條件改看調整後的能力（規格 job-change「Job change conditions」三個新情境；design「能力條件一律看調整後的能力值」）：先改 Domain 測試（`JobChange.Evaluate` 收調整後能力，或收算好的 `DerivedStats`），再加 API 測試 `ChangeJob_EquipmentAndLevelBonusesCountTowardStats`（46＋10＋5 過 60）、`ChangeJob_BelowWithoutTheRing`（`STAT_TOO_LOW:strength`）、`ChangeJob_StaysAfterStatsFall`。`GET /api/jobs` 的 `statRequirements[].met` 與 `eligible` 用同一個數字（加一條 API 測試）。`JobChange.cs` 裡「與 WOG 一致：比的是未含加成的 Base 能力值」的註解改掉。

## 3. 奧義可以裝、可以用（design「奧義是技能內容裡的一般技能…」）

- [x] 3.1 [after: 1.2, 2.2] 裝進技能欄與戰鬥取用（規格 job-mastery-rewards「A job at proficiency level 5 grants its mastery skill」前三個情境）：`SkillLoadout.Validate` 與 `SkillLoadout.ForBattle` 把已練滿職業的奧義視為已學 Lv 1；沒練滿回 `NOT_LEARNED`；欄位種類檢查照舊。先寫 Domain 測試，再寫 API 測試 `Slots_AcceptAMasteredMasterySkillInAnotherJob`（50,000 點戰士、現職術士、放欄 4 → 200）、`Slots_RefuseAnUnmasteredMasterySkill`（49,999 點 → 400 `NOT_LEARNED`、欄位不變），以及一條 in-memory 的冒險測試證明裝著的奧義在戰鬥中生效（用測試內容的被動奧義，比較有裝與沒裝的結算差異）。
- [x] 3.2 [after: 1.2] 奧義不能用學的（同一條需求情境「Learning a mastery skill」）：API 測試 `Learn_MasterySkillIsRefused`（400 `WRONG_JOB`，金幣、技能點、已學技能不變）；先確認 `SkillLearning.Evaluate` 對沒有 job-skills 列的技能現在回什麼，已經是 `WRONG_JOB` 就只補測試。

## 4. API 回報（規格 job-mastery-rewards「APIs report level bonuses and mastery skills」、skill-learning「Skill overview includes mastered mastery skills」）

- [x] 4.1 [after: 2.2, 1.2] （規格 job-mastery-rewards「APIs report level bonuses and mastery skills」）`GET /api/jobs` 加 `proficiencyLevelBonuses`（`level`、`target`、`kind`、`value`、`reached`）與 `masterySkill`（`id`、`name`、`slotType`、`timing`、`description`、`icon`、`rows`、`mastered`，沒有時 null）。API 測試 `Jobs_ReportLevelBonusesWithReached`（Lv 2：前兩筆 true）、`Jobs_ReportTheMasterySkill`（49,999 點 false、50,000 點 true）。
- [x] 4.2 [after: 2.4] 能力明細的 API（規格 job-mastery-rewards「Stat breakdown reports how every value is built」；design「能力頁只顯示總數，明細另開一頁並由專屬 API 提供」）：新增 `GET /api/characters/me/stat-breakdown`，回 `values` 14 筆（`target`、`fromStat`、`base`、`equipment`、`jobFlat`、`proficiencyFlat`、`jobPercent`、`proficiencyPercent`、`value`）與 `physicalDamage`、`magicDamage`（null 或 `terms`、`baseDamage`、`multiplier`、`equipmentAttack`、`maximum`、`stability`、`minimum`）。中間值由 Domain 產生，並且跟 `DerivedStats` 用同一套計算（先做一個結構性步驟讓 `JobBonusRules`／`CombatFormulas.Damage` 能交出中間值，既有測試不改斷言通過；不得另寫一份算式）。先寫 Domain 測試（規格兩個傷害例子、力量 340＋21＋30 ×110%＝430、命中 `fromStat` agility），再寫 API 測試 `StatBreakdown_MatchesTheCharacterResponse`（14 個 `value` 與兩個 `maximum` 等於 `GET /api/characters/me` 的對應數字，用一個有裝備、有職業補正、有熟練度獎勵的角色）、`StatBreakdown_WithoutACharacter`。原本的 `proficiencyBonuses` 合計欄位取消（已經做了就移除）。
- [x] 4.3 [after: 3.1] 技能總覽列出已會的奧義（規格 skill-learning「Skill overview includes mastered mastery skills」兩個情境）：`jobs` 裡該職業的 `skills` 最後一筆、`mastery` true；其他技能 `mastery` false；練滿但沒學過該職業任何技能的職業也要有一筆 `jobs`。API 測試 `Skills_ListAMasteredMasterySkillLast`、`Skills_OmitAnUnmasteredMasterySkill`。
- [x] 4.4 [after: 4.1, 4.2, 4.3] `dotnet build` 產生新的 OpenAPI、`cd frontend && pnpm generate:api`；前端轉換層（`frontend/src/game/skillData.ts` 與角色資料的 Converter）讀進新欄位成 VO，vitest 各一條。這一步畫面還不顯示新資料，但 `frontend/src/game/skills.ts` 的 `slotSheet` 候選清單要包含總覽裡的奧義（vitest `SlotSheet_OffersAMasteredMasterySkill`），讓冒險頁的技能欄選單能裝上。

## 5. 後台與試算表

- [x] 5.1 [after: 1.3] 後台職業表單（規格 admin-console「The job form edits level bonuses and the mastery skill」兩個情境）：五列等級獎勵（Lv 1～Lv 5，目標、種類、數值，標籤沿用職業補正輸入的）、奧義技能下拉（含空選項）；API 拒絕時錯誤顯示在對應欄位。vitest `JobForm_SavesLevelBonuses`、`JobForm_ClearsTheMasterySkill`。
- [x] 5.2 [after: 1.2] `tools/content-sheet`：`proficiencyLevelBonuses`、`masterySkillId` 匯出再匯入後 `jobs.json` 逐字不變，新增的奧義技能在技能工作表來回也不變；vitest 一條涵蓋這兩個欄位，並實際執行 `pnpm cli export` 再 `pnpm cli import` 後 `git diff backend/content` 沒有差異。

## 6. 遊戲畫面（Design Source：EBO 新比例畫面 v135，數值表 `.spectra/design-cache/job-mastery-rewards/design-job-mastery-rewards-v135.md`；色碼一律換成 `theme.css` 變數；樣式不寫測試，文字與資料對應寫測試）

- [x] 6.1 [after: 4.4] 職業詳情的熟練度獎勵與奧義卡（規格 character-screen「Job detail shows proficiency rewards and the mastery skill」三個情境與例子表「cell text」；數值表 §1）：`frontend/src/game/jobPages.ts` 產出五格（Lv、名稱、值、是否達到；名稱沿用職業補正的名稱，超過四個字折成四＋二）與奧義卡（名稱、主動／被動、狀態文字、說明、rows、是否習得）的 VO，先寫 vitest（例子表四列、Lv 3 of 5、練滿、沒有奧義）；再做 UI：位置在「成長與補正」與「職業技能」之間、小標「熟練度獎勵」，奧義卡不能展開。
- [x] 6.2 [after: 4.2, 4.4] 能力頁的「明細」入口與能力明細頁（規格 character-screen「Abilities page」新情境、「Stat detail page」的情境與兩個例子表；design「能力頁只顯示總數…」；數值表 §2、§2b）：`frontend/src/game/` 新增把 stat-breakdown 回應轉成「每列的名稱、結果、帳目各行文字」的純函式（前端不重算數值，只組字串：千分位、正負號用「−」、最多一位小數、哪些行要出現、負小計的算式寫法），vitest 逐列涵蓋例子表「which lines a row shows」六列與「damage lines」四列；API client 與 Converter 讀新 endpoint。UI：兩顆「明細」鈕（能力那顆開在頂、戰鬥數值那顆捲到該段）、明細頁從右滑入、列可同時展開多個、進頁時全部收著、讀取與失敗沿用角色頁共用的做法；Testing Library 測「按戰鬥數值的明細 → 明細頁出現且每列收著」「點力量 → 出現例子的六行」。動畫時長放 `src/motion/timings.ts`。傷害帳目（§2b）使用者尚未單獨確認版面，排在這一項的最後做；主 session 若通知要改再調整。
- [x] 6.3 [after: 4.4] 技能頁的奧義卡（規格 character-screen「Mastery skills on the skills page」；數值表 §3）：`mastery` true 的技能排在該職業最後、等級位置換成「奧義」章、展開只有一欄且沒有升級列；職業列的「已學 N / M 招」不算奧義。vitest 涵蓋 VO（計數不含奧義、沒有 next）與 UI（沒有升級鈕）。
- [x] 6.4 [after: 4.4] 冒險頁技能欄選單與技能列（規格 adventure-screen「Mastery skills in the skill slot sheet and the skill rail」；數值表 §4）：選單裡奧義在所屬職業那組最後、「Lv n/m」的位置換成「奧義」章、圓章加金圈；技能列裝著奧義的那格加金圈、提示寫「<名稱> 奧義」。vitest 涵蓋 `slotSheet` 的候選資料（`mastery` 旗標、順序）與提示文字。
- [x] 6.5 [after: 6.1, 6.2, 6.3, 6.4] 實機確認（624 與 780 高，逐格看畫面並截圖放共享筆記資料夾）：用本機測試帳號把熟練度設成「某職業 Lv 3」「某職業 Lv Max」「兩個職業各有等級」三種狀態，確認職業詳情五格與奧義卡、能力頁總數與明細頁每一列的結果相同、明細頁帳目的最後一行等於列上的結果（至少力量、物理護甲、物理傷害、一個戰鬥值）、技能頁與冒險頁能把練滿職業的奧義裝進欄位並在戰鬥中看到它發動或生效。

## 7. 收尾

- [x] 7.1 [after: 5.1, 5.2, 6.5] `./scripts/check.sh` exit 0；確認沒有任何等級獎勵的角色數值與變更前相同（2.1 的既有測試）；回報主動奧義填的暫定數字、沒有實機看過的畫面，以及 `develop` 沒有 push。

## 8. 審查後的修正

- [x] 8.1 背包回應帶出已達到的熟練度獎勵，前端的能力、需求與失效提醒照後端同一套規則計入（需求「Inventory reports the reached level bonuses」；b4a05ce）；轉職條件顯示調整後的能力（7c20de5）
- [x] 8.2 明細 API 補上 `subtotal`、`floored` 與傷害各項的 `product`，明細頁不再自己計算，被壓到 0 時多一行「最低 0」（需求「Stat breakdown reports how every value is built」「Stat detail page」；570d270、8a04b8d）
