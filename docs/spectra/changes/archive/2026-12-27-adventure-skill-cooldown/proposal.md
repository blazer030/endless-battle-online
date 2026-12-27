## Why

冒險畫面的技能印章看不出哪一招在冷卻、還要幾回合。使用者 2026-12-27：「放招進cd 也沒有顯示目前 cd」；原本一起談的「身上的效果與剩餘回合」因為一場打得快、來不及看，決定不做（「有點想算了，但招式 cd 還是可以做」「只做冷卻吧」）。

## What Changes

- 技能印章顯示冷卻：冷卻中的印章壓暗、中間寫剩餘回合、隨回合順時針變亮；冷卻結束時亮一下。沒有戰鬥時（行進、倒下、住宿等）不顯示。
- 戰鬥事件帶出主角各技能欄位的冷卻：每個回合事件帶「這回合不能用的欄位、還有幾回合、總共幾回合」；主角發動技能的事件帶那一級的冷卻回合數，讓印章在放招當下就進入冷卻的樣子。
- 現行規格「技能列不顯示冷卻數字」拿掉。

## Non-Goals

- 身上的效果（增益、減益、剩餘回合）、展開清單、暈眩的標示、封技或暈眩時印章變灰：使用者決定不做。
- 寵物與怪物的冷卻不顯示、不帶進事件。
- 冷卻的規則不變（幾回合、何時倒數、縮短與重置的效果）。
- 前端不重算冷卻規則：縮短、重置、普通攻擊打中減冷卻的結果，都以下一個回合事件帶來的數字為準。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `battle-turn-flow`: 回合事件與主角的技能事件多帶冷卻資料。
- `adventure-screen`: 技能印章顯示冷卻；「Skill rail」拿掉不顯示冷卻數字的規定。

## Impact

- 後端：backend/EndlessBattle.Domain/Battle（BattleEvents.cs、SkillCaster.cs、WogBattle.cs）、backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs、backend/openapi/EndlessBattle.Api.json、backend/EndlessBattle.Tests。
- 前端：frontend/src/api/schema.ts（產生檔）、戰鬥事件的轉換、frontend/src/game/stageModel.ts、frontend/src/ui/adventure 的技能印章、frontend/src/ui/theme.css、frontend/src/motion/timings.ts。
- 戰鬥事件不存資料庫；前後端版本不同時（後端還沒更新）事件沒有新欄位：當成沒有冷卻資料，印章不顯示冷卻，不報錯。
- 不涉及資料表、migration、內容檔、admin。
- 與 status-ailments-apply-once 都會動 SkillCaster.cs 與 WogBattle.cs：排在它之後做。
