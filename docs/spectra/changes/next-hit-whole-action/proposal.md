## Why

使用者實際玩元素劍士時，有三個技能效果看不出有沒有生效（2026-12-28）：劍意的減冷卻、元素斬 Lv 10 的「30% 轉為真實傷害」、元素汲取的「下一擊必定暴擊」。用正式內容實跑後確認規則都有算，但：

- 「下一擊」現在只套在下一次出手的第一下。使用者的理解是沒特別寫明普攻或技能時兩者都吃，而且技能要整段都吃（例如流星拳五下都暴擊）。
- 轉成真實傷害的部分併在同一個數字裡，畫面看不出來。
- 冷卻數字只在回合開頭更新，普通攻擊打中當下不會跳。

## What Changes

- **下一擊改成整次出手都吃**：`NextHit` 生效後，持有者下一次有丟出攻擊的出手（普通攻擊或攻擊技能）每一下都吃傷害加成與必定暴擊，那次出手結束才用掉；連打的普通攻擊也是每一下都吃。被暈眩、追加出手、寵物、延遲落下的出手、反射、持續傷害照舊不吃也不消耗。
- **真實傷害另外跳字**：攻擊事件的每一份多帶 `trueDamage`（這一份裡不過護甲的那部分）；冒險畫面把它拆成兩個數字——原本類型顏色的數字與真實傷害顏色的數字。單次傷害上限先扣過護甲的那部分。
- **冷卻在普攻當下就減**：`ReduceCooldown` 觸發的技能事件多帶 `cooldownReductions`（哪一欄減了幾回合），印章上的冷卻數字在那一刻就減；減到 0 當下亮一次。

## Non-Goals (optional)

- 不新增「只限普攻」或「只限技能」的下一擊選項；之後有技能要特別強調時再加。
- 不改技能說明的產生文字（仍是「下一擊傷害 +30%、必定暴擊」）。
- 不調整任何技能數值；平衡另有人負責。
- 怪物與寵物的冷卻不回報、不顯示（照舊）。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `skill-effects`：「Strengthening the next hit」改成套在整次出手。
- `skill-strikes`：「Part of a hit can be true damage」的攻擊事件多帶 `trueDamage`，並定義傷害上限怎麼扣。
- `battle-turn-flow`：「Battle events report the player's skill cooldowns」的技能事件多帶 `cooldownReductions`。
- `adventure-screen`：「Damage numbers are coloured by damage type」拆出真實傷害的數字；「Seals show the cooldown of their skill」在減冷卻的事件播出時馬上更新。

## Impact

- backend/EndlessBattle.Domain/Battle（WogBattle、RoundResolver、SkillCaster、BattleEvents）
- backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs、backend/openapi 的遊戲 API 文件
- frontend/src/api/schema.ts（重新產生）、frontend/src/game/battleEvents.ts、frontend/src/game/stageModel.ts、frontend/src/ui/adventure 的印章列
- 內容檔不用改：`NextHit` 只有元素汲取（skill-792）在用，`ReduceCooldown` 只有劍意（skill-605）在用。
