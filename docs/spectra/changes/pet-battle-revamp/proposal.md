## Why

寵物現在是四個自己的數字（攻、魔、防、精神）加一個代擋量，跟原怪物無關，出手是另一套算法（每回合最多約 23% 打中一下、2/3 命中、物理魔法各半、暴擊比敏捷＋精神），能力上限還綁在主人的力量與智力上。這套規則撐不起之後的馴獸師線（寵物當主要戰力），也讓「孵到哪一種怪」沒有差別。這個變更把寵物改成「物種＋等級＋親密度」，在戰鬥裡成為有自己 HP、照主角同一套規則出手的第三個戰鬥員。它是寵物改版三個變更的第二個，接在 `pet-region-eggs`（寵物只從地區蛋來）之後、`pet-raising`（養成）之前。

## What Changes

- **BREAKING** 寵物的能力不再存在資料庫：能力＝原怪物在寵物等級的樣子（`MonsterLevel.AtLevel`）× 比例，比例＝50%＋親密度 × 0.5%（親密度 0～100）。HP、SP、傷害、護甲、四項能力與八個戰鬥值都乘比例；屬性、穩定度、穿甲、技能與技能等級跟原怪物、不乘。
- **BREAKING** `character_pets` 加 `level` 與「打贏場數」計數，拿掉 `attack`、`magic`、`defense`、`spirit` 四欄；現有寵物全部刪除（使用者已定：現有寵物不保留）。
- 寵物的等級在拿到時決定：孵蛋時在蛋的地點、該物種遭遇列的等級區間內擲；任務獎勵的 `rewards.pet.level` 改成真正的等級（四個任務先給 Lv 1，理由見 design）。寵物蛋的 `amount` 倍率不再使用。任務送的寵物起始親密度 30，孵出來的是 0。
- **BREAKING** 親密度封頂 100、不會掉：餵果實只加親密度（初級 +1、中級 +2）與飽腹，不再加能力，拿掉 `OVER_OWNER`；攜帶中的寵物餓了只扣飽腹；帶著打贏的冒險戰鬥每 50 場 +1。果實選單拿掉 `stat`、`amount`，改回報 `intimacy`。
- **BREAKING** 戰鬥改成登場制：未登場的寵物每回合擲一次登場（20%＋每 10 點親密度 2%，寵物比主角強太多時照比例扣到 0）；登場後留在場上，每回合擲活力（剩餘 HP 比例）決定這回合動不動。
- **BREAKING** 寵物有動的回合：輔助階段在主角之後放原怪物的輔助技能；出手緊接主角，照主角同一套規則（攻擊技能放得出來就放，不然普通攻擊），用自己的命中、暴擊、傷害；怪物的每一下再擲一次活力，擲中就打寵物（用寵物的護甲與迴避、扣寵物的 HP）。寵物 HP 歸零退場、這一場不回來；主角倒下就輸；寵物打倒怪物算贏。舊的代擋量、2/3 命中、另一套暴擊算法全部拿掉。
- **BREAKING** 怪物加在對手身上的效果（對手的能力增減、持續傷害、暈眩、沉默、削減目前 HP 與 SP）落在被那一下打中的那一方：寵物擋下那一下，中的是寵物、主角沒事（使用者 2026-12-14：「應該是要掛在寵物上比較合理，要做的話還是做完整的吧」）。寵物被暈的那回合跟沒過活力一樣不動、也不會被打；寵物倒下時牠身上的效果結束；不是由「一下」開始的效果（輔助階段、回合末）落在主角。
- **BREAKING** 戰鬥事件：遭遇事件改帶寵物的等級與最大 HP（拿掉 `petGuard`）；攻擊事件與技能事件多了「寵物」這一方與受擊對象；技能事件標出效果落在誰身上與沉默的回合數；新增寵物登場、寵物這回合不動（含被暈）、寵物倒下三種事件；拿掉 `petGuard`、`petAttack` 兩種事件。
- 技能規格裡所有寫到「寵物代擋」「寵物的一擊不算」的條文（反射、單次傷害上限、斬殺、閃避觸發、出手清單、命中後效果、普攻後追擊、看對手 HP 的傷害調整、怪物技能雙向）逐條改成新規則。
- 冒險畫面：戰報文字與寵物的 HP 條、登場、不動、倒下的演出；同伴頁的寵物卡改顯示等級、親密度（滿 100）、換算後的能力與登場率，果實槽改顯示親密度。畫面的位置與動畫數值等 EBO-design 的稿，相關任務標明要先 ingest。
- 取代裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）裡沿用 WOG 的寵物戰鬥與餵食規則：寵物出擊率公式（親密度、精神、玩家與怪物精神比，上限 35%）、代擋量＝防、寵物一擊 2/3 命中與物理魔法各半、果實直接加攻魔防精神、能力不得超過主人、餓了親密度 −1、個性加成 ×1.2。個性欄位保留但這個變更裡沒有效果。

## Non-Goals (optional)

寫在 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `pet-combat`: 寵物在戰鬥裡的規則——能力怎麼從物種、等級、親密度算出來，登場與活力，一回合裡寵物的輔助、出手、被怪物打、倒下，以及寵物的技能效果落在誰身上、怪物加在對手身上的效果落在主角還是寵物。

### Modified Capabilities

- `pets`: 寵物清單的欄位（等級、換算後能力、登場率）、果實選單、餵食（只加親密度、拿掉 `OVER_OWNER`）、飢餓不扣親密度、等級與起始親密度怎麼決定、打贏加親密度；拿掉「遭遇事件帶代擋量」。
- `battle-turn-flow`: 一回合的固定順序加入寵物的狀態（活力與暈眩）、輔助與出手，回合開始的持續傷害多一段怪物對寵物，拿掉回合末的寵物一擊。
- `battle-pacing`: 哪些算一個動作——拿掉寵物代擋與寵物攻擊，加入寵物登場；寵物的出手與技能跟其他戰鬥員一樣計時。
- `combat-formulas`: 拿掉「寵物一擊用新的暴擊與護甲規則」（寵物改用一般的出手規則）。
- `skill-effects`: 反射、騎士零件雙向（單次傷害上限）、斬殺、閃避觸發這四條裡關於寵物的句子。必中必暴、無視護甲的層數、持續效果延長三條寫的是「寵物的一擊不算主人的」，新規則下仍然成立，不改。
- `skill-strikes`: 出手清單取代普攻、命中後效果、普攻後追擊、看對手 HP 的傷害調整這四條裡關於寵物的句子。
- `monster-skills`: 「技能效果雙向」裡寵物代擋的情境改成寵物受擊，怪物對對手的效果落在被打中的那一方。
- `critical-hits`: 寵物的暴擊顯示與戰報用詞跟其他戰鬥員一致（不再是「會心一擊」）。
- `adventure-screen`: 戰鬥演出裡寵物的部分、戰報的寵物文字。
- `companions-screen`: 獸欄的寵物卡與果實槽。

## Impact

- Domain：`Pets/`（`Pet`、`PetBattle`、`PetCare`、`PetCapture.NewPet`、`PetOwnerLimits` 移除）、`Battle/`（`WogBattle`、`SkillCaster`、`BattleModifiers`、`BattleEvents`、`CombatSide`、`CombatantState`）、`Adventure/AdventureSimulator`、`Mercenaries/MercenarySimulator`、`Items/ConsumableUse`（孵化）、`Missions/`（寵物獎勵、內容檢查）。
- Application：寵物、冒險結算、任務、背包使用的用例與儲存介面（寵物多了等級與打贏場數）。
- Infrastructure：`character_pets` 的對應（scaffold 重新產生）、寵物 repository、內容載入的檢查。
- Api：`/api/pets` 的回應、戰鬥事件回應、任務獎勵回應；OpenAPI 文件與 `frontend/src/api/schema.ts` 重新產生。
- Tests：`Domain/Pets`、`Domain/Battle`、`Domain/Adventure`、`Application`、API 測試（Testcontainers）、`TestContent`。
- content：`backend/content/missions.json` 四個任務的 `rewards.pet.level`。
- db：`backend/db/ddl` 一支加欄位與拿掉欄位的 migration、`backend/db/dml` 一支刪除現有寵物的 migration。
- frontend：`src/game`（事件、戰報、播放模型、離線摘要、寵物）、`src/api`、`src/ui/adventure`、`src/ui/companions`、`src/render`。
