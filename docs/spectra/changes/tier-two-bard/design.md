## Context

現況（2026-12-15 開檔確認；2026-12-18 祈禱師（tier-two-priest，commit d92bda6b..4260928d）封存後逐項重對過內容檔與程式；標「推測」的沒有確認）：

- **職業**：`backend/content/jobs.json` 的 job-16 叫舞者，二階、上一階是樂手（job-9）、轉職條件是樂手熟練度 Lv 3、主能力精神、傷害權重精神 1.1／敏捷 0.6、物理倍率 0.3、魔法倍率 0.7、穩定度 70、普通攻擊兩面，`masterySkillId` 是 skill-611。
- **舊技能**：`job-skills.json` 的 job-16 教七招：skill-278 力量之舞、skill-286 魔力之舞、skill-294 敏捷之舞、skill-302 毀滅之舞、skill-384 葬心、skill-482 熱情律動、skill-492 華爾滋。沒有別的職業教這七招。怪物技能用到 skill-278（9 列）、skill-286（6 列）、skill-302（4 列）、skill-384（2 列：monster-471、monster-485）；武器「海鳴角笛」三件（item-1832、item-2338、item-2339）附帶 skill-294。
- **奧義**：skill-611「幻舞」是暫代內容（被動、1 級、迴避率 +10 點），怪物與道具都沒有用到。
- **內容數量**（2026-12-18，祈禱師移除 mission-331～333 與 monster-483 之後）：技能 108、任務 326（其中一般任務 318）、怪物 456（其中任務怪 101）、遭遇 840 列、怪物技能 652 列；帶 `requiredSkill` 的正式任務有 mission-328、mission-334、mission-337。
- **任務**：mission-334「希望之歌．狂氣之舞(1)」要求 job-16 與 skill-384 Lv 2（前置 mission-317）；mission-335 的前置是 mission-334；mission-336 的前置是 mission-335，要打 monster-485 五隻，獎勵 item-3267「狂氣之星」。沒有任務以 mission-336 為前置。monster-485「聖獸 舞龍」的 `missionId` 是 mission-336，`encounters.json` 有 4 列、`monster-skills.json` 有 3 列。mission-334 要交的寵物 monster-183 與 mission-335 要的道具來源 monster-484 都是一般怪物（沒有 `missionId`）。item-3267 是 recipe-180 的材料，沒有別的來源。mission-253「舞者修煉(毀滅之舞)」、mission-254「舞者修煉(友情之舞)」只要求 job-16、沒有技能條件。
- **現有零件能表達的**（`SkillParts.cs`、`SkillStrike.cs`、`SkillCaster.cs`、`SkillPartsReader.cs`、`SkillSummary.cs`）：
  - 出手來源 `Spirit`（要帶 `judgedAs`）；規格 skill-strikes 寫明能力來源的傷害不吃物理／魔法傷害的增減。
  - 出手的 `onHit` 可以放 `Silence`（`SkillCaster.Trigger` 會擲封鎖，機率乘上 1 − 對手的異常狀態抵抗）。
  - 自己的 `StatChange`（`PhysicalDamage`、`MagicDamage`、`HitRating` 的百分比、持續幾回合）；`BuffAmplify`（合奏）。
  - `RestoreOverTime` 的量是 `scaling` 或 `percentOfMaximum` 擇一；有發動條件的一級 `rounds` 至少 1（每次回復佔一個動作），常駐的一級 `rounds` 0（每回合都回、記在當下的時間不推進時鐘、合奏不放大）——祈禱師做的（主規格 skill-effects「Restoring over rounds」，測試 `AlwaysOnRestoreOverTimeTests`）。
- **現有程式不能表達的**：
  - 自己與寵物一起吃的能力增減：`SkillTarget` 只有 `Caster`、`Opponent`；`WogBattle` 裡主角、寵物、怪物各有一個 `SkillCaster`，寵物只吃自己的效果。規格 pet-combat「Effects stay with the combatant they belong to」寫明這個對象留給之後的變更。
  - 沉默機率依對手 HP 加成：`SilenceEffect` 只有固定的 `Chance` 與 `Rounds`；`SkillCaster.SkillOpponent` 是（HP、SP、最大 SP、抵抗），沒有對手的最大 HP。
  - 「身上有增益時」這個條件、「施放輔助技能時機率放大」：都沒有。
- **回合開頭的順序**（`WogBattle`）：持續傷害 → 每回合回復 → 三方的 `ExpireAtRoundStart`（到期的效果在這裡失效）。所以回復那一步看到的是「上一回合結束時還在的效果」。
- **祈禱師加進戰鬥的東西**（2026-12-18 讀程式確認）：
  - 低血回復（`Rescue`）的檢查點：`WogBattle` 用 `rescueDue` 記下這次受到傷害的一方，在每一下的斬殺與反射之後、命中後效果（`StrikeLanded`）之前、每一招技能結算並記事件之後、每一跳持續傷害之後各檢查一次（`Rescue(atSeconds)`）；只有受到大於 0 的傷害才檢查。這次的四個零件都不造成傷害（`whileBuffed` 與放大後的每回合回復是回復，不是傷害），不需要新的檢查點；會碰到的只有兩個順序，見「新零件一」「新零件四」。
  - 一下打中之後的順序是：傷害 → 攻擊事件 → 斬殺 → 反射 → 低血回復 → 命中後效果。
  - `SkillTriggerKind` 現在是 `FollowUp`、`Endured`、`Reflected`、`Executed`、`Rescued`；前端 `battleEvents.ts` 的 `skillTriggerKinds`、`battleLog.ts`（玩家與怪物／寵物兩個分支）、`adventureData.ts` 的轉換都認得 `Rescued`。
  - `SkillPartRules.LevelPartsProblem` 的檢查串多了 `RestoreAmountProblem`（回復量恰好一種）與 `PriestPartsProblem`；後台存草稿（`SkillPartsCheck`）與預覽（`SkillPreviewText`）都只呼叫 `LevelPartsProblem` 與出手的檢查，`RoleProblem` 只在整份內容載入時跑：後台寫入時先跑紀錄的檢查（不過就回 400、草稿不變），通過就寫進草稿、再回報整份草稿載不載得起來（`ContentRecordService.SaveAsync`）——所以只放在 `RoleProblem` 的規則，後台寫入不會回 400，而是存進去之後草稿變成無效；預覽也擋不到。
  - 後台技能紀錄（`SkillRecord.cs`）的效果種類清單（`JsonDerivedType`）多了 `Cleanse`、`Rescue`；`RestoreEffectRecord` 的 `lowHitPoints` 是巢狀紀錄（兩個欄位都必填）；`StatChangeEffectRecord.Target` 直接用 Domain 的 `SkillTarget`，所以這個列舉加值會改到 admin 的 OpenAPI。
  - 判斷對象的程式都假設 `SkillTarget` 只有兩個值：`SkillCaster` 的 `Amplified`、`ApplyComposed` 兩處 `target == SkillTarget.Caster ? … : …`、`AfflictionRank`；`SkillPartRules` 的 `ActsOnCaster`、`LandsOnOpponent`、`HealthPointThresholdProblem`、`TriggerProblem`；`SkillSummary`（不是自己就寫「對手」）；admin 的 `SkillVo.skillTargets`、`skillEffectRows.ts` 與 `SkillEffectFields.tsx` 的 `onCaster`、`targetLabels`。
  - 測試假資料：job-13 已改成祈禱師、job-10 的「狂戰士」已改成劍士（`jobTexts.ts` 的 job-10 是 Swordsman）；這份文件列的舞者測試（`Dancer()`、`Damage_OfADancerWithoutEquipment`、各處的 `dancer` 變數與註解）都還在。
- **寵物**（規格 pet-combat）：帶寵物的戰鬥開場寵物不在場，每回合擲一次登場；寵物 HP 歸 0 就離場。寵物帶原怪物的技能。
- **舊名出現的地方**：見下面「改名的影響範圍」。
- **其他二階變更**：tier-two-priest 已實作並在 2026-12-18 封存；還沒實作的有 tier-two-mage、tier-two-fighter、tier-two-tamer、tier-two-hexer、tier-two-elemental-swordsman。重疊的地方見「和其他二階變更的先後」。

技能的數字來源是機制成品（`.design-work/work/mechanics/skilldata.py`）。**所有數字都是 Claude 擬的示意值**，這次照抄進內容檔，之後可以在後台改；平衡不在這次。

## Goals / Non-Goals

**Goals:**

- job-16 改名吟遊詩人，教葬心、戰歌、和聲，奧義是安可；每一級的內容照機制成品。
- 戰歌真的加到在場的寵物身上；做成通用零件，怪物與寵物帶到時也成立。
- 四個新零件都能在內容檔設定、後台表單可以編、說明文字會描述。
- 舊名在內容、前端、測試、主規格的例子裡換掉；留著的地方明列出來並說明為什麼留著。

**Non-Goals:**

- 不調數值平衡；吟遊詩人的成長、補正、權重、轉職條件、熟練度都不動。
- 不換立繪、職業圖示、職業背景（沿用 job-16 現有的圖）；不改任何畫面的版面，沒有設計稿。
- 不刪舊技能、不清存檔、沒有資料表變更、沒有 migration。
- 不做三階以上的職業；不做職業特性。
- 「我方」這次只開放給能力增減（`StatChange`）；我方的回復、減傷、護盾不做。
- 沉默機率的加成只開放給 `Silence`；暈眩的加成不做（暈眩是在對手行動時才擲，規則不同）。
- 安可不加倍當下的回復、對手身上的削弱、反射、機率與持續回合（見 Open Questions 1）。
- 不改任務標題「舞者修煉(…)」與道具名「舞者心得書LV1」（見 Open Questions 3）。
- recipe-180 不處理（見 Risks）。
- 完成後仍不部署 NAS（怪物重調之前都不部署）。

## Decisions

### 技能編號

| 編號 | 名稱 | 欄位 | 定位 | 級數 |
| --- | --- | --- | --- | --- |
| skill-751 | 葬心 | 主動 | 攻擊 | 10 |
| skill-752 | 戰歌 | 主動 | 輔助 | 10 |
| skill-753 | 和聲 | 被動 | 輔助（常駐） | 5 |
| skill-611 | 安可（原幻舞） | 被動 | 輔助（常駐） | 1 |

每個二階職業留 10 個編號（劍士 701 起、騎士 721、刺客 731、魔導師 741、格鬥家 761、祈禱師 771、馴獸師 781），吟遊詩人用 751～760。四招的 `timing` 都是 `BeforeAttack`。

新的葬心（skill-751）和舊的葬心（skill-384）同名、是兩筆不同的技能；舊的不改名、不刪，怪物繼續用。和騎士的反擊（skill-722 與 skill-153）同一個做法。

### 舊的七招只從職業拿掉

`job-skills.json` 的 job-16 七列換成三列（skill-751、752、753）。七招留在 `skills.json` 不動：怪物與海鳴角笛照用；學過的角色照樣列在「其他學過的技能」、可以升級與裝備（和劍士、騎士、刺客相同）。華爾滋（skill-492）還在內容裡，所以拿它當例子的規格（battle-turn-flow、skill-learning）不用改。

### 改名的影響範圍

要改的（全部列出；改完用 `git grep -n "舞者\|Dancer"` 在 backend、frontend、admin、tools 下確認只剩下面「不改」的那幾處）：

| 位置 | 現在 | 改成 |
| --- | --- | --- |
| `backend/content/jobs.json` job-16 的 `name` | 舞者 | 吟遊詩人 |
| `frontend/src/game/jobTexts.ts` 的 job-16 | `Dancer`、「舞步中夾帶追擊的舞者。」 | `Minstrel`、「以歌聲鼓舞夥伴、讓對手忘了出招的吟遊詩人。」 |
| `frontend/src/ui/character/testing.ts` 的二階名單 | `["job-16", "舞者", …]` | 吟遊詩人 |
| 主規格寫「舞者」的 10 條（character-stats「Jobs define the main stat and the HP and SP growth」；combat-formulas「Jobs define how damage is built」「A character's damage comes from its job, stats and equipment」「Hit compares a hit value with an evasion value」「Skill effects apply to the new battle values」「Attack events carry one entry per part」「A normal attack strikes with the sides the job names」；skill-strikes「A strike replaces the normal attack of that action」；content-draft「Records carry the combat settings」「Records carry the normal attack and the strike」） | 舞者 | 吟遊詩人；只改名稱，數值與其他文字不動（主對話 2026-12-16 的決定：做哪個職業就在那份提案一起改） |
| 後端測試裡對應上面例子的名稱（結構性，行為不變）：`WogBattleSkillTests` 的 `Dancer()` 與註解、`RoundResolverTests`、`SkillEffectTests`、`CombatFormulasTests` 的 `Damage_OfADancerWithoutEquipment`、`StatBreakdownTests` 的變數、`AdminJobTests` 的註解與變數 `dancer` | Dancer／舞者 | Minstrel／吟遊詩人，期望值不改 |
| `TierOneJobSkillsTests` 的「其他職業照舊」那一列 job-16 的七招 | 舊七招 | 拿掉這一列，改由新的內容測試檢查 |
| 讀正式內容 mission-334 的測試：`WogImportTests` 的 `Import_WritesSkillCondition`、`Import_RestoresPrerequisitesOfMissionsNowImported` | mission-334、skill-384 | 改指 mission-337／skill-267 Lv 2（前置同樣是 mission-317），見「規格裡的例子」 |
| 讀正式內容 mission-334 的測試：`MissionResponseTests.RequiredSkill_CarriesTheLearnedLevel` | mission-334、skill-384 | 改用測試內容裡帶 `requiredSkill` 的任務（`test-order-gate`，要求 `burst` Lv 2） |
| 前端 `MissionsScreen.test.tsx` 自建的任務資料 | 編號寫 mission-334、技能寫葬心 | 改成不像正式內容的編號與名稱（資料是測試自建的，不改也不會紅） |

英文副標用 Minstrel（Claude 的決定、可改）：`jobTexts.ts` 裡樂手（job-9）的副標已經是 Bard，兩個職業不能同名；戰鬥圖的產圖紀錄（`docs/art/prompts/demo/BattleCodexTier2.md`）也已經用 minstrel 稱吟遊詩人。見 Open Questions 2。

職業介紹「以歌聲鼓舞夥伴、讓對手忘了出招的吟遊詩人。」是 Claude 擬的（可改），不是機制成品的原句；成品職業頁的句子是「歌聲所到之處，敵人忘了怎麼出招」與一段背景，`jobTexts.ts` 的介紹是一句話、其他職業都以職業名結尾，所以照那個格式另寫。

不改、留著的：

| 位置 | 為什麼留著 |
| --- | --- |
| mission-253「舞者修煉(毀滅之舞)」、mission-254「舞者修煉(友情之舞)」的標題與敘述 | 原版任務文字；劍士、騎士、馴獸師的同類任務也沒有改。見 Open Questions 3 |
| 道具「舞者心得書LV1」（item-1859），以及提到它的規格 bag-screen、item-use、測試 `inventory.test.ts`、`InventoryEndpointsTests`、`TestContent/items.json` | 道具名，不是職業名 |
| 主規格 bag-screen「Item details」、item-use「No item gives proficiency or skill points」裡的「舞者心得書LV1」 | 道具名稱，原版文字，不改 |
| `docs/research`、`docs/superpowers`、`docs/art/prompts/demo`（AssetsJBg.md、AssetsJJob.md、BattleCodex.md、generations.jsonl） | 歷史文件與產圖紀錄，圖也沒有換 |
| 圖檔清單裡的 `job-backgrounds/job-16`、`job-icons/job-16`、`job-scenes/job-16` | 以編號為鍵，沿用舊圖 |

### 規格裡的例子

- 拿舞者當例子的 10 條主規格條文：這次一起改成吟遊詩人（清單見「改名的影響範圍」）。差異是以 2026-12-18 祈禱師封存後的主規格全文為底、只換名稱。其中 character-stats 與 combat-formulas 的兩張職業表是全職業共用的大表，前後的變更各改自己那一列：這兩條已經帶著祈禱師改好的 job-13 祈禱師與 job-10 劍士，只改 job-16 自己那一列；主規格之後若再變，開工前（tasks 1.1）以當時的主規格為底再併一次。
- 拿 mission-334／skill-384 當例子、而任務要移除的 4 條：
  - mission-objectives「A mission can require a skill level」、missions「Board details for the mission board screen」、missions-screen「Mission sheet」：改成不指名正式任務（「一個要求某技能 Lv 2 的任務」）。這三條講的是任務規則，不是正式內容有哪些任務；對應的後端測試改用測試內容裡帶 `requiredSkill` 的任務。
  - wog-content-import「A skill condition is imported」：這條講的是正式內容照原版匯入了技能條件，只能指正式任務（匯入腳本已經退役，`WogImportTests` 釘的是正式內容檔）。改指 mission-337／skill-267（氣波）Lv 2：照實作順序，這個變更做完時 mission-337 還在。mission-337 之後由 tier-two-fighter 移除，這個情境的去留由那份變更決定（Claude 的決定、可改）。
- missions「Completing a mission」的「The official missions grant no skill for now」與 wog-content-import 的例外清單各加上這次移除的編號。

### mission-334、335、336 與 monster-485 移出內容

job-16 不再教舊葬心（skill-384）之後，mission-334 要求的技能沒有任何職業教。照使用者 2026-12-13、2026-12-14 對劍士、騎士、刺客同類任務的決定處理：

| 編號 | 名稱 | 為什麼移除 |
| --- | --- | --- |
| mission-334 | 希望之歌．狂氣之舞(1) | 要求 skill-384 Lv 2，沒有職業教了 |
| mission-335 | 希望之歌．狂氣之舞(2) | 前置是 mission-334 |
| mission-336 | 希望之歌．狂氣之舞(3) | 前置是 mission-335 |
| monster-485 | 聖獸 舞龍 | 只為 mission-336 存在，連同它的 4 列遭遇與 3 列怪物技能 |

monster-183 與 monster-484 是一般怪物，留著。item-3267 與 recipe-180 留在內容裡不動。沒有考慮「把 mission-334 改成要求新的葬心」：那是改任務內容，使用者對同類任務的決定是移除。

### 葬心：現有的出手加沉默機率的加成

每一級一筆出手：`{ "source": "Spirit", "percent": <該級>, "damageType": "Magic", "judgedAs": "Magic", "onHit": [{ "kind": "Silence", "chance": <該級>, "rounds": 2 }] }`（Lv 10 的 `rounds` 是 3）。Lv 5 起 `Silence` 多帶 `"chanceBonus": { "opponentHitPointsAbove": 50, "amount": 15 }`。條件 `Chance` 100、消耗 `SkillPoints`。

因為傷害來自精神，戰歌的魔法傷害加成不會加強葬心（現有規則，機制成品也寫「傷害用精神代替魔法傷害計算」）。

### 新零件一：沉默機率在對手 HP 高時加成（`chanceBonus`）

- `Silence` 可以帶 `chanceBonus`：`opponentHitPointsAbove`（1～99）與 `amount`（1～100 的整數，百分點）。
- 擲封鎖的當下，被封鎖的那一方 HP × 100 大於 `opponentHitPointsAbove` × 最大 HP 時，機率加上 `amount`，最多 100；之後照舊乘上 1 − 對手的異常狀態抵抗。
- 放在 `onHit` 時，看的是命中後效果結算當下的 HP：那一下的傷害、斬殺、反射帶的回復都結算完之後（Claude 的決定、可改；和現有程式呼叫 `StrikeLanded` 的位置一致）。祈禱師加的低血回復（`Rescue`）也排在 `StrikeLanded` 之前，所以對手被這一下打到門檻以下、當場回復之後的 HP 才是擲沉默時看的 HP（2026-12-18 照同一個原則補上的推論、可改；規格多一個情境）。
- 放在一級的效果清單時，看的是技能發動當下的 HP，同一次發動自己的削減目前 HP（`PercentDamage`）還沒扣（Claude 的決定、可改；現有程式是先擲封鎖、之後才把這次發動的傷害扣到對手身上）。
- 可以放在一級的效果清單或出手的 `onHit`；玩家、怪物、寵物都一樣。
- 說明文字：`命中後 封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +15），2 回合`。

### 戰歌：對象是我方的能力增減

每一級兩個效果：`{ "kind": "StatChange", "target": "OwnSide", "stat": "PhysicalDamage", "percent": <該級>, "rounds": <該級> }` 與 `MagicDamage` 的同一筆。Lv 5 起加 `{ "kind": "StatChange", "target": "Caster", "stat": "HitRating", "percent": 10, "rounds": <該級> }`——命中只給自己（Claude 的決定：機制成品寫「期間命中值提高 10%」沒有提寵物，而「寵物算不算我方」的規則是只有寫明「自身與寵物」的才給）。Lv 10 再加 `{ "kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 10, "rounds": 5 }`（照 tier-two-priest 定義的欄位）。

### 新零件二：對象「我方」（`OwnSide`）

- `StatChange` 的 `target` 多一個值 `OwnSide`。施放者自己照 `Caster` 的規則吃到；同一方的夥伴——主角的夥伴是在場的寵物，寵物的夥伴是主角——在效果生效期間也吃到同樣的值，算在夥伴自己的那一項能力上，和夥伴自己的增減照現有規則合併。
- 像光環：效果的回合數只跟著施放者算。寵物在效果期間才登場，登場後吃剩下的回合；寵物離場不影響主角身上的效果；施放者是寵物而牠倒下離場時，主角身上的那一份跟著結束。
- 怪物沒有夥伴，`OwnSide` 對牠等於 `Caster`。平衡報告不帶寵物，也等於 `Caster`。
- 施放者的放大（合奏、安可）會一起放大給夥伴的那一份（正值才放大）；夥伴自己的合奏不會放大收到的值，也不把它算進招數。
- 只開放 `percent` 或 `amount`（不接受 `scaling`：照誰的能力算會有歧義）；只能放在輔助技能，有發動條件的一級或常駐的一級都可以；不能放在 `onHit`，不能帶 `trigger`、`when`、`whileHitPointsBelow`、`openingRounds`、`extension`。
- 攻擊技能不能有 `OwnSide`，載入拒絕（Claude 的決定、可改）：攻擊技能作用在自己身上的效果只算在那一次出手（battle-turn-flow 的規則），夥伴跟著吃一次出手的時間沒有意義，也避免繞過「攻擊技能自己身上的效果最多 1 回合」。
- 效果自己的 `chance`：有發動條件的一級可以帶，照現有規則發動時擲一次，沒擲中時這次發動期間自己與夥伴都不吃；常駐的一級不能帶（現有規則「常駐效果不能有機率」）（Claude 的決定、可改）。
- `stacking` 這次不處理：現在任何 `StatChange` 帶 `stacking` 都會在讀取時被拒。tier-two-fighter（排在後面）開放能力增減的 `stacking` 時，要在它的規格加上「`OwnSide` 不能帶 `stacking`」。
- 說明文字把「自己」換成「自己與寵物」：`自己與寵物物理傷害 +15%，3 回合`。誰帶這一招都是同一句（Claude 的決定、可改）：說明文字跟著技能、不跟著持有者；孵成寵物的怪物帶這一招時，寵物頁看到的也是「自己與寵物」，實際是寵物與主角。目前正式內容沒有怪物帶 `OwnSide`，之後真的給怪物用再決定要不要分寫。
- 規格 pet-combat「Effects stay with the combatant they belong to」跟著改：其他效果仍留在各自身上。
- 沒有採用的做法：(a) 把效果複製一份掛到寵物的 `SkillCaster`——寵物後來才登場、回合數與放大要兩邊同步，容易不一致；(b) 只在戰歌寫死——不通用。

### 和聲：常駐、有增益時才回復

每一級：`{ "kind": "RestoreOverTime", "resource": "HitPoints", "percentOfMaximum": <該級>, "rounds": 0, "whileBuffed": true }`；Lv 5 再加一筆 `SkillPoints`、`percentOfMaximum` 2、同樣 `whileBuffed`。沒有條件、沒有消耗（常駐）。

### 新零件三：每回合回復限定有增益時（`whileBuffed`）

- 常駐一級的 `RestoreOverTime` 可以帶 `"whileBuffed": true`：回復那一步只有持有者「身上有增益」時才回復，其他規則照 tier-two-priest 的常駐回復（不佔戰鬥時間、有回復量才記一筆 `lasting` 的技能事件、合奏不放大）。戰報沿用現有句子「和聲持續作用，你回復 N 點 HP。」和聲 Lv 5 同一步回 HP 也回 SP 時，照現有規則同一招合成一筆事件（帶 heal 與 SP gain），戰報寫成 HP、SP 兩行（現有的 `describeLasting`）。
- 「身上有增益」的定義（Claude 的決定、可改；機制成品的草稿是「有持續回合、加在自己身上的正面效果，常駐不算」）：上一回合結束時，持有者身上有至少一個**仍在生效、作用在自己身上的正向效果**。逐個效果判斷，不是看技能還在不在持續：
  - 算的效果種類只有四種：對象是 `Caster` 或 `OwnSide`、值是正的 `StatChange`；`DamageReduction`；`RestoreOverTime`；`Reflect`。來自持有者自己有發動條件的技能（攻擊或輔助都可以），而且那個效果當下仍在生效——還在自己的回合數（含延長）內、發動時自己的機率有擲中、帶 `whileHitPointsBelow` 的要當下 HP 低於門檻。`onHit` 或 `when` 觸發後生效的效果，生效期間一樣算。
  - 或者夥伴的 `OwnSide` 正值增減正落在持有者身上。
  - 不算的：技能還在持續、但算得上的效果已經結束（例如同一招的增益 2 回合、削弱 5 回合，第 3 回合起不算）；攻擊技能只在那一次出手生效的自己增減（出手結束就失效）；其他種類的效果（不耗 SP、必定命中／暴擊、追加傷害、連打、屬性等）；常駐技能；對手身上的削弱；負值；密藥。
  - 這些答案都和現有程式判斷「效果是否生效」的方式（`SkillCaster` 的 `ActiveEffects`）一致，實作時直接沿用。
  - 祈禱師的零件照上面的規則：有發動條件的一級裡照最大值比例的 `RestoreOverTime` 算（種類是 `RestoreOverTime`）；解除減益（`Cleanse`）、當下的回復（含 `lowHitPoints`）是其他種類，不算；低血回復（`Rescue`）與常駐的每回合回復（默禱）是常駐技能，不算。
- 用「上一回合結束時」是因為回復那一步排在到期處理之前（見 Context）：第 N 回合施放、持續 3 回合的戰歌，會在第 N+1、N+2、N+3 回合開頭各讓和聲回復一次；第 1 回合一定不回復。
- 只能放在常駐一級的 `RestoreOverTime`；`false` 等同沒寫。
- 說明文字前綴「有增益時 」：`有增益時 每回合回復 HP 最大值×1.5%`。

### 安可：施放時放大

skill-611 改名安可，一級、學習金額 0、常駐，效果 `{ "kind": "CastAmplify", "chance": 25, "percent": 100, "rounds": 0 }`。原本的迴避率 +10 拿掉。奧義要職業熟練度練滿才拿得到，任何職業裝上都有效（現有的奧義規則）。

### 新零件四：施放時放大（`CastAmplify`）

- 常駐效果，欄位 `chance`（1～100）與 `percent`（大於 0）。這個 `chance` 是零件自己的欄位，不是「常駐效果不能有機率」擋的那個通用機率。
- 持有者發動一招**有發動條件、定位是輔助**的技能（不分時機：出手前、命中後、回合結束、普通攻擊命中後都算），而且那一級的效果清單裡至少有一個會被放大的值（不看 `onHit` 與帶 `when` 的效果）時擲一次。成功：那次發動在它持續的期間，會被放大的值乘上 1 + `percent` ÷ 100。
- 擲骰的位置（Claude 的決定、可改）：那次發動的最後一個骰——條件的機率、效果自己的機率、封鎖都擲完之後。可以放大的效果自己的機率沒擲中時照樣擲（看的是那一級有沒有這種值，不看擲骰結果），成功也照樣記事件。
- 會被放大的值和合奏相同：對象是 `Caster` 或 `OwnSide` 的正值 `StatChange`（`percent`、`amount`，以及用能力換算（`scaling`）算出來的值；`OwnSide` 不能有 `scaling`，所以換算的只會是 `Caster` 的）、`DamageReduction` 的 `percent`、`RestoreOverTime` 每次的回復量。回合數、機率、對手身上的效果、當下的回復都不變（機制成品：「加倍的是效果的數值，不是持續回合」）。和合奏相乘。
- 成功時緊接在那一招的技能事件後面記一筆技能事件：技能是帶 `CastAmplify` 的那一招、`triggered` 為真、`triggerKind` 是 `Amplified`，和那一招同一個時間、不佔戰鬥時間、沒有消耗。沒成功不記。那一招同時削減對手 HP（`PercentDamage`）而觸發對手的低血回復時，`Amplified` 排在對手的 `Rescued` 之前（2026-12-18 照「緊接在後面」補上的推論、可改；現有程式是記完施放事件就檢查低血回復，實作時要把 `Amplified` 插在兩者之間；規格多一個情境）。
- 和祈禱師的零件：治癒術這種只有當下回復與解除減益的一級沒有會被放大的值，不擲；低血回復（`Rescue`）與常駐的每回合回復是常駐技能，不會被放大。
- 持有者有好幾個 `CastAmplify` 時各擲各的（照技能欄順序、同一招裡照效果順序），成功的 `percent` 相加；每一招有擲中的各記一筆 `Amplified` 事件，照技能欄順序。
- 只能放在常駐一級的效果清單，`rounds` 0；不能放在 `onHit`，不能帶 `when`、`trigger`、`whileHitPointsBelow`、`openingRounds`。
- 說明文字：`施放輔助技能時 25% 機率，這次的增益效果 +100%`。
- 2026-12-18 補記：放大的範圍含用能力換算（`scaling`）的 `StatChange`，和合奏（`BuffAmplify`）一致。Codex 審查指出 skill-effects 那條 Requirement 原文只寫 `percent` 或 `amount`、漏了換算的值，而程式本來就會放大；主對話決定改規格（改成「the `percent`, `amount` or scaled value」）、程式不動，使用者已知。

### 戰報與畫面

- `BattleEvents.cs` 的 `SkillTriggerKind`（現在到 `Rescued`）多 `Amplified`；OpenAPI 與前端 `schema.ts` 重新產生（不手改）；前端照 `Rescued` 的做法：`battleEvents.ts` 的 `skillTriggerKinds`、`battleLog.ts` 玩家與怪物／寵物兩個分支跟著認得，`adventureData.ts` 的轉換靠 `skillTriggerKinds` 不用另外改。
- 戰報兩句：玩家「`<技能>`！這次的增益效果提高了。」、怪物與寵物「`<名字>`的`<技能>`！這次的增益效果提高了。」舞台不播技能發動的演出、不顯示數字。
- 沉默的戰報（2026-12-18 主對話的決定；實機時發現葬心沉默了怪物、戰報卻沒有寫，規格原本沒定這一句）：主角或寵物的技能事件帶的沉默回合大於 0 時，在那一招的句子後面寫一句淡色的「`<怪物>`被沉默了。」；沉默回合是 0 的事件不寫。怪物沉默主角時這次不加句子。規格在 adventure-screen 的情境「The player silences the monster」。
- 給寵物的戰歌不另外記事件；戰歌自己的技能事件照舊。和聲的回復用現有的「持續作用」句子。
- 不改版面、不新增動畫。

### 學習金額與說明文字

- 學習金額照前例：10 級的招 5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000；5 級的招 5,000／40,000／180,000／520,000／1,200,000；奧義 0。
- 主動技能的發動條件是 `Chance` 100。
- 這份規格三張技能表與安可的所有數字都是機制成品的示意值（Claude 擬的，沒有模擬過），之後可以在後台改；規格的表只是這次內容的依據，不代表數值已經定案。
- `description`（四句都是 Claude 擬的、可改，機制成品沒有這幾句；可在後台改）：葬心「一段叫人心頭發冷的旋律，聽見的人忘了怎麼出招。」、戰歌「唱給並肩作戰的夥伴聽，歌聲不停，鬥志不減。」、和聲「歌聲還在的時候，傷口也跟著慢慢癒合。」、安可「再來一次——這回唱得更響。」
- 效果的說明文字由 `SkillSummary` 產生，例句見 skill-effects 的規格（2026-12-16 對過 `SkillSummary` 現有的用字與 tier-two-priest 的例句：「自己…」「封鎖對手技能 機率 N%」「每回合回復 HP 最大值×N%」「命中」都一致）；實作時發現不合就停下回報，由主對話改規格。

### 圖示

四張技能圖示（skill-751、752、753、611）由 EBO-design 產，拿到後用 `tools/assets` 的 `import` 匯入 R2 並更新清單。圖到之前畫面顯示技能的佔位圖，不擋其他任務。

### 和其他二階變更的先後

主對話定的實作順序：tier-two-priest → **tier-two-bard** → tier-two-mage → tier-two-fighter → tier-two-elemental-swordsman → tier-two-hexer → tier-two-tamer。

- **tier-two-priest 已經做完（2026-12-18 封存），「每回合回復可以常駐、可以照最大值比例」的規則在主規格與程式裡**（skill-effects「Restoring over rounds」）：常駐的回復每回合都回、順序是主角 → 在場的寵物 → 怪物、寵物只在場的回合回、被沉默照常、事件記在當下的戰鬥時間不推進時鐘、合奏不放大。這個變更直接用它的欄位 `percentOfMaximum` 與常駐規則，不另外改那一條；`whileBuffed` 是加在它上面的新條文。
- **這個變更的 17 條 MODIFIED 已在 2026-12-18 以祈禱師封存後的主規格（commit 4260928d）重併**：每一條以主規格當時的全文為底，套上這個變更原本相對於舊主規格（commit 39247113）的改動；逐條比對過「重併後和現在主規格的差異」等於「原本和舊主規格的差異」。
- **2026-12-18 驗收後多一條 MODIFIED（共 18 條）**：skill-strikes「Attack skill levels can define a strike」，以當時的主規格全文為底，只改情境「Only the new skills have strikes」的技能清單——主規格寫 skill-701、703、705、708 四招，劍士、騎士、刺客、祈禱師加了 skill-711、721、731、771 時沒有跟著改，這次再加 skill-751，改成正式內容實際的九招（和 `JsonGameContentTests.Only_the_new_skills_have_strikes` 的清單相同）。上面與 tasks 1.1 寫的「17 條」是這之前的數字。
  - 主規格有變、兩邊都要留的 5 條：adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」（保留祈禱師的 `Rescued`、兩句戰報、「A rescue after enduring」與兩個常駐回復的情境，再加 `Amplified`；`triggerKind` 的清單是 `FollowUp`、`Endured`、`Reflected`、`Executed`、`Rescued`、`Amplified`）；missions「Completing a mission」（移除清單在祈禱師的 mission-331～333、monster-483 後面接 mission-334～336、monster-485）；wog-content-import「Missions, monsters and recipes use the extended rules」（例外的任務怪是 monster-473、475、476、483、485 五隻，保留「忙碌的一天」的情境）；character-stats「Jobs define the main stat and the HP and SP growth」與 combat-formulas「Jobs define how damage is built」（保留 job-10 劍士、job-13 祈禱師，只改 job-16 那一列）。
  - 其餘 12 條祈禱師沒有改到主規格的那一條，差異和原本相同。
  - 這個變更 ADDED 的條文和主規格現有條文沒有同名的。
  - 主規格在開工前又變了的話，tasks 1.1 再併一次；封存前 tasks 5.3 再對一次。
- 排在後面的變更同樣以當時的主規格為底：adventure-screen 那一條的 `triggerKind`（魔導師加 `Delayed`、馴獸師加 `PetRevived`）、missions 與 wog-content-import 的清單（魔導師、格鬥家）都要保留這次加的 `Amplified` 與 mission-334～336、monster-485。
- wog-content-import「A skill condition is imported」這次改指 mission-337；tier-two-fighter 移除 mission-337 時決定這個情境的去留。
- tier-two-fighter 開放能力增減的 `stacking` 時，要加上「`OwnSide` 不能帶 `stacking`」。
- tier-two-tamer（最後做）會加對象 `Pet`（只給寵物），並且也要改 pet-combat「Effects stay with the combatant they belong to」：它以這個變更封存後的條文為底，再加自己的句子。寵物身上各種增減的套用順序是「寵物自己的 → 主角 `target: Pet` 的 → 主角 `OwnSide` 的 → 怪物的」；這個變更實作時先照「寵物自己的 → 主角 `OwnSide` 的 → 怪物落在寵物身上的」做（主角那一邊是「主角自己的 → 寵物 `OwnSide` 的 → 怪物的」），留好中間插入 `Pet` 的位置。
- 主規格兩張職業表與例子裡的舊職業名：各職業的提案改自己那一列（主對話 2026-12-16 的決定）；排在後面的變更重併時要保留這次改好的 job-16 那一列。
- 祈禱師的「解除減益」（`Cleanse`）解的是對手加在自己身上的減益，和這次的增益定義不相干。

### 硬規則

- 遊戲規則只在 Domain：四個零件的結算在 `SkillCaster`、`WogBattle`；Api 不做計算。
- 載入檢查分兩層（照現有做法）：放在哪裡、數值範圍、能不能和別的欄位一起用，寫在 Domain 的 `SkillPartRules.LevelPartsProblem`（內容載入、後台存草稿與後台預覽共用；照 `PriestPartsProblem` 的做法加一個這次零件的檢查接進去）；欄位寫在不認得它的效果種類上（`DamageReduction` 帶 `target`、`Restore` 帶 `whileBuffed`、`Stun` 帶 `chanceBonus`），由 Infrastructure 的 `SkillPartsReader` 的欄位白名單擋下——Domain 的型別本來就放不進這些欄位，後台的紀錄型別也一樣。
- 祈禱師審查的教訓（2026-12-18）：後台的紀錄能表達出來的錯，都要由 `SkillPartRules` 擋，不能只靠 `SkillPartsReader`——存草稿與預覽走的是紀錄轉成 Domain 型別再呼叫 `LevelPartsProblem`，不經過 reader。這次屬於這一類的：`OwnSide` 帶 `scaling`、`chanceBonus` 的兩個數值範圍、`whileBuffed` 放在有發動條件的一級、`CastAmplify` 的 `chance`／`percent`／`rounds` 與放的位置。`chanceBonus` 在後台紀錄裡照 `lowHitPoints` 做成兩個欄位都必填的巢狀紀錄，所以「少一個欄位」只會出現在內容檔，由 reader 擋。
- 攻擊技能不能有 `OwnSide` 要看技能的定位：`LevelPartsProblem` 本來就收 `role`，檢查放在那裡（2026-12-18 改的；原本寫「和 `RoleProblem` 放在一起」，但 `RoleProblem` 只在整份內容載入時跑，後台寫入不會因此回 400、預覽也擋不到，和 skill-effects「The bard parts are refused where they are not supported」「checking a draft SHALL refuse」、content-draft「回 400 且草稿不變」對不上）。
- 內容只改 `backend/content/*.json`，用完整名稱：`OwnSide`、`chanceBonus`（`opponentHitPointsAbove`、`amount`）、`whileBuffed`、`CastAmplify`（`chance`、`percent`）。
- `backend/openapi`、`frontend/src/api/schema.ts`、`admin/src/api/schema.ts` 是產生檔，用 `dotnet build` 與 `pnpm generate:api` 重新產生。
- 後台只寫草稿；admin endpoint 不新增。
- 資料表、migration、scaffold 產生檔：不涉及。
- 錯誤只回代碼：不新增錯誤代碼（後台草稿被拒照舊回 400 與載入訊息）。
- 不寫操作說明文字；戰報句子只描述發生的事。

## Implementation Contract

**行為**

- 職業列表與職業頁：job-16 顯示「吟遊詩人」、副標 Minstrel，列出葬心、戰歌、和聲與奧義安可；轉職條件仍是樂手熟練度 Lv 3。
- 學過舊七招的角色：舊技能列在其他學過的技能，可升級、可裝備。
- 戰鬥：葬心打一下精神倍率的魔法傷害並擲沉默；戰歌期間主角與在場的寵物的物理、魔法傷害都提高；和聲在身上有增益的回合開頭回復；安可成功時多一句戰報，那次輔助技能的增益數值加倍。
- 任務板不再有 mission-334、335、336；冒險遇不到 monster-485。

**資料形狀**

- 內容檔的新欄位與新種類見各「新零件」小節的 JSON；後台技能紀錄用同樣的名稱。
- 戰鬥 API 的技能事件 `triggerKind` 多一個值 `Amplified`，其他欄位不變。

**失敗時**

- 內容檔或後台草稿違反新零件的放置規則：載入丟 `GameContentException`（點名技能與等級），後台回 400 且草稿不變。
- 沒有寵物或寵物不在場：`OwnSide` 只作用在施放者，不報錯。

**驗收**

- 規格每個情境、每張例表的每一列都有通過的測試；`git grep` 確認舊名只剩「不改、留著的」那幾處。
- 平衡報告重存基準，job-16 以外的列若有變要找出原因。
- 實機：轉成吟遊詩人、學三招、帶寵物打一段，逐格確認戰歌期間寵物的傷害數字變高、和聲的回復出現在有增益的回合、說明文字和規格的表一致；後台能打開並修改四招的新欄位。
- `./scripts/check.sh` exit code 0。

**範圍內**：job-16 的名稱與職業文字、三招與奧義的內容、四個新零件（Domain、載入、說明文字、後台）、`Amplified` 事件與戰報、pet-combat 的條文、移除三個任務與一隻任務怪、主規格寫「舞者」的 10 條與指名 mission-334 的四條規格例子、對應的測試、圖示匯入。

**範圍外**：見 Non-Goals。

## Risks / Trade-offs

- [recipe-180 暫時做不出來] 材料 item-3267 的來源（mission-336）移除了 → 和先前幾條職業任務線相同（魔導師的 recipe-178、祈禱師的 recipe-179）；已經拿到材料的存檔不受影響。要不要另給來源由使用者決定。
- [我方效果讓寵物戰鬥的組合變多] 寵物登場的時機、離場、放大三者交錯 → 規格各寫一個情境，測試在 `WogBattle` 層級照情境寫。
- [「有增益」看的是上一回合結束時] 戰歌到期的那個回合開頭和聲還會回復一次 → 這是照現有的回合順序定的，規格用例表寫死；使用者覺得不直覺時再改。
- [安可的事件和施放事件同一時間] 兩筆事件擠在同一個時間點 → 前端測試與實機逐格確認播放順序；有問題就回報。
- [多個變更改同一條規格] 見「和其他二階變更的先後」→ tasks 1.1 在動工前以當時的主規格重併，封存前再對一次。
- [兩張職業大表被好幾個變更改] 整條取代時會把別人改好的列蓋回去 → 1.1 與 5.3 以當時的主規格為底、只改 job-16 那一列。
- [數字是示意值] 戰歌加到寵物、安可加倍可能偏強 → 平衡不在這次，報告只記錄變化。
- [英文副標與樂手撞名的處理是 Claude 定的] → Open Questions 2。

## Open Questions

1. 安可「效果加倍」的範圍：預設只加倍增益的數值（自己與我方的正向能力增減、減傷、每回合回復量），不含當下的回復（例如其他職業的治癒術）、對手身上的削弱、反射。要不要把當下的回復也算進去？
2. 吟遊詩人的英文副標用 Minstrel 可以嗎？（Bard 已經是樂手的副標；另一個做法是樂手改別的、吟遊詩人用 Bard。）
3. mission-253、mission-254 標題裡的「舞者修煉」與道具「舞者心得書LV1」預設不改（原版文字，其他改名的職業也沒改）。要不要這次一起改？
4. 戰歌 Lv 5 的命中值 +10% 預設只給自己，不給寵物，可以嗎？
5. 和聲的「有增益」預設不含密藥與常駐效果、含夥伴給的我方增益，可以嗎？
6. recipe-180 要不要另外給材料來源，或先不管？

## 給主對話

- **機制成品要回頭更新**（`.design-work/work/mechanics`，「EBO 遊戲機制」成品）：吟遊詩人做完後，把葬心、戰歌、和聲、安可標成已做進遊戲，並補上這次定下來、成品還沒寫的規則——「身上有增益」的逐效果定義（plan-interactions 的草稿是一句話）、安可的擲骰位置與放大範圍、沉默機率加成看哪個時間點的 HP、`OwnSide` 不能放在攻擊技能、戰歌的命中只給自己。Open Questions 有改動時一起更新。
- **舊職業名：做哪個職業就在那份提案一起改**（主對話 2026-12-16 的決定）。這份已經把寫「舞者」的 10 條加回來。2026-12-16 查其他提案（沒有去改，2026-12-18 沒有重查）：tier-two-tamer 已經這樣做（character-stats、combat-formulas 兩張表與 item-use 的情境）；tier-two-fighter 的 design 還寫「主規格的表不改、等二階做完一次整理」，沒有這幾條的差異，要補。job-10 的舊名（狂戰士／Berserker）祈禱師已經改完。
- **2026-12-18 對齊祈禱師時補上的兩個推論，請確認**：(1) 葬心這類 `onHit` 沉默的機率加成，看的是對手低血回復（`Rescue`）之後的 HP；(2) 安可的 `Amplified` 事件排在那一招觸發的對手 `Rescued` 事件之前。兩個都寫進 skill-effects 的差異各一個情境，不同意就拿掉那兩個情境與 design 對應的句子。
- **tier-two-mage、tier-two-fighter 的 wog-content-import 差異**目前還照抄「mission-334／skill-384」那個情境；這個變更封存後主規格會變成 mission-337／skill-267，它們重併時會跟著換，fighter 要決定情境的去留。
- 數字都是示意值；安可擲中時戰歌 Lv 10 每回合回 20% 最大 SP、5 回合回滿（冷卻 7），平衡時留意。
