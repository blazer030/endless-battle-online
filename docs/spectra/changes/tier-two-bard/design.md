## Context

現況（2026-12-15 開檔確認；標「推測」的沒有確認）：

- **職業**：`backend/content/jobs.json` 的 job-16 叫舞者，二階、上一階是樂手（job-9）、轉職條件是樂手熟練度 Lv 3、主能力精神、傷害權重精神 1.1／敏捷 0.6、物理倍率 0.3、魔法倍率 0.7、穩定度 70、普通攻擊兩面，`masterySkillId` 是 skill-611。
- **舊技能**：`job-skills.json` 的 job-16 教七招：skill-278 力量之舞、skill-286 魔力之舞、skill-294 敏捷之舞、skill-302 毀滅之舞、skill-384 葬心、skill-482 熱情律動、skill-492 華爾滋。沒有別的職業教這七招。怪物技能用到 skill-278（9 列）、skill-286（6 列）、skill-302（4 列）、skill-384（2 列：monster-471、monster-485）；武器「海鳴角笛」三件（item-1832、item-2338、item-2339）附帶 skill-294。
- **奧義**：skill-611「幻舞」是暫代內容（被動、1 級、迴避率 +10 點），怪物與道具都沒有用到。
- **任務**：mission-334「希望之歌．狂氣之舞(1)」要求 job-16 與 skill-384 Lv 2（前置 mission-317）；mission-335 的前置是 mission-334；mission-336 的前置是 mission-335，要打 monster-485 五隻，獎勵 item-3267「狂氣之星」。沒有任務以 mission-336 為前置。monster-485「聖獸 舞龍」的 `missionId` 是 mission-336，`encounters.json` 有 4 列、`monster-skills.json` 有 3 列。mission-334 要交的寵物 monster-183 與 mission-335 要的道具來源 monster-484 都是一般怪物（沒有 `missionId`）。item-3267 是 recipe-180 的材料，沒有別的來源。mission-253「舞者修煉(毀滅之舞)」、mission-254「舞者修煉(友情之舞)」只要求 job-16、沒有技能條件。
- **現有零件能表達的**（`SkillParts.cs`、`SkillStrike.cs`、`SkillCaster.cs`、`SkillPartsReader.cs`、`SkillSummary.cs`）：
  - 出手來源 `Spirit`（要帶 `judgedAs`）；規格 skill-strikes 寫明能力來源的傷害不吃物理／魔法傷害的增減。
  - 出手的 `onHit` 可以放 `Silence`（`SkillCaster.Trigger` 會擲封鎖，機率乘上 1 − 對手的異常狀態抵抗）。
  - 自己的 `StatChange`（`PhysicalDamage`、`MagicDamage`、`HitRating` 的百分比、持續幾回合）；`BuffAmplify`（合奏）。
  - `RestoreOverTime` 只接受 `scaling`、`rounds` 至少 1，不能放在常駐的一級。
- **現有程式不能表達的**：
  - 自己與寵物一起吃的能力增減：`SkillTarget` 只有 `Caster`、`Opponent`；`WogBattle` 裡主角、寵物、怪物各有一個 `SkillCaster`，寵物只吃自己的效果。規格 pet-combat「Effects stay with the combatant they belong to」寫明這個對象留給之後的變更。
  - 沉默機率依對手 HP 加成：`SilenceEffect` 只有固定的 `Chance` 與 `Rounds`；`SkillCaster.SkillOpponent` 沒有對手的最大 HP。
  - 每回合回復照最大值比例、可以常駐：現在不行；同時在寫的變更 tier-two-priest 已經定義了這個零件（它的 skill-effects「Restoring over rounds」）。
  - 「身上有增益時」這個條件、「施放輔助技能時機率放大」：都沒有。
- **回合開頭的順序**（`WogBattle`）：持續傷害 → 每回合回復 → 三方的 `ExpireAtRoundStart`（到期的效果在這裡失效）。所以回復那一步看到的是「上一回合結束時還在的效果」。
- **寵物**（規格 pet-combat）：帶寵物的戰鬥開場寵物不在場，每回合擲一次登場；寵物 HP 歸 0 就離場。寵物帶原怪物的技能。
- **舊名出現的地方**：見下面「改名的影響範圍」。
- **同時在寫的其他二階變更**（都還沒實作）：tier-two-priest、tier-two-mage、tier-two-fighter、tier-two-tamer、tier-two-hexer、tier-two-elemental-swordsman。重疊的地方見「和其他二階變更的先後」。

技能的數字來源是機制成品（`.design-work/work/mechanics/skilldata.py`）。**所有數字都是 Claude 擬的示意值**，這次照抄進內容檔，之後可以在後台改；平衡不在這次。

## Goals / Non-Goals

**Goals:**

- job-16 改名吟遊詩人，教葬心、戰歌、和聲，奧義是安可；每一級的內容照機制成品。
- 戰歌真的加到在場的寵物身上；做成通用零件，怪物與寵物帶到時也成立。
- 四個新零件都能在內容檔設定、後台表單可以編、說明文字會描述。
- 舊名在程式、測試、規格例子裡清乾淨，或明列出來並說明為什麼留著。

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

要改的（全部列出；改完用 `grep -rn "舞者\|Dancer"` 在 backend、frontend、admin、tools 下確認只剩下面「不改」的那幾處）：

| 位置 | 現在 | 改成 |
| --- | --- | --- |
| `backend/content/jobs.json` job-16 的 `name` | 舞者 | 吟遊詩人 |
| `frontend/src/game/jobTexts.ts` 的 job-16 | `Dancer`、「舞步中夾帶追擊的舞者。」 | `Minstrel`、「以歌聲鼓舞夥伴、讓對手忘了出招的吟遊詩人。」 |
| `frontend/src/ui/character/testing.ts` 的二階名單 | `["job-16", "舞者", …]` | 吟遊詩人 |
| 後端測試裡的名稱（結構性，行為不變）：`WogBattleSkillTests` 的 `Dancer()` 與註解、`RoundResolverTests`、`SkillEffectTests`、`CombatFormulasTests` 的 `Damage_OfADancerWithoutEquipment`、`StatBreakdownTests` 的變數、`AdminJobTests` 的註解與變數 `dancer` | Dancer／舞者 | Minstrel／吟遊詩人 |
| `TierOneJobSkillsTests` 的「其他職業照舊」那一列 job-16 的七招 | 舊七招 | 拿掉這一列，改由新的內容測試檢查 |
| 用 mission-334／skill-384 當資料的測試：`WogImportTests`、`MissionResponseTests`、前端 `MissionsScreen.test.tsx` | mission-334、skill-384 | 改用測試內容或自建的任務（見「規格裡的例子」） |
| 主規格的例子 | 見「規格裡的例子」 | |

英文副標用 Minstrel（Claude 的決定）：`jobTexts.ts` 裡樂手（job-9）的副標已經是 Bard，兩個職業不能同名。見 Open Questions 2。

不改、留著的：

| 位置 | 為什麼留著 |
| --- | --- |
| mission-253「舞者修煉(毀滅之舞)」、mission-254「舞者修煉(友情之舞)」的標題與敘述 | 原版任務文字；劍士、騎士、馴獸師的同類任務也沒有改。見 Open Questions 3 |
| 道具「舞者心得書LV1」（item-1859），以及提到它的規格 bag-screen、item-use、測試 `inventory.test.ts`、`InventoryEndpointsTests`、`TestContent/items.json` | 道具名，不是職業名 |
| `docs/research`、`docs/superpowers`、`docs/art/prompts/demo`（AssetsJBg.md、AssetsJJob.md、BattleCodex.md） | 歷史文件與產圖紀錄，圖也沒有換 |
| 圖檔清單裡的 `job-backgrounds/job-16`、`job-icons/job-16`、`job-scenes/job-16` | 以編號為鍵，沿用舊圖 |

### 規格裡的例子

- 拿舞者當例子的 10 條（character-stats 1 條、combat-formulas 6 條、content-draft 2 條、skill-strikes 1 條）：整條照抄，只把「舞者」換成「吟遊詩人」，數字不變（職業數值沒有動）。
- 拿 mission-334／skill-384 當例子的 4 條：mission-objectives「A mission can require a skill level」、missions「Board details for the mission board screen」、missions-screen「Mission sheet」改成不指名正式任務（「一個要求某技能 Lv 2 的任務」）；測試改用測試內容裡帶 `requiredSkill` 的任務。wog-content-import「A skill condition is imported」改成用匯入工具的測試資料說明規則，不再指名正式任務——同時在寫的魔導師、祈禱師、格鬥家變更會把剩下三個帶技能條件的正式任務（mission-328、331、337）也移掉，沒有可以指的了。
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
- 放在 `onHit` 時，看的是那一下傷害結算之後的 HP（Claude 的決定，和斬殺看暴擊之後的 HP 同一個原則）。
- 可以放在一級的效果清單或出手的 `onHit`；玩家、怪物、寵物都一樣。
- 說明文字：`命中後 封鎖對手技能 機率 27%（對手 HP 高於 50% 時 +15），2 回合`。

### 戰歌：對象是我方的能力增減

每一級兩個效果：`{ "kind": "StatChange", "target": "OwnSide", "stat": "PhysicalDamage", "percent": <該級>, "rounds": <該級> }` 與 `MagicDamage` 的同一筆。Lv 5 起加 `{ "kind": "StatChange", "target": "Caster", "stat": "HitRating", "percent": 10, "rounds": <該級> }`——命中只給自己（Claude 的決定：機制成品寫「期間命中值提高 10%」沒有提寵物，而「寵物算不算我方」的規則是只有寫明「自身與寵物」的才給）。Lv 10 再加 `{ "kind": "RestoreOverTime", "resource": "SkillPoints", "percentOfMaximum": 10, "rounds": 5 }`（照 tier-two-priest 定義的欄位）。

### 新零件二：對象「我方」（`OwnSide`）

- `StatChange` 的 `target` 多一個值 `OwnSide`。施放者自己照 `Caster` 的規則吃到；同一方的夥伴——主角的夥伴是在場的寵物，寵物的夥伴是主角——在效果生效期間也吃到同樣的值，算在夥伴自己的那一項能力上，和夥伴自己的增減照現有規則合併。
- 像光環：效果的回合數只跟著施放者算。寵物在效果期間才登場，登場後吃剩下的回合；寵物離場不影響主角身上的效果；施放者是寵物而牠倒下離場時，主角身上的那一份跟著結束。
- 怪物沒有夥伴，`OwnSide` 對牠等於 `Caster`。平衡報告不帶寵物，也等於 `Caster`。
- 施放者的放大（合奏、安可）會一起放大給夥伴的那一份（正值才放大）；夥伴自己的合奏不會放大收到的值，也不把它算進招數。
- 只開放 `percent` 或 `amount`（不接受 `scaling`：照誰的能力算會有歧義）；可以放在有發動條件的一級或常駐的一級；不能放在 `onHit`，不能帶 `trigger`、`when`、`whileHitPointsBelow`、`openingRounds`、`extension`、`stacking`。
- 說明文字把「自己」換成「自己與寵物」：`自己與寵物物理傷害 +15%，3 回合`。
- 規格 pet-combat「Effects stay with the combatant they belong to」跟著改：其他效果仍留在各自身上。
- 沒有採用的做法：(a) 把效果複製一份掛到寵物的 `SkillCaster`——寵物後來才登場、回合數與放大要兩邊同步，容易不一致；(b) 只在戰歌寫死——不通用。

### 和聲：常駐、有增益時才回復

每一級：`{ "kind": "RestoreOverTime", "resource": "HitPoints", "percentOfMaximum": <該級>, "rounds": 0, "whileBuffed": true }`；Lv 5 再加一筆 `SkillPoints`、`percentOfMaximum` 2、同樣 `whileBuffed`。沒有條件、沒有消耗（常駐）。

### 新零件三：每回合回復限定有增益時（`whileBuffed`）

- 常駐一級的 `RestoreOverTime` 可以帶 `"whileBuffed": true`：回復那一步只有持有者「身上有增益」時才回復，其他規則照 tier-two-priest 的常駐回復（不佔戰鬥時間、有回復量才記一筆 `lasting` 的技能事件、合奏不放大）。戰報沿用現有句子「和聲持續作用，你回復 N 點 HP。」
- 「身上有增益」的定義（依機制成品的草稿：有持續回合、加在自己身上的正面效果，常駐不算）：上一回合結束時，持有者有一招**有發動條件**的技能在持續中，而且那次發動帶著下面任何一種效果——對象是 `Caster` 或 `OwnSide`、值是正的 `StatChange`；`DamageReduction`；`RestoreOverTime`；`Reflect`。或者夥伴的 `OwnSide` 正值增減正落在持有者身上。常駐技能、對手身上的削弱、密藥都不算。
- 用「上一回合結束時」是因為回復那一步排在到期處理之前（見 Context）：第 N 回合施放、持續 3 回合的戰歌，會在第 N+1、N+2、N+3 回合開頭各讓和聲回復一次；第 1 回合一定不回復。
- 只能放在常駐一級的 `RestoreOverTime`；`false` 等同沒寫。
- 說明文字前綴「有增益時 」：`有增益時 每回合回復 HP 最大值×1.5%`。

### 安可：施放時放大

skill-611 改名安可，一級、學習金額 0、常駐，效果 `{ "kind": "CastAmplify", "chance": 25, "percent": 100, "rounds": 0 }`。原本的迴避率 +10 拿掉。奧義要職業熟練度練滿才拿得到，任何職業裝上都有效（現有的奧義規則）。

### 新零件四：施放時放大（`CastAmplify`）

- 常駐效果，欄位 `chance`（1～100）與 `percent`（大於 0）。這個 `chance` 是零件自己的欄位，不是「常駐效果不能有機率」擋的那個通用機率。
- 持有者發動一招**有發動條件、定位是輔助**的技能，而且那次發動至少有一個會被放大的值時，發動成立（條件通過、付完消耗）後擲一次。成功：那次發動在它持續的期間，會被放大的值乘上 1 + `percent` ÷ 100。
- 會被放大的值和合奏相同：對象是 `Caster` 或 `OwnSide` 的正值 `StatChange`、`DamageReduction` 的 `percent`、`RestoreOverTime` 每次的回復量。回合數、機率、對手身上的效果、當下的回復都不變（機制成品：「加倍的是效果的數值，不是持續回合」）。和合奏相乘。
- 成功時緊接在那一招的技能事件後面記一筆技能事件：技能是帶 `CastAmplify` 的那一招、`triggered` 為真、`triggerKind` 是 `Amplified`，和那一招同一個時間、不佔戰鬥時間、沒有消耗。沒成功不記。
- 持有者有好幾個 `CastAmplify` 時各擲各的，成功的 `percent` 相加。
- 只能放在常駐一級的效果清單，`rounds` 0；不能放在 `onHit`，不能帶 `when`、`trigger`、`whileHitPointsBelow`、`openingRounds`。
- 說明文字：`施放輔助技能時 25% 機率，這次的增益效果 +100%`。

### 戰報與畫面

- `BattleEvents.cs` 的 `SkillTriggerKind` 多 `Amplified`；OpenAPI 與前端 `schema.ts` 重新產生（不手改）；前端 `battleEvents.ts` 的 `skillTriggerKinds` 與 `battleLog.ts` 跟著認得。
- 戰報兩句：玩家「`<技能>`！這次的增益效果提高了。」、怪物與寵物「`<名字>`的`<技能>`！這次的增益效果提高了。」舞台不播技能發動的演出、不顯示數字。
- 給寵物的戰歌不另外記事件；戰歌自己的技能事件照舊。和聲的回復用現有的「持續作用」句子。
- 不改版面、不新增動畫。

### 學習金額與說明文字

- 學習金額照前例：10 級的招 5,000／15,000／40,000／90,000／180,000／320,000／520,000／800,000／1,200,000／1,800,000；5 級的招 5,000／40,000／180,000／520,000／1,200,000；奧義 0。
- 主動技能的發動條件是 `Chance` 100。
- `description`（Claude 擬的文字，可在後台改）：葬心「一段叫人心頭發冷的旋律，聽見的人忘了怎麼出招。」、戰歌「唱給並肩作戰的夥伴聽，歌聲不停，鬥志不減。」、和聲「歌聲還在的時候，傷口也跟著慢慢癒合。」、安可「再來一次——這回唱得更響。」
- 效果的說明文字由 `SkillSummary` 產生，例句見 skill-effects 的規格；例句和 `SkillSummary` 現有用字不合時停下回報，由主對話改規格。

### 圖示

四張技能圖示（skill-751、752、753、611）由 EBO-design 產，拿到後用 `tools/assets` 的 `import` 匯入 R2 並更新清單。圖到之前畫面顯示技能的佔位圖，不擋其他任務。

### 和其他二階變更的先後

- **tier-two-priest 先做，由它定「每回合回復可以常駐、可以照最大值比例」的規則**（它的 skill-effects「Restoring over rounds」）。這個變更直接用它的欄位 `percentOfMaximum` 與常駐規則，不另外改那一條；`whileBuffed` 是加在它上面的新條文。要是順序必須反過來，先用 `/spectra-ingest` 把那一條的修改搬進這個變更再做。
- tier-two-tamer 會加對象 `Pet`（只給寵物）並且也要改 pet-combat「Effects stay with the combatant they belong to」；`OwnSide`（自己與夥伴）和它不重複，但兩邊改同一條規格，後做的要以先做的條文為底再加自己的句子。
- adventure-screen「Battle log lines for restores over rounds, follow-up hits and enduring」的 `triggerKind` 清單：祈禱師加 `Rescued`、魔導師加 `Delayed`、馴獸師加 `PetRevived`、這次加 `Amplified`。後做的要保留先做的值與句子。
- missions「Completing a mission」的移除清單、wog-content-import 的例外清單、combat-formulas 與 character-stats 的職業表（馴獸師改 job-17、格鬥家改 job-15、祈禱師改 job-13 的名稱）同樣是多個變更改同一條，後做的以當時的主規格為底。
- 祈禱師的「解除減益」（`Cleanse`）解的是對手加在自己身上的減益，和這次的增益定義不相干。

### 硬規則

- 遊戲規則只在 Domain：四個零件的結算在 `SkillCaster`、`WogBattle`；載入檢查在 `SkillPartRules`（內容載入與後台草稿共用）；Api 不做計算。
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

- 規格每個情境、每張例表的每一列都有通過的測試；`grep` 確認舊名只剩「不改、留著的」那幾處。
- 平衡報告重存基準，job-16 以外的列若有變要找出原因。
- 實機：轉成吟遊詩人、學三招、帶寵物打一段，逐格確認戰歌期間寵物的傷害數字變高、和聲的回復出現在有增益的回合、說明文字和規格的表一致；後台能打開並修改四招的新欄位。
- `./scripts/check.sh` exit code 0。

**範圍內**：job-16 的名稱與職業文字、三招與奧義的內容、四個新零件（Domain、載入、說明文字、後台）、`Amplified` 事件與戰報、pet-combat 的條文、移除三個任務與一隻任務怪、規格例子與對應的測試、圖示匯入。

**範圍外**：見 Non-Goals。

## Risks / Trade-offs

- [recipe-180 暫時做不出來] 材料 item-3267 的來源（mission-336）移除了 → 和先前幾條職業任務線相同（魔導師的 recipe-178、祈禱師的 recipe-179）；已經拿到材料的存檔不受影響。要不要另給來源由使用者決定。
- [我方效果讓寵物戰鬥的組合變多] 寵物登場的時機、離場、放大三者交錯 → 規格各寫一個情境，測試在 `WogBattle` 層級照情境寫。
- [「有增益」看的是上一回合結束時] 戰歌到期的那個回合開頭和聲還會回復一次 → 這是照現有的回合順序定的，規格用例表寫死；使用者覺得不直覺時再改。
- [安可的事件和施放事件同一時間] 兩筆事件擠在同一個時間點 → 前端測試與實機逐格確認播放順序；有問題就回報。
- [多個變更改同一條規格] 見「和其他二階變更的先後」→ 套用前先看主規格當時的條文，以它為底。
- [數字是示意值] 戰歌加到寵物、安可加倍可能偏強 → 平衡不在這次，報告只記錄變化。
- [英文副標與樂手撞名的處理是 Claude 定的] → Open Questions 2。

## Open Questions

1. 安可「效果加倍」的範圍：預設只加倍增益的數值（自己與我方的正向能力增減、減傷、每回合回復量），不含當下的回復（例如其他職業的治癒術）、對手身上的削弱、反射。要不要把當下的回復也算進去？
2. 吟遊詩人的英文副標用 Minstrel 可以嗎？（Bard 已經是樂手的副標；另一個做法是樂手改別的、吟遊詩人用 Bard。）
3. mission-253、mission-254 標題裡的「舞者修煉」與道具「舞者心得書LV1」預設不改（原版文字，其他改名的職業也沒改）。要不要這次一起改？
4. 戰歌 Lv 5 的命中值 +10% 預設只給自己，不給寵物，可以嗎？
5. 和聲的「有增益」預設不含密藥與常駐效果、含夥伴給的我方增益，可以嗎？
6. recipe-180 要不要另外給材料來源，或先不管？
