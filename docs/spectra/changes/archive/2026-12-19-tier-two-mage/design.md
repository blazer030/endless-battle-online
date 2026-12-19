## Context

現況（2026-12-15 讀內容與程式確認；2026-12-19 祈禱師（tier-two-priest，commit d92bda6b..4260928d）、吟遊詩人（tier-two-bard，commit 4260928d..ecda66b3）封存後逐項重對過內容檔、程式與測試）：

- job-12 叫魔導師，二階，轉職條件是術士熟練度 Lv 3。`job-skills.json` 掛八招原版技能：skill-165 魔法連擊、skill-171 魔力吸收、skill-176 弱化詛咒、skill-183 魔力爆發、skill-340 精靈之力、skill-374 燃燒魔力、skill-404 瘟疫的微笑、skill-474 煉獄。這八招沒有別的職業在教。怪物技能（`monster-skills.json`）用到其中七招（skill-474 沒有）；武器（`items.json` 的 `weaponSkill`）用到 skill-176 與 skill-340 各三件。
- 奧義 skill-607 叫隕星：主動攻擊、1 級，內容是暫代的（冷卻 4、SP 364、依智力追加魔法傷害）。怪物、道具、任務都沒有用到它；圖示清單裡沒有它的圖。
- 技能零件（`SkillParts.cs`、`SkillStrike.cs`、`RoundResolver.cs`）已經有：
  - 出手清單，每筆有下數（`hits`）、調整、命中後效果；一筆可以等前面全部命中才打（`when` 只有 `AllPreviousStrikesHit` 一個值，劍士的十字斬在用）。
  - 攻擊技能同一級、作用在自己身上的能力增減（`rounds` 1）只算在那一次出手（規格 battle-turn-flow；刺客的要害狙擊用它降自己的命中值）。
  - 常駐、自己的戰鬥值百分比增減與暴擊傷害點數增減（`MagicCriticalRating`、`MagicCriticalDamage` 都在 `SkillStat` 裡；2026-12-15 數到正式內容有 31 筆常駐、自己的戰鬥值或暴擊傷害增減，之後沒有重數）。
  - `DamageReduction` 可以只減魔法傷害；自己的 `MagicArmor` 百分比增減。
  - `ResetCooldown`（等出手打完、條件成立時這次不進冷卻），等出手的條件有 `AnyStrikeCritical`。
- 沒有的：等前面「全部暴擊」的出手條件；受到傷害時換一種護甲算；把傷害改扣 SP；延後幾回合才打的出手；照比例縮短冷卻。一下攻擊的結算順序是護甲 → 魔法抵抗（只有魔法類型）→ 減傷 → 單次傷害上限，護甲照那一份的類型取（`RoundResolver.Part`）。
- 戰鬥中三方（主角、寵物、怪物）各有自己的 SP（`WogBattle` 的 `Fighter.ManaPoints`）。攻擊事件沒有 SP 的欄位；技能事件有 `OpponentManaPointsLoss`。觸發的技能事件有 `triggerKind`（`SkillTriggerKind`：`FollowUp`、`Endured`、`Reflected`、`Executed`、`Rescued`、`Amplified`；後兩個是祈禱師、吟遊詩人加的）。
- 回合開頭的結算（規格 battle-turn-flow 第 2 步，這一條主規格沒有被祈禱師、吟遊詩人改過）：持續傷害，再來每回合回復（含祈禱師加的常駐回復，記在當下的時間、不推進時鐘），然後三方的 `ExpireAtRoundStart`；沒有延遲出手。
- 任務：mission-328「時光之流，真理之鑰(1)」要求 job-12 與 skill-404 Lv 1（前置 mission-317）；mission-329 的前置是 mission-328，mission-330 的前置是 mission-329。monster-479、monster-480 的 `missionId` 是 mission-329，monster-481 的是 mission-330；三隻在 `encounters.json` 各 4 列（共 12 列），在 `monster-skills.json` 是 3、3、2 列（共 8 列）。沒有別的任務以 mission-330 為前置。mission-328 要打的 monster-163 沒有 `missionId`，是一般的怪。mission-244、245（魔導師修煉）只要求 job-12、沒有技能條件。2026-12-19 重對：以上列數都沒有變；帶 `requiredSkill` 的正式任務只剩 mission-328 與 mission-337（skill-267 Lv 2）。
- **內容數量**（2026-12-19 用腳本數 `backend/content`，並對過測試裡的期望值）：技能 111、任務 323（其中一般任務 315、每日 8）、怪物 455（其中任務怪 100）、遭遇 836 列、怪物技能 649 列、職業技能關聯 41 列。這份做完後預期：技能 114（新增 skill-741～743，skill-607 是改寫）、任務 320（一般 312）、怪物 452（任務怪 97）、遭遇 824、怪物技能 641、關聯 36（job-12 的 8 列換成 3 列）。有出手清單的正式技能現在是 9 招（skill-701、703、705、708、711、721、731、751、771），做完後多 skill-607 與 skill-741 共 11 招。
- mission-330 的報酬 item-3265「時空碎片」沒有別的來源（怪物掉落、商店、其他任務都沒有），recipe-178（做出 item-3272「黃昏權杖．滅」，前置 mission-317）要用它當材料。
- 主規格裡拿魔導師舊技能當職業技能例子的有三條：skill-learning「Learning rejections and their order」、public-game-data「Public job list with skills」、job-change「Job list carries each job's skills」，都是「魔導師學魔力爆發（skill-183，前置魔法連擊 skill-165 Lv 3）」（騎士那次改過來的）；對應的測試是 `SkillServiceTests.RejectionRows` 的一列、`PublicEndpointsTests` 與 `JobServiceTests` 各一段，都載入正式內容，job-12 一拿掉 skill-183 就會失敗。測試內容（`backend/EndlessBattle.Tests/TestContent`）裡有一招帶前置的技能：測試劍士（`berserker`）教狂暴爆氣（`advanced-burst`，前置爆氣 `burst` Lv 3，最高 5 級，Lv 1 學費 500）。其他提到這些舊技能的規格（skill-effects、monster-skills、battle-turn-flow）講的是技能本身或怪物，技能還在，不用改。2026-12-19 重對：三條主規格與三處測試（`SkillServiceTests.RejectionRows` 的 `skill-183` 那一列、`PublicEndpointsTests` 與 `JobServiceTests` 驗 job-12 的 skill-183）都還是魔導師的例子；public-game-data 那一條的 job-10 已由祈禱師改成劍士，重併時保留。
- **祈禱師、吟遊詩人加進戰鬥與後台的東西**（2026-12-19 讀程式確認；這份的新零件要接在它們上面）：
  - 低血回復（`Rescue`）的檢查點：`WogBattle` 用 `rescueDue` 記下這次受到大於 0 傷害的一方（`AfterDamage` 裡加入），在每一下的斬殺與反射之後、命中後效果（`StrikeLanded`）之前、每一招技能結算並記事件之後、每一跳持續傷害之後各呼叫一次 `Rescue(atSeconds)`；被反射打中的一方在每一個反射的傷害之後就先檢查（`RescueReflected`）。一下打中之後的順序是：傷害 → 攻擊事件 → 斬殺 → 反射（逐個，被打的一方逐個檢查低血回復）→ 低血回復 → 命中後效果。
  - 常駐的 `RestoreOverTime`（`rounds` 0、`percentOfMaximum`）與 `whileBuffed`；「身上有增益」是 `SkillCaster.IsBuffed`／`BuffsCompanion`，只看有發動條件的技能裡正在生效的正值能力增減（對自己或我方）、`DamageReduction`、`RestoreOverTime`、`Reflect`，常駐技能不算。
  - `Cleanse`（解除對手掛在自己身上的暈眩、持續傷害、負值能力增減）、`CastAmplify`（施放有發動條件的輔助技能時擲一次，放大那一次的正值能力增減、`DamageReduction` 的百分比、每回合回復）與既有的 `BuffAmplify`（合奏）放大同一批值。
  - `SkillTarget` 現在有三個值（`Caster`、`Opponent`、`OwnSide`）；`SkillCaster.SelfOrOpponent` 是遇到沒定義的值會丟例外的 switch。這份不加對象，新效果也沒有 `target` 欄位。
  - 沉默機率的加成（`chanceBonus`）在擲沉默時讀對手的目前與最大 HP；延遲出手的 `onHit` 若帶沉默，讀的是落下那一下、低血回復之後的 HP（照現有 `StrikeLanded` 的順序）。
  - `SkillPartRules`（在 `EndlessBattle.Domain/Skills/SkillParts.cs`）的 `LevelPartsProblem(level, role)` 檢查串現在是：`EffectChanceProblem` → `StatChangeAmountProblem` → `RestoreAmountProblem` → `PriestPartsProblem` → `BardPartsProblem` → `HealthPointThresholdProblem` → `TriggerProblem` → `ResetCooldownProblem` → `ReduceCooldownProblem` → `ExtensionProblem` → `RestoreOverTimeProblem` → `FreeSkillPointsProblem` → `ReflectProblem` → `AlwaysOnEffectProblem` → `OpeningRoundsProblem` → `AssassinEffectProblem`。出手的規則在 `FindStrikeProblem(role, timing, levels)`，每一級只帶（級數、出手清單、有沒有 `MultiHit`、有沒有帶 `when` 的效果），沒有冷卻、也沒有 `strikeDelayRounds`。後台存草稿（`SkillPartsCheck`、`SkillStrikeCheck`）與預覽（`SkillPreviewText.Of`）只呼叫這兩個；`RoleProblem` 只在整份內容載入時跑。
  - 後台技能紀錄（`SkillRecord.cs`）效果種類的 `JsonDerivedType` 清單現在到 `Cleanse`、`Rescue`、`CastAmplify`；`SkillEffectRecord` 基底帶可省略的 `when`；`ResetCooldownEffectRecord` 沒有自己的欄位；`SkillLevelRecord` 有 `Cooldown` 與可省略的 `Strikes`，`SkillStrikeRecord.When` 直接用 Domain 的 `StrikeWhen`（列舉加值會改到 admin 的 OpenAPI）。`SkillEffectRecordConversion.ToLevel` 會帶冷卻、條件、效果與出手（消耗留空）。
  - 前端：`battleEvents.ts` 的 `skillTriggerKinds` 到 `Amplified`；`battleLog.ts` 玩家與怪物／寵物兩個分支各有 `Rescued`、`Amplified` 的句子，`lasting` 與 `Reflected` 的分支提早 return、不寫失去 SP 那一句（其他技能事件已經會寫 `<對象>失去 N 點 SP。`）；`stageModel.ts` 只在主角自己的技能事件用 `manaPointsAfter` 更新 SP。
  - 舊職業名：job-10 劍士、job-13 祈禱師、job-16 吟遊詩人都已改完（內容、`jobTexts.ts`、測試假資料、主規格的兩張職業表）。job-12 的名稱不變（`jobs.json` 是魔導師、`jobTexts.ts` 是 Archmage／「鑽研高階魔法的魔導師。」），這份沒有要改的舊名。
  - 會被這份的內容弄紅、原本沒列的既有測試（2026-12-19 找到）：`AdminSkillTests.Skills_SaveJobsWithTheSkill` 拿 skill-474 把職業從 job-12 改成 job-13、斷言 `job-skills.json` 恰好一列不同（job-12 不教 skill-474 之後變成多一列）；`OfficialSkillTests.NewSkillIds`（601～606、701～708、711～713、721～723、731～733、751～753、771～773）不含 skill-607 與 741～743，改寫後的隕星（冷卻 10、只有 `ShortenCooldown`）不合「暫定類型與冷卻」的規則；`Support/CustomContent.cs` 的 `NewSkillIds` 不含 741～743（`OfficialSkillValueNamesTests` 的匯入技能數 76 靠它）；`JsonGameContentTests.Only_the_new_skills_have_strikes` 的 9 招名單；`OfficialContentSnapshotTests` 的怪物數 455、任務數 323；`AdminMissionTests` 的任務數 323。

技能表的數字來自機制成品（`.design-work/work/mechanics/skilldata.py`），是 Claude 擬的示意值，沒有模擬過；學習金額沿用劍士、騎士、刺客那一套。全部都可以在後台改。

## Goals / Non-Goals

**Goals:**

- job-12 教魔法連擊、魔力盾、專注，練滿拿到新的隕星；戰鬥中照說明生效。
- 五個新機制（等前面全部暴擊的出手、改用另一種護甲、傷害改扣 SP、延遲出手、縮短冷卻）做成通用零件，玩家、怪物、寵物（帶原怪物的技能）都能用，後台可以編輯，技能說明文字會描述。

**Non-Goals:**

- 其他二階職業與它們的技能不動（各自的提案）。
- 魔導師的成長、補正、權重、轉職條件、熟練度不調；數值平衡等怪物重調後一起看。
- 不換立繪與戰鬥圖：job-12 的立繪、圖示、背景維持現有的圖。
- 不刪舊技能、不清存檔、沒有資料表變更：學過魔導師舊技能的角色照樣能用、能升級。
- 學技能與升級的方式不動。
- 不改任何畫面的版面，不做新的戰鬥動畫（隕星落下照現有追加出手的方式播放）。
- 不在怪物內容裡使用新零件（移除三隻任務怪以外不動怪物）。
- 三階奧術師的「魔力殘響」（照消耗的 SP 落下魔法）不在這次；被打掉的 SP 算不算「消耗 SP」到那時再定。
- 暈眩、沉默等異常狀態的規則不動。

## Decisions

### 技能編號

| 編號 | 技能 | 欄位 | 類型 | 最高等級 |
| --- | --- | --- | --- | --- |
| skill-741 | 魔法連擊 | 主動 | 攻擊 | 10 |
| skill-742 | 魔力盾 | 主動 | 輔助 | 10 |
| skill-743 | 專注 | 被動 | 輔助（常駐） | 5 |
| skill-607 | 隕星 | 主動 | 攻擊 | 1 |

照劍士定的規則：二階每個職業留 10 個編號，劍士 711～、騎士 721～、刺客 731～，魔導師用 741～749。新的魔法連擊（skill-741）和舊的魔法連擊（skill-165）同名、是兩招不同的技能；舊的留在內容裡給怪物用（和騎士的反擊相同）。奧義沿用 `jobs.json` 已經指向的 skill-607，名稱不變、內容整個換掉。

### 舊的八招只從職業拿掉

和劍士、騎士、刺客相同：`job-skills.json` 裡 job-12 的八筆換成三筆新的，`skills.json` 不刪舊技能。不需要 migration。skill-474 煉獄拿掉之後沒有怪物、武器、任務在用，照樣留著（學過的角色還能用）。

### mission-328、329、330 與 monster-479、480、481 移出內容

job-12 不再教瘟疫的微笑（skill-404）之後，mission-328 要求的技能沒有任何職業教。照使用者 2026-12-13 對 mission-318、319（「相關的任務都先移掉」）與 2026-12-14 對騎士、刺客同類任務的決定處理：

| 移除 | 名稱 | 原因 |
| --- | --- | --- |
| mission-328 | 時光之流，真理之鑰(1) | 要求 skill-404 Lv 1，瘟疫的微笑不再有職業教 |
| mission-329 | 時光之流，真理之鑰(2) | 前置是 mission-328 |
| mission-330 | 時光之流，真理之鑰(3) | 前置是 mission-329 |
| monster-479 | 高塔陷阱 | 只為 mission-329 存在，連同它的 4 列遭遇與 3 列怪物技能 |
| monster-480 | 時空守衛 | 只為 mission-329 存在，連同它的 4 列遭遇與 3 列怪物技能 |
| monster-481 | 未來的幻影 | 只為 mission-330 存在，連同它的 4 列遭遇與 2 列怪物技能 |

存檔裡指到這三個任務的紀錄不刪、不寫 migration（任務板與擊殺計數本來就略過內容裡沒有的任務）。mission-244、245 留著（標題寫著舊技能的名字，這次不改字）。monster-163 留著。這三隻任務怪不是寵物、任務也不交寵物，沒有刺客那次「存檔裡有這個物種的寵物」的問題。

item-3265「時空碎片」與 recipe-178 留在內容裡不動（Claude 的決定）：mission-330 移掉之後 item-3265 沒有來源，recipe-178 暫時做不出來；已經拿到 item-3265 的存檔不受影響。要不要連配方一起移掉、或另外給來源，列在 Open Questions 由使用者決定。

### 實作順序與規格例子改用測試內容

主對話定的實作順序：tier-two-priest → tier-two-bard → tier-two-mage → 其餘。祈禱師、吟遊詩人都已封存（2026-12-18）：job-13 不教星芒、job-16 不教舊的七招；2026-12-19 數過，正式內容還教帶前置技能的職業只剩 job-12 自己與 job-15 武術家，武術家之後也會換掉。所以三條拿「魔導師學魔力爆發」當例子的規格不再借任何正式職業的舊技能，改用測試內容裡的「測試劍士（`berserker`）學狂暴爆氣（`advanced-burst`，前置爆氣 `burst` Lv 3，最高 5 級）」：

- skill-learning「Learning rejections and their order」：那一列註明用測試內容；表上其他列照舊用正式內容。
- public-game-data「Public job list with skills」：正式內容的例子只留戰士；帶前置的技能另外一個例子，用測試內容。
- job-change「Job list carries each job's skills」：戰士的情境拿掉魔導師那半句；帶前置的技能另外一個情境，用測試內容。

測試跟著改成載入測試內容（三個測試檔本來就各有測試內容的 service／factory）。這一項和魔導師的內容無關，現在的內容就做得了，所以抽成獨立任務排在換內容之前，換內容那一項做完時不會留下紅的測試。

**重併紀錄（2026-12-19）**：這份的 MODIFIED 原本以 commit 39247113 的主規格為底。祈禱師、吟遊詩人封存後（主規格在 commit ecda66b3），每一條以當下主規格的全文為底、套上這份原本相對於舊主規格的改動，逐條比對過「重併後和現在主規格的差異」只剩這份自己的改動：

- 主規格有變、兩邊都留的 4 條：
  - adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」：保留 `Rescued`、`Amplified`、沉默那一句與它們的句子和情境（A rescue after enduring、兩個不佔時間的回復、The player silences the monster、An amplified cast…），再加 `Delayed`；`triggerKind` 的清單是 `FollowUp`、`Endured`、`Reflected`、`Executed`、`Rescued`、`Amplified`、`Delayed`。
  - missions「Completing a mission」：移除清單在 mission-331～333／monster-483、mission-334～336／monster-485 後面接 mission-328～330 與 monster-479、480、481。
  - wog-content-import「Missions, monsters and recipes use the extended rules」：例外的任務怪是 monster-473、475、476、479、480、481、483、485 八隻（七個任務的任務怪）；保留「忙碌的一天」「希望之歌．狂氣之舞」兩個情境；技能條件的例子照主規格現在的 mission-337／skill-267 Lv 2（沒有把舊的 mission-334 抄回去）；這份自己的情境改名成「The 時光之流，真理之鑰 missions and their monsters are left out」，寫法比照另外兩個。
  - public-game-data「Public job list with skills」：保留 job-10（劍士）。
- 主規格沒有變、差異和原本相同的 4 條：battle-turn-flow「A round runs in a fixed order」、job-change「Job list carries each job's skills」、skill-learning「Learning rejections and their order」、skill-strikes「A strike entry can wait for the earlier entries」。
- 新加 1 條 MODIFIED：skill-strikes「Attack skill levels can define a strike」。它的情境「Only the new skills have strikes」現在列 9 招，這份的 skill-607（改寫後有出手）與 skill-741 要接上去，原提案漏了；以現在主規格的全文為底，只改名單那一行（11 招，照編號字串排序）。
- ADDED 的條文和主規格現有條文沒有同名的。bard 改過的 skill-strikes「A strike replaces the normal attack of that action」（只換了職業名）與 pet-combat「Effects stay with the combatant they belong to」（多了 `OwnSide` 的例外）對照過：延遲出手的「不打出手清單、改打普通攻擊」與「效果屬於持有者」兩句都仍然成立，`ArmorSubstitution`、`DamageToSkillPoints` 沒有 `target`，不會經 `OwnSide` 到夥伴身上。
- 主規格在開工前又變了的話，tasks 1.1 再併一次；封存前 tasks 5.4 再對一次。腳本在 session 的 scratchpad `rebase-mage/`（`rebase.py`、`resolve.py`），沒有進 repo。

### 後台紀錄要排在內容之前

後台讀 `skills.json` 是整檔轉換：`ContentCodec` 設了 `UnmappedMemberHandling.Disallow`（不認得的鍵就失敗）、`SkillRecord` 底下的效果／條件／調整是固定的 `JsonDerivedType` 清單、列舉不收未知的值。所以正式內容一出現新的效果種類（`ArmorSubstitution`、`DamageToSkillPoints`、`ShortenCooldown`）、新的列舉值（出手 `when` 的 `AllPreviousStrikesCritical`）或新的鍵（一級的 `strikeDelayRounds`），`SkillCodecTests.SkillCodec_RoundTripsContentFiles` 與用正式內容的 Admin 測試就會失敗，直到後台紀錄支援它們。

2026-12-19 重對：`JsonDerivedType` 清單現在到 `CastAmplify`，這次加 `ArmorSubstitution`、`DamageToSkillPoints`、`ShortenCooldown` 三種；`SkillLevelRecord` 加可省略的 `strikeDelayRounds`（沒有時不寫這個鍵）；`SkillStrikeRecord.When` 直接用 Domain 的 `StrikeWhen`，列舉一加值 admin 的 OpenAPI 就會變，所以 `AllPreviousStrikesCritical` 那一項（tasks 1.2）就要重產 admin 的 OpenAPI 與 `schema.ts`。

前兩個職業審查的教訓（這份照做）：

- 後台的紀錄表達得出來的錯，都要由 Domain 的 `SkillPartRules` 擋（存草稿回 400、預覽回 problem），不能只放 `SkillPartsReader` 或 `JsonGameContent`——存草稿與預覽走的是紀錄轉成 Domain 型別再呼叫 `LevelPartsProblem` 與 `FindStrikeProblem`，不經過 reader。這次屬於這一類的：`ArmorSubstitution` 的 `armor` 和傷害類型原本用的相同、傷害類型是 `True`、`rounds` 小於 1、放在常駐／`onHit`／攻擊技能、帶 `when`／`trigger`／`whileHitPointsBelow`／`extension`／`openingRounds`；`DamageToSkillPoints` 的 `percent` 範圍與同樣的位置限制；`ShortenCooldown` 沒有 `when`、`percent` 不在 1～99、位置、和 `ResetCooldown` 同級；`strikeDelayRounds` 不在 1～10、沒有出手清單、大於冷卻、時機是 `AfterNormalAttackHit`。攻擊技能不能有的限制放 `LevelPartsProblem`（它收 `role`），不放 `RoleProblem`。`strikeDelayRounds` 的四條要看冷卻與時機：`FindStrikeProblem` 收時機但每一級沒有冷卻與延遲，`LevelPartsProblem` 有冷卻但沒有時機——要嘛替 `FindStrikeProblem` 的每一級多帶這兩個值（`SkillStrikeCheck`、`SkillPreviewText`、`JsonGameContent` 三個呼叫處一起改），要嘛把時機傳進零件檢查；選哪一種由 dev 決定，但四條都要從存草稿與預覽擋得到。只有「不認得的列舉名稱」（未知的 `damageType`、`armor`）與「欄位寫在不認得它的效果種類上」由 reader 與 JSON 轉換擋。
- 紀錄的欄位改成可省略之後，不能有地方對 null 取值：`strikeDelayRounds` 是可省略的整數，`ShortenCooldownEffectRecord` 的 `when` 來自基底、可省略（少了要回 400，不能丟 `NullReferenceException`）；`SkillEffectRecordConversion.ToEffect` 與 `SkillSummary` 產生文字時都要先過檢查。
- 後台表單：整數欄位（`strikeDelayRounds`、`ShortenCooldown` 的 `percent`、各個 `rounds`）不能輸入小數；`DamageToSkillPoints` 的 `percent` 可以有小數（規格例句有 12.5）。這次沒有巢狀欄位，沒有「只填一半被默默丟掉」的情形；但表單來回（`skillEffectRows`、`skillFormValues`、`SkillVo`、`SkillConverter`、`skillLabels`、`SkillEffectFields`、`SkillStrikeFields`）要帶新欄位，換效果種類時舊種類的欄位不跟著送出。admin 情境的測試同時斷言存出的資料與預覽文字。

任務因此分兩段：後台紀錄的後端部分（紀錄型別、轉換、codec、admin 的 OpenAPI 與 `schema.ts` 重產、讓 `admin` 的 `pnpm check` 通過的最小標籤）排在換內容之前；表單欄位與「正式內容的四招讀出再寫回不變」留在內容之後。這樣換內容那一項做完時不會留下紅的測試。

### 魔法連擊：一筆 4 下的出手，暴擊值用現有的能力增減

一筆出手（魔法傷害、該級百分比、4 下、魔法類型）。照魔法判定的每一下必中、各自判暴擊。

Lv 5 起「這一招的魔法暴擊值提高 25%」做成同一級的能力增減：自己的 `MagicCriticalRating` +25%、`rounds` 1。攻擊技能作用在自己身上的效果只算在那一次出手（規格 battle-turn-flow），所以不影響之後的普通攻擊。沒有用出手調整的 `CriticalChance`：那是暴擊率的百分點，機制成品寫的是暴擊值的百分比。

Lv 10 加第二筆出手（魔法傷害 75%、1 下），帶新的條件 `AllPreviousStrikesCritical`（見下一節）。機制成品只寫「追加第 5 下」沒有寫倍率，這裡和前四下同樣 75%（Claude 的決定）。第 5 下和前四下在同一次行動裡，同樣吃得到 +25% 的暴擊值。

實作時先用測試確認「攻擊技能同一級、自己的 `MagicCriticalRating` 百分比、`rounds` 1 的能力增減會算在這一招每一下的暴擊判定上，下一回合的普通攻擊不算」；不是的話回報，在這個變更裡補上。

### 新零件一：等前面全部暴擊的出手（`AllPreviousStrikesCritical`）

`{ "source": "MagicDamage", "percent": 75, "damageType": "Magic", "when": "AllPreviousStrikesCritical" }`。

- 出手一筆的 `when` 多一個值：同一次發動裡前面每一筆打出去的每一下都命中而且暴擊，這一筆才打；否則略過（不擲骰、不記事件），和現有的 `AllPreviousStrikesHit` 同一套規則。
- 兩面的一下只要打中的任一份暴擊就算暴擊（和斬殺的算法一致）。
- 第一筆不能有 `when`（現有規則）。
- 一筆被略過時，這一級帶 `AllStrikesHit` 的效果不成立，不管是哪一個值略過的（主對話的決定，照現有程式的語意，可改）：`AllStrikesHit` 要清單的每一下都打出去而且命中。現有規格這一條寫「略過的一筆不算（只看打出去的下數）」，和「Level effects can wait for the strikes」的「every hit of the level's list was thrown and landed」在只有 `AllPreviousStrikesHit` 時結果相同，加了暴擊條件就會分歧（前四下全中但沒全暴擊）；這次把前一句改掉。`SkillCaster.StrikesDone` 現在用「打中的下數＝清單的總下數」比，已經是這個語意，旁邊的註解要跟著改。`AnyStrikeHit`、`AnyStrikeCritical` 照打出去的下看。

沒有做成一級效果的 `when`（`AllStrikesCritical`）再接一個「追加出手」的效果：出手清單已經有等前面結果的寫法，多一個值最小。

### 魔力盾：兩個新零件加現有零件

每一級：`ArmorSubstitution`（物理傷害改用魔法護甲，4 回合）＋自己的 `MagicArmor` 降該級百分比 4 回合（Lv 10 沒有）；Lv 5 起加 `DamageReduction`（`Magic`、10%、4 回合）；Lv 10 再加 `DamageToSkillPoints`（50%、4 回合）。發動條件 `Chance` 100。

冷卻照機制成品是 8（Lv 1～4）與 6（Lv 5～10），都比持續的 4 回合長，效果還在時不會重放。

### 新零件二：改用另一種護甲（`ArmorSubstitution`）

`{ "kind": "ArmorSubstitution", "damageType": "Physical", "armor": "MagicArmor", "rounds": 4 }`。

- 持續期間，持有者受到 `damageType` 類型、要過護甲的每一份傷害（對手的普通攻擊、技能出手、追加出手、延遲出手的一份，以及反射回來的一份），改用持有者的 `armor` 那一種護甲值計算。
- 用的是持有者當下的護甲值：自己與對手的增減都算在內（魔力盾自己降的魔法護甲也算）；攻擊方的無視護甲、穿甲照樣作用在換過來的護甲值上。
- 其他照原本的類型走：物理類型不判魔法抵抗、吃的是物理的減傷；反射用的「護甲前的傷害」不變；真實傷害不受影響。
- 兩個方向都可以設（物理改用魔法護甲、魔法改用物理護甲），`armor` 一定要是那個類型原本不用的那一種。
- 這次只開放放在輔助技能、有持續回合（至少 1）的一級；不能放在出手的 `onHit`、攻擊技能、常駐的一級，不能帶 `when`、`trigger`、`whileHitPointsBelow`、`extension`、`openingRounds`。之後有常駐的需求再放寬。
- 效果屬於持有者自己：主角的魔力盾不會改變打在寵物身上的傷害（規格 pet-combat 現有的規則）。bard 加的 `OwnSide` 只適用 `StatChange`，這個效果沒有 `target` 欄位。

沒有做成「物理護甲暫時等於魔法護甲」的能力增減：那樣會連反過來的效果（對手降物理護甲的技能）一起被蓋掉，而且寫不出「魔法改用物理護甲」。

### 新零件三：傷害改扣 SP（`DamageToSkillPoints`）

`{ "kind": "DamageToSkillPoints", "percent": 50, "rounds": 4 }`。

- 持續期間，持有者每一次受到的傷害（一下攻擊的各份合計、持續傷害的每一跳、削減目前 HP 的傷害、反射）在護甲、魔法抵抗、減傷、單次傷害上限都算完之後，分成兩份：傷害 × 百分比（無條件捨去）、最多到持有者當下的 SP，從 SP 扣；其餘照扣 HP。SP 是 0 時全部扣 HP。
- 捨去而不是四捨五入：1 點傷害時 HP 那一份不會變成 0（Claude 的決定）。
- `percent` 大於 0、最多 99；同時有好幾個時百分比相加、最多 99（Claude 的決定、可改）：這樣有傷害的一下 HP 那一份至少是 1，不會出現「命中、傷害 0」的攻擊事件，戰報與舞台不用多一種寫法。要做到「全部改扣 SP」時再放寬並補戰報。
- 斬殺（`Execute`）扣掉的 HP 不分（斬殺本來就不過任何減免）。
- 撐住（`Endure`）看的是分完之後 HP 那一份會不會歸零。
- 攻擊方「照造成的傷害回復」的效果（`Restore` 的 `percentOfDamage`）照 HP 那一份算（Claude 的決定：事件回報的傷害就是 HP 那一份，兩邊一致）。
- 反射用的「護甲前的傷害」不變。
- 被扣掉的 SP 不算「放技能消耗的 SP」。現在沒有任何效果在累計消耗的 SP，這條只是先講明，三階的魔力殘響做的時候照這條。
- 怪物與寵物都有自己的 SP，同樣成立。
- 對怪物的累計傷害（`BattleOutcome.DamageDealtToMonster`、逾時事件的 `DamageDealt`，逾時經驗與平衡報告在用）只算實際扣掉的 HP，改扣 SP 的那一份不算（主對話的決定、可改）。
- 同一筆技能事件同時有 `ReduceSkillPoints` 削減的 SP 與改扣的 SP 時（例如一招又削減 SP 又削減目前 HP）：先扣削減的，改扣的那一份以剩下的 SP 為限，`opponentManaPointsLoss` 是兩者相加（Claude 的決定、可改）。正式內容現在沒有這種組合。
- 限制同 `ArmorSubstitution`：輔助技能、有持續回合的一級。
- 實作位置（2026-12-19 對程式）：`WogBattle.AfterDamage(fighter, damage)` 是記低血回復、判撐住的地方，傷害要先分好、把 HP 那一份傳進去；好幾下、好幾個反射時每一筆各自分，用當下剩的 SP（後面的一下看到的是前面扣過的 SP）。

事件：攻擊事件的 `parts` 與 `damage` 回報 HP 那一份（改扣 SP 的量先從魔法那一份扣，再扣物理那一份，和單次傷害上限的寫法一致），新欄位 `targetManaPointsLoss` 是改扣的 SP。持續傷害、削減目前 HP、反射的技能事件用現有的 `opponentManaPointsLoss` 帶改扣的 SP，`damage` 是 HP 那一份、`OpponentHealthPointsAfter` 照實際的 HP。欄位名稱沿用事件現有的 `ManaPoints` 用字。

### 專注：用現有零件

機制成品把專注標為「暫定最高 Lv 5」，這裡照 5 級做，之後要加級數改內容就可以。

常駐的自己 `MagicCriticalRating` 增加該級百分比；Lv 5 再加自己 `MagicCriticalDamage` +15 點。機制成品寫「魔法暴擊傷害提高 15%」，暴擊傷害在技能零件裡是點數（百分點），這裡照 +15 點做（Claude 的決定，和騎士的凜然相同）。

實作時先用測試確認常駐、自己的 `MagicCriticalRating` 百分比與 `MagicCriticalDamage` 點數從第一回合生效；現有程式已經如此就只留測試。

### 隕星：延遲出手加縮短冷卻

一級：冷卻 10、SP 60、`Chance` 100；出手清單一筆（魔法傷害 400%、1 下、魔法類型），`strikeDelayRounds` 2；效果 `ShortenCooldown` 50%、`when` `AnyStrikeCritical`。

- 第 R 回合發動：記技能事件、付 SP、開始冷卻；這一次行動接著打一次普通攻擊的那一擊（見下一節）。這一擊屬於「發動了攻擊技能的行動」，和其他沒有出手清單的攻擊技能一樣不算普通攻擊：不引出迴響這類追加出手、不觸發劍意這類普通攻擊命中的效果，同一次行動也不會再放第二招攻擊技能（`SkillCaster.IsAttacking` 現有的語意）。
- 第 R+1 回合照常行動（可以放別的攻擊技能）。
- 第 R+2 回合開頭落下；暴擊時冷卻少 5 回合，第 R+6 回合起可以再放；沒暴擊是第 R+11 回合。

### 新零件四：延遲出手（`strikeDelayRounds`）

一級多一個可選欄位 `"strikeDelayRounds": 2`（1～10），只有攻擊技能、有出手清單的一級可以有。

- 發動那一次行動：技能事件、消耗、冷卻照舊，但出手清單不打；這一次行動照「沒有出手清單的攻擊技能」進行，也就是打普通攻擊（Claude 的決定：機制成品寫「等待落下的期間照常出手」，沒有寫發動那一次；程式裡沒有出手清單的攻擊技能本來就打普通攻擊，照這個最單純。見 Open Questions）。這一級沒有 `when` 的效果照沒有出手清單的一級，在發動時生效。發動那一次打的這一擊不算普通攻擊（上一節），規格與情境明寫，免得測試把它當成會引出追加出手的普通攻擊。
- 落下：發動後第 N 個回合的開頭（第 R 回合發動，第 R+N 回合），排在持續傷害與每回合回復之後、倒數之前，順序是主角的、寵物的、怪物的。照出手清單打每一筆每一下，每一下照技能出手的全部規則結算（來源、判定面、命中與暴擊、護甲、魔法抵抗、減傷、傷害上限、命中後效果、魔法命中後的技能、累加、反射、斬殺、撐住），用雙方當下的數值。有一方 HP 歸零戰鬥當場結束（回合流程現有的規則）。
- 是技能的出手，不是一次行動：施放者當下被暈眩或沉默照樣落下；不算普通攻擊、不引出追加出手；迴避觸發的必定命中／必定暴擊（`GuaranteedStrike`）不會用在它身上，也不會被它用掉。
- 這一級帶 `when` 的效果（縮短冷卻、不進入冷卻都算）等落下的出手打完才判斷；這是「Level effects can wait for the strikes」「An effect can keep the skill off cooldown」兩條的例外，寫在延遲出手的條文裡。
- 落下時才生效的效果（出手的 `onHit`、帶 `when` 的效果），回合數從落下那一回合起算（Claude 的修法、主對話同意）；從落下起，這一級照「在落下那一回合發動的一級」算持續中，所以落下的那一回合不能再放同一招。`SkillCaster` 現在的效果年齡、`triggeredEntries`、`triggeredEffects` 都從發動回合起算，而且技能的持續一到期就清掉；延遲的一級在發動後第 2 個回合開頭就會被清，落下時要重新起算，實作時留意。
- 還有一份在等落下時，同一招不能再發動（主對話的決定、可改）：輪到它時像冷卻中一樣跳過（不判條件、不擲骰、不扣消耗），換下一招攻擊技能。光靠「冷卻 ≥ 延遲回合」擋不住：劍意這類 `ReduceCooldown` 能把冷卻提早減完。
- 落下排在倒數之前，所以最後一回合是落下前一回合的效果（雙方的都算）對落下的出手仍然有效，對同一回合後面的出手就無效。例：第 1 回合放的魔力盾（4 回合）對第 5 回合開頭落下的怪物延遲出手還有效；和持續傷害在倒數前結算是同一個道理。
- 怪物的延遲出手把寵物打到 0 HP 時戰鬥不結束（比照持續傷害），還沒打的下改打主角。落下的一下被反射而把施放者打到 0 HP 時戰鬥當場結束。
- 「每消耗 1 SP 加傷害」的調整用發動時付的 SP。
- 對象：主角與寵物的打怪物；怪物的打牠發動那一回合的目標，那個目標是寵物而寵物已經退場時改打主角。寵物退場時牠還沒落下的延遲出手取消。
- 戰鬥在落下前結束（或到 40 回合）就不落下。
- 低血回復的檢查點（2026-12-19 照主規格「Restoring once when HP falls low」補上的推論）：延遲的每一下是一下攻擊，照現有順序走——傷害 → 攻擊事件 → 斬殺 → 反射（逐個檢查）→ 被打的一方檢查低血回復 → 命中後效果；所以 2 下的延遲出手，第二下打在回復之後的 HP 上。規格多一個情境。
- 載入檢查：冷卻至少要等於 `strikeDelayRounds`；時機是普通攻擊命中後的技能（追加出手）不能用。同一級可以有 `ResetCooldown` 或 `ShortenCooldown`（兩個不能同時有，見下一節）。
- 事件：落下時先記一筆這招的技能事件，`triggered` 為 true、`triggerKind` 是新的 `Delayed`，再記每一下的攻擊事件；整次落下佔一個動作的時間。

沒有做成「延遲的間接傷害」（像持續傷害那樣不判命中、不暴擊）：機制成品的互動規則頁把隕星歸在「延遲的出手」，因為它要能暴擊（冷卻減半的條件）。

沒有把欄位放在出手的每一筆上（同一招一部分馬上打、一部分延後）：現在沒有技能需要，等出手打完的效果要等哪一批會多出一套規則。

### 新零件五：縮短冷卻（`ShortenCooldown`）

`{ "kind": "ShortenCooldown", "percent": 50, "when": "AnyStrikeCritical" }`。

- 和 `ResetCooldown` 同一類：只放在有出手清單、冷卻至少 1 的一級的效果清單，一定有 `when`。
- 縮短後的冷卻＝該級冷卻 ×（100 − 百分比）÷ 100，四捨五入。條件成立時，這一招剩餘的冷卻再減「該級冷卻 − 縮短後的冷卻」，最低 0（主對話的決定、可改）。沒有別的冷卻增減時，第 R 回合發動、第 R + 縮短後的冷卻 + 1 回合起可以再放；`ReduceCooldown`（劍意）之前減掉的、之後再減的都照樣保留，因為兩邊都是減法，先後不影響結果。
- 算例（規格「Other cooldown reductions are kept」）：冷卻 10、50%、延遲 2、另有每次普通攻擊命中攻擊技能冷卻 −1。第 1 回合發動存 11（發動那一擊不算普通攻擊）；第 2 回合開頭 10、命中 9；第 3 回合開頭先落下，暴擊 −5 剩 4，倒數 3，命中 2；第 4 回合開頭 1，命中 0；第 5 回合再發動。沒暴擊時是第 7 回合。
- `percent` 1～99；要整個不進冷卻用現有的 `ResetCooldown`。同一級不能同時有 `ResetCooldown` 與 `ShortenCooldown`（Claude 的決定：先不定兩個一起時的先後）。
- 和 `strikeDelayRounds` 同級（Claude 的決定、可改，選最簡單一致的）：`ShortenCooldown`、`ResetCooldown` 都可以放在延遲的一級，條件一律在落下之後才判斷；落下的那一回合這一招還算持續中，所以最快是落下的下一回合再放（冷卻 4、延遲 2 的 `ResetCooldown`：第 3 回合落下暴擊，第 4 回合再放）。`ResetCooldown` 原有的「同級不能有持續 2 回合以上的效果」不變；`ShortenCooldown` 不加這條，持續中的規則本來就會擋。

沒有改成替 `ResetCooldown` 加一個比例欄位：「重置」加上 50% 的名字會讓人看錯，現有內容與規格也都寫著它沒有其他欄位。

### 和祈禱師、吟遊詩人零件的關係（2026-12-19 照既有定義推得，待主對話確認）

這一節沒有新的設計決定，是把前兩個職業的定義套到這份的零件上得到的結果，寫成規格 skill-effects「The mage parts beside the priest and bard parts」與 skill-strikes 延遲出手的一個情境；主對話不同意哪一條就改那一條。

| 問題 | 照既有定義的結果 | 依據 |
| --- | --- | --- |
| 延遲出手的傷害經不經過低血回復（`Rescue`）的檢查點 | 經過，每一下之後檢查（反射逐個檢查） | 「Restoring once when HP falls low」：任何來源大於 0 的傷害之後、好幾下時每一下之後 |
| `DamageToSkillPoints` 生效時低血回復看什麼 | 看分完之後剩下的 HP；改扣 SP 的那一份不算掉的 HP。有傷害的一下 HP 那一份至少 1，所以一定會檢查 | 同上（看的是傷害套用後的 HP） |
| `ArmorSubstitution`、`DamageToSkillPoints` 算不算「身上有增益」（和聲的 `whileBuffed`） | 不算。所以魔力盾 Lv 1～4（只有換護甲與降自己的魔法護甲）不讓和聲回復，Lv 5 起因為帶 `DamageReduction` 才算 | 「A restore over rounds can wait for a buff」明列四種效果，其他種類都不算 |
| 安可（`CastAmplify`）與合奏（`BuffAmplify`）放不放大 | 只放大魔力盾 Lv 5 起的 `DamageReduction`（10% → 安可擲中 20%）；換護甲、改扣 SP 的百分比、降自己的魔法護甲（負值）不變。魔力盾 Lv 1～4 沒有可放大的值，安可不擲。魔力盾算進合奏的 N。隕星、魔法連擊是攻擊技能，不適用 | 兩條都明列放大的值；`CastAmplify` 只在有那些值時才擲 |
| 解除減益（`Cleanse`）解不解得掉 | 解不掉：換護甲、改扣 SP、魔力盾降自己的魔法護甲都是施放者自己身上的效果，不是對手掛上來的；還在等落下的延遲出手不是掛在目標身上的效果，也不會被解掉 | 「Removing harmful effects from the caster」：只解對手技能掛上來的暈眩、持續傷害、負值能力增減 |
| 延遲出手的 `onHit` 帶沉默機率加成（`chanceBonus`）時讀哪個 HP | 落下那一下、低血回復之後的 HP | bard 的設計與現有 `StrikeLanded` 的順序 |
| 專注（常駐）算不算增益、會不會被放大 | 不算、不會（常駐技能） | 三條都排除常駐技能 |

### 戰報與畫面

- `SkillTriggerKind` 現在到 `Amplified`，`Delayed` 接在它後面；前端照 `Rescued`、`Amplified` 的做法改三處：`battleEvents.ts` 的 `skillTriggerKinds`、`battleLog.ts` 玩家與怪物／寵物兩個分支（`adventureData.ts` 的轉換靠 `skillTriggerKinds`，不用另外改）。寵物帶的技能也可能延遲，規格的句子是 `<name>的<skill>落下！`（怪物與寵物共用；2026-12-19 補上寵物，原本只寫了怪物）。
- `Delayed` 的技能事件寫成一句戰報，後面的攻擊事件照現有追加出手（`FollowUp`）的方式播放與寫句子，不播技能發動的演出、不做新的動畫。
- 攻擊事件帶 `targetManaPointsLoss` 大於 0 時，戰報在那一下的句子後面多一句失去 SP，狀態框的 SP 跟著扣（被打的是主角時）。持續傷害、反射等技能事件帶 `opponentManaPointsLoss` 時同樣多這一句（現在 `battleLog.ts` 的 `lasting` 與 `Reflected` 分支提早 return、不寫這一句，要補；其他技能事件已經會寫）。句子照被扣的一方明列三種：主角是「你失去…」、怪物與寵物用名字，不用「不是主角就是怪物」的寫法。
- 狀態框的 SP（Claude 的決定、可改，選改動最少的統一做法）：凡是對象是主角、帶 `opponentManaPointsLoss` 的技能事件都扣狀態框的 SP，不分是改扣的還是被削減的。現在 `stageModel` 只在主角自己的技能事件用 `manaPointsAfter` 更新 SP，怪物削減主角 SP 的技能要等主角下一次放技能才對得上；這次一起補上，只改一個地方。
- 命中的一下傷害不會是 0（改扣 SP 最多 99%），那一下的句子照一般命中寫，不加新句型。
- 句子寫在規格 adventure-screen 的表。`triggerKind` 多一個值、攻擊事件多一個欄位會改到 OpenAPI 與 `schema.ts`，前端轉換層要認得。

實作時先確認前端播放遇到「回合事件之後、行動之前」的攻擊事件會不會出錯（現在回合開頭只有技能事件）；會的話在這個變更裡補上。

### 學習金額與發動條件

10 級的技能：5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000。5 級的專注：5,000／40,000／180,000／520,000／1,200,000。奧義 0。和劍士、騎士、刺客相同。

魔法連擊、魔力盾、隕星都是 `Chance` 100（冷卻結束、SP 夠就放）。

### 說明文字

新零件的句子寫在規格 skill-effects、skill-strikes 的表。句子以 `SkillSummary` 現有的寫法為準（效果後面接「，N 回合」、等出手的效果前面加「任一下暴擊後 」）；規格的例句若和現有格式不同，回報後改規格。

### 圖示

四張來源圖已經交付（2026-12-19 確認檔案在）：`.design-work/out/skill-codex/skill-741.png`、`skill-742.png`、`skill-743.png`、`skill-607.png`，`--dry-run` 的預覽在 `.asset-preview/skills/`；清單 `frontend/src/assets/content-manifest.json` 還沒有這四招。由 EBO-design 照一階與劍士、騎士、刺客圖示的畫風與規格產，用 `cd tools/assets && pnpm cli import skills <技能編號> <來源圖>` 匯入。圖到之前畫面顯示技能的佔位圖，不擋其他任務。

### 硬規則

- 內容檔：只改 `backend/content/*.json`，用完整名稱；新欄位 `strikeDelayRounds`，新種類 `ArmorSubstitution`（`damageType`、`armor`）、`DamageToSkillPoints`（`percent`）、`ShortenCooldown`（`percent`），出手 `when` 的新值 `AllPreviousStrikesCritical`。
- 資料表、scaffold 產生檔：不涉及。
- `schema.ts`：兩份都由 `pnpm generate:api` 重新產生，不手改。
- admin 路由：不新增路由；技能紀錄的讀寫沿用現有 endpoint，檢查寫在 Application／Domain。
- 遊戲規則只寫在 Domain；Api 只把事件的新欄位帶出去，不做計算；錯誤只回代碼。

### 驗收後補的規格（2026-12-19）

驗收時發現主規格有幾條被這次的改動弄得不準、delta 沒有涵蓋，補上 MODIFIED（以主規格全文為底，只改下面寫到的地方）；都是描述程式現況，沒有改程式：

- battle-turn-flow「Existing skills carry a provisional role and cooldown」：不照暫定規則的技能原本只列 skill-601～604、701～708，改成和 `OfficialSkillTests.NewSkillIds` 一致——skill-601～607、701～708、711～713、721～723、731～733、741～743、751～753、771～773，類型與冷卻照定義它們的各份 capability。skill-608～612 不在測試的例外名單裡（現在的數值剛好符合暫定規則），所以也沒有列進去。
- combat-formulas「Attack events carry one entry per part」、pet-combat「Battle events report the pet」：攻擊事件的欄位補上 `targetManaPointsLoss`，並寫明改扣 SP 生效時各份與合計的 `damage` 是扣 HP 的那一份（SP 那一份先從魔法類型的那一份扣）。
- skill-strikes「A strike replaces the normal attack of that action」「Level effects can wait for the strikes」「An effect can keep the skill off cooldown」：各加一句指向「A level's strikes can be delayed」的例外（延遲的一級當下不出手、`when` 在落下後才判定），原有規則不變。
- skill-strikes「An effect can shorten the skill's cooldown」：寫明同一級有好幾個 `ShortenCooldown` 時，成立的逐個依 `effects` 的順序縮短、效果累加（`SkillCaster` 的現況；載入檢查沒有擋同一級放好幾個）。
- 三條規格例子與本文裡的「測試狂戰士」已更正為「測試劍士」（測試內容 `berserker` 的名稱）。

## Implementation Contract

**行為**

- 規格 tier-two-mage-skills 的表是內容的依據：四招的類型、時機、條件、消耗、冷卻、效果與每一級的數值。
- 規格 skill-strikes、skill-effects、battle-turn-flow 新增與修改的條文是五個新零件的依據；每個情境與例子都要有測試。
- 新零件對怪物與寵物同樣成立；這次不在怪物內容裡使用。
- 載入檢查照 skill-effects「The mage parts are refused where they are not supported」與 skill-strikes 三條各自的例表；錯誤是 `GameContentException`，訊息點名技能與等級；後台存草稿（400）與預覽（problem）共用同一套規則。
- 和祈禱師、吟遊詩人零件的關係照 skill-effects「The mage parts beside the priest and bard parts」。
- 技能說明文字（`SkillSummary`）照 skill-effects「Effect text describes the mage parts」與 skill-strikes 各條的例句。
- 後台：技能紀錄與表單可以讀寫五個新零件。
- 戰報：照 adventure-screen 修改與新增的表。

**介面**

- 內容欄位：出手一筆 `when` 的值 `AllPreviousStrikesCritical`；一級的 `strikeDelayRounds`；效果種類 `ArmorSubstitution`（`damageType`、`armor`、`rounds`）、`DamageToSkillPoints`（`percent`、`rounds`）、`ShortenCooldown`（`percent`、`when`）。
- 戰鬥事件：技能事件的 `triggerKind` 多一個值 `Delayed`；攻擊事件多一個整數欄位 `targetManaPointsLoss`（沒有時 0）；其餘形狀不變。OpenAPI 與兩份 `schema.ts` 重新產生。

**失敗時**

- 內容不合規則：載入丟 `GameContentException`；後台存草稿回 400 與載入的訊息，草稿不變；後台預覽不產生文字、回同一個問題（和之前的零件相同）。
- 前端收到不認得的 `triggerKind`：照現有做法處理，這次只需要認得 `Delayed`。

**驗收**

- 規格差異的每個情境有測試；`./scripts/check.sh` exit 0。
- 平衡報告重存基準，回報 job-12 在各地點四個數字的變化；重存前後的 `backend/balance-baseline/report.json` 用 git diff 看，只有 job-12 的列有變（其他職業有變要找出原因）。
- 實機：術士熟練度 Lv 3 的角色轉成魔導師，學三招、裝上，打一段冒險：魔法連擊與魔力盾會發動、說明文字與表一致、沒有讀取失敗或頁面錯誤；後台打開 skill-742 Lv 10 能看到並修改 `DamageToSkillPoints` 的 `percent`、打開 skill-607 能看到 `strikeDelayRounds`。隕星要練滿才有，實機看不到就註明由戰鬥測試覆蓋。

**範圍內**：job-12 的技能關聯、四招的內容、五個新零件（Domain、載入、說明文字、後台）、回合開頭的延遲出手、`Delayed` 事件與 `targetManaPointsLoss`、戰報與狀態框的 SP、移除三個任務與三隻任務怪、三條規格例子改用測試內容與對應的測試、圖示匯入。
**範圍外**：其他職業、job-12 的數值、立繪與戰鬥圖、舊技能內容、存檔、畫面版面與戰鬥動畫、怪物內容（移除三隻任務怪以外）、item-3265 與 recipe-178。

## 機制成品要回頭更新（給主對話，不是 dev 的任務）

這份設計補了機制成品（`.design-work/work/mechanics/skilldata.py` 與互動規則頁）沒寫或寫得不一樣的地方，實作完、使用者沒有異議後要回寫成品，並照前幾個職業的做法標「已做進遊戲」：

- 魔法連擊 Lv 10 的第 5 下是 75%（成品沒寫倍率）。
- 專注 Lv 5 的「魔法暴擊傷害提高 15%」是 +15 個百分點；專注仍是「暫定最高 Lv 5」。
- 隕星發動的那一次行動接著打一擊、但不算普通攻擊；落下時施放者被暈眩或沉默照樣落下；落下的那一回合與還在等落下時不能再放。
- 冷卻減半是「剩餘冷卻再減 5」，劍意減掉的照樣保留。
- 魔力盾 Lv 10：改扣 SP 的那一份無條件捨去、最多 99%；對手照傷害回復、對怪物的累計傷害都只算 HP 那一份；被打掉的 SP 不算消耗 SP（成品互動規則頁已有這一條）。
- 出手清單裡有一筆被略過時，「全部命中」的效果不成立（通用規則）。
- 延遲出手排在回合開頭的倒數之前，前一回合才到期的效果對它仍然有效（通用規則）。

## Risks / Trade-offs

- **數字沒有模擬過**：魔法連擊 Lv 10 是 4～5 下 75%；隕星 400% 加上發動那一次照常普通攻擊，等於多出來的一擊；魔力盾 Lv 10 讓 SP 當第二條血。平衡報告出來後回報，數值等怪物重調時一起看。
- **魔力盾配高 SP、高魔法護甲的職業特別強**：技能帶得走，魔法護甲高的職業物理傷害幾乎都擋掉；SP 被打掉也會讓靠 SP 的招（魔力過載）變弱，這是設計上的代價。
- **隕星可以帶到任何職業**：奧義練滿後其他職業也能裝，照那個職業自己的魔法傷害算；這是奧義原本的設計，這次不處理。
- **新零件比前三個職業多**：五個零件加一個回合步驟，延遲出手牽涉回合流程、寵物目標與前端播放，是這次風險最高的一塊；任務把它排在其他零件之後、自己一項。
- **事件裡的傷害變成 HP 那一份**：傷害改扣 SP 生效時，攻擊事件的傷害比「這一下原本的傷害」小；戰報多一句失去 SP 補上。
- **其他二階職業的提案**：tier-two-priest、tier-two-bard 已封存，這份的 MODIFIED 已在 2026-12-19 重併（見「實作順序與規格例子改用測試內容」的重併紀錄）。還沒實作的二階提案（fighter、tamer、hexer、elemental-swordsman）也會改 adventure-screen「Battle log lines…」、missions「Completing a mission」、wog-content-import、skill-strikes「Attack skill levels can define a strike」的名單這幾條，這份封存後它們要以當時的主規格重併；延遲結算、冷卻增減、依暴擊觸發這類零件可能和別的職業重複，由主對話對齊。
- **魔力盾 Lv 1～4 不算增益**：照 bard 定的「身上有增益」，換護甲與改扣 SP 不在名單裡，和聲遇到低等的魔力盾不回復、安可也不擲；直覺上魔力盾是增益，見 Open Questions。
- **recipe-178 暫時做不出來**：見 Open Questions。
- **立繪還是舊圖**：魔導師的職業圖沒有換。
- 完成後仍不能部署 NAS（怪物重調前）。

## Open Questions

- 隕星發動的那一次行動怎麼算？這份設計定成：發動佔掉那一次行動的攻擊技能名額（同一次不會再放魔法連擊），接著照常打一擊，但那一擊不算普通攻擊（不引出迴響、不觸發劍意）——也就是和其他「沒有出手清單的攻擊技能」同一套。另外兩種做法：發動後完全不出手（改 skill-strikes「A level's strikes can be delayed」第二段與對應的測試），或那一擊算真正的普通攻擊（要另外替延遲的一級開例外）。
- 還有一份在等落下時同一招不能再發動；要不要允許同一招疊好幾份由使用者決定。
- 傷害改扣 SP 最多 99%（好幾個相加也是），避免「命中、傷害 0」；要不要允許 100%。
- item-3265「時空碎片」與 recipe-178（黃昏權杖．滅）怎麼處理：這份設計先留著不動、暫時做不出來。其他選擇是把 recipe-178 一起移出內容，或另外給 item-3265 一個來源。
- mission-244、245 的標題還寫著「弱化詛咒」「精靈之力」，job-12 已經不教這兩招；這次不改字，要不要改名或移掉由使用者決定。
- 傷害改扣 SP 時，攻擊方照傷害回復的量用 HP 那一份還是全部；這份設計用 HP 那一份。
- （2026-12-19 重併時新增）`ArmorSubstitution`、`DamageToSkillPoints` 要不要算「身上有增益」、改扣 SP 的百分比要不要被安可／合奏放大：照 bard 的定義都是「不」（見「和祈禱師、吟遊詩人零件的關係」）。要改成「算」就得改主規格 skill-effects「A restore over rounds can wait for a buff」「Amplifying a support skill when it is cast」「Amplifying buffs」三條（bard 的條文），這份沒有動。
- （2026-12-19 重併時新增）延遲出手的每一下之後檢查對手的低血回復、`DamageToSkillPoints` 生效時低血回復看分完之後的 HP：照祈禱師的定義推得，已寫進規格，請確認。
- （2026-12-19 重併時新增）wog-content-import 的句子改成「monster-473、475、476、479、480、481、483、485，七個任務的任務怪」（主規格現在寫五隻、五個任務；這份多三隻、兩個任務）。
