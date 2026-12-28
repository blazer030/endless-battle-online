## Why

使用者實際玩元素劍士時，有三個技能效果看不出有沒有生效（2026-12-28）：劍意的減冷卻、元素斬 Lv 10 的「30% 轉為真實傷害」、元素汲取的「下一擊必定暴擊」。用正式內容實跑後確認規則都有算，但：

- 「下一擊」現在只套在下一次出手的第一下。使用者的理解是沒特別寫明普攻或技能時兩者都吃，而且技能要整段都吃（例如流星拳五下都暴擊）。
- 轉成真實傷害的部分併在同一個數字裡，畫面看不出來。
- 冷卻數字只在回合開頭更新，普通攻擊打中當下不會跳。

另外，暴擊現在不擲傷害骰、固定取傷害上限，連打全暴擊時每一下數字都一樣；使用者要改成照樣擲骰。

## What Changes

（前四項是規則與冒險畫面；第五項是 debug 用的模擬戰鬥，使用者 2026-12-28 追加。）

- **下一擊改成整次出手都吃**：`NextHit` 生效後，持有者下一次有丟出攻擊的出手（普通攻擊或攻擊技能）每一下都吃傷害加成與必定暴擊，那次出手結束才用掉；連打的普通攻擊也是每一下都吃。被暈眩、追加出手、寵物、延遲落下的出手、反射、持續傷害照舊不吃也不消耗。
- **真實傷害另外跳字**：攻擊事件的每一份多帶 `trueDamage`（這一份裡不過護甲的那部分）；冒險畫面把它拆成兩個數字——原本類型顏色的數字與真實傷害顏色的數字。單次傷害上限先扣過護甲的那部分。
- **冷卻在普攻當下就減**：`ReduceCooldown` 觸發的技能事件多帶 `cooldownReductions`（哪一欄減了幾回合），印章上的冷卻數字在那一刻就減；減到 0 當下亮一次。

- **暴擊也擲傷害骰**：暴擊的一份照平常在上下限之間擲，再乘暴擊傷害；不再固定取上限。主角、怪物、寵物，普通攻擊與技能都一樣。資訊頁的說明文字跟著改。
- **模擬戰鬥（debug 模式）**：網址帶 `?debug` 時，地圖上每隻怪物旁多一顆「模擬」，點了就用現有的裝備、技能欄、補給與寵物跟那隻怪打一場——HP、SP 從滿的開始，等級照目前選的星數在範圍內隨機。不給經驗與掉落、不扣補給與金錢、不寫進戰報，什麼都不會變。畫面上半播演出、下半是整場紀錄（每一下的物理／魔法／真實傷害、暴擊、冷卻減少、「下一擊」），點紀錄的一列就跳到那個動作，點技能格只看那一招；視窗夠寬時，舞台外兩側顯示雙方當下的能力與狀態。攻擊事件另外多帶 `nextHit`，標出吃到下一擊的出手。

## Non-Goals (optional)

- 不新增「只限普攻」或「只限技能」的下一擊選項；之後有技能要特別強調時再加。
- 不改技能說明的產生文字（仍是「下一擊傷害 +30%、必定暴擊」）。
- 不調整任何技能數值；平衡另有人負責。
- 怪物與寵物的冷卻不回報、不顯示（照舊）。
- 模擬戰鬥不做：自選等級、連打多場的統計、播放速度、寵物的能力與狀態、伺服器端的 debug 限制。

## Capabilities

### New Capabilities

- `battle-simulation`：模擬一場對指定怪物的戰鬥（API、什麼都不變、每個事件後的雙方快照）與 debug 模式的模擬畫面（地圖入口、演出與紀錄、兩側的能力與狀態）。

### Modified Capabilities

- `skill-effects`：「Strengthening the next hit」改成套在整次出手；「Lowering the opponent's critical damage」的例子改成照擲出的值。
- `combat-formulas`：「Each part of a strike is rolled between its minimum and maximum」的暴擊改成擲骰後乘暴擊傷害。
- `combat-stat-weights`：「Skills change battle ratings, not base stats」的暴擊例子改成照擲出的值。
- `skill-strikes`：「Part of a hit can be true damage」的攻擊事件多帶 `trueDamage`，並定義傷害上限怎麼扣。
- `battle-turn-flow`：「Battle events report the player's skill cooldowns」的技能事件多帶 `cooldownReductions`。
- `adventure-screen`：「Damage numbers are coloured by damage type」拆出真實傷害的數字；「Seals show the cooldown of their skill」在減冷卻的事件播出時馬上更新。
- `screen-layout`：「One shared background fills spare space」加上模擬戰鬥兩側面板這個 debug 專用的例外。

## Impact

- backend/EndlessBattle.Domain/Battle（WogBattle、RoundResolver、SkillCaster、BattleEvents）
- backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs、backend/openapi 的遊戲 API 文件
- backend/EndlessBattle.Domain/Battle/CombatFormulas.cs、backend/balance-baseline（平衡基準會變）
- frontend/src/game/infoGuidePage.ts（資訊頁「暴擊取上限」的說明）
- frontend/src/api/schema.ts（重新產生）、frontend/src/game/battleEvents.ts、frontend/src/game/stageModel.ts、frontend/src/ui/adventure 的印章列
- 模擬戰鬥：backend/EndlessBattle.Domain/Battle（事件後的快照、狀態清單）、backend/EndlessBattle.Application/Adventure（模擬的用例）、backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs、backend/EndlessBattle.Domain/ErrorCodes.cs；frontend/src/game（模擬的紀錄與播放模型）、frontend/src/ui/adventure（地圖怪物列、新的模擬畫面）、frontend/src/ui/stage（舞台外兩側）
- 內容檔不用改：`NextHit` 只有元素汲取（skill-792）在用，`ReduceCooldown` 只有劍意（skill-605）在用。
