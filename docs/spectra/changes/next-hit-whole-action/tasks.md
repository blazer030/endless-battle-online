## 1. 戰鬥規則（backend/EndlessBattle.Domain）

- [x] 1.1 暴擊也擲傷害骰（combat-formulas「Each part of a strike is rolled between its minimum and maximum」；design「暴擊擲骰的影響」）：暴擊的一份照平常擲、再乘暴擊傷害，主角、怪物、寵物與技能的出手都一樣；combat-stat-weights「Skills change battle ratings, not base stats」與 skill-effects「Lowering the opponent's critical damage」的例子照新算法。完成時：測試覆蓋「A critical part is rolled and multiplied」「Critical hits of one action differ」並通過，其他有暴擊、用固定亂數的測試重算期望值後全綠；`frontend/src/game/infoGuidePage.ts` 的傷害說明改成暴擊也在上下限之間隨機、再乘暴擊傷害。
- [x] 1.2 [after: 1.1] 下一擊套在整次出手（skill-effects「Strengthening the next hit」「The elemental swordsman parts beside the priest, bard, mage and fighter parts」；design「使用者定的」「主 session 定的（列給使用者，可以改）」）：攻擊技能的每一下、連打普通攻擊的每一下都吃傷害加成與必定暴擊，該次出手結束才用掉；沒丟出任何一下的出手、被暈眩、追加出手、寵物、延遲落下的出手、反射、持續傷害都不吃也不消耗。完成時：`NextHitTests` 照規格的例子更新並通過（含「Every hit of a skill is a critical」「What uses the effect up」「Other damage does not take it」），其餘戰鬥測試不用改就通過。
- [x] 1.3 [after: 1.2] 攻擊事件帶真實傷害的部分（skill-strikes「Part of a hit can be true damage」；design「事件多兩個欄位」）：每一份的 `trueDamage` 是它裡面不過護甲的部分，沒有時是 0；單次傷害上限先扣過護甲的部分。完成時：測試覆蓋「The event keeps the type」「Parts without a true share」「A damage cap takes the rest first」並通過。
- [x] 1.4 [after: 1.3] 減冷卻的技能事件回報減了哪些（battle-turn-flow「Battle events report the player's skill cooldowns」）：`ReduceCooldown` 觸發的事件帶 `cooldownReductions`，其他技能事件是空清單。完成時：測試覆蓋「A reduction is reported when it happens」「Other skill events report none」並通過。

## 2. API

- [x] 2.1 [after: 1.3, 1.4] 遊戲 API 的戰鬥事件帶出 `trueDamage` 與 `cooldownReductions`（design「事件多兩個欄位」）：回應型別加欄位、重新產生 OpenAPI 文件與 `frontend/src/api/schema.ts`。完成時：API 測試確認兩個欄位出現在回應裡，`check.sh` 的文件與型別檢查通過。

## 3. 冒險畫面（frontend）

- [x] 3.1 [after: 2.1] 真實傷害另外跳字（adventure-screen「Damage numbers are coloured by damage type」）：`trueDamage` 大於 0 的一份拆成兩行，原類型顏色在上、真實傷害顏色在下；剩 0 只跳真實傷害。完成時：`stageModel` 的測試覆蓋「A part with a true share shows two numbers」「Nothing but the true share」並通過，沒有這個欄位的舊事件照舊播放。
- [x] 3.2 [after: 2.1] 冷卻在事件播出當下就減（adventure-screen「Seals show the cooldown of their skill」）：播到帶 `cooldownReductions` 的技能事件時，印章上的數字馬上減；減到 0 當下亮一次、下一個回合事件不再亮。完成時：測試覆蓋「A reduction shows at once」「A reduction ends the cooldown」並通過。

## 4. 模擬戰鬥：後端

- [x] 4.1 [after: 1.2] 攻擊事件標出吃到下一擊的出手（skill-effects「Strengthening the next hit」的 `nextHit`；design「模擬戰鬥：使用者定的（2026-12-28）」）：吃到下一擊的那次出手，每個攻擊事件 `nextHit` 是 true，其他是 false；遊戲 API 帶出。完成時：規格情境「The events name the action that took it」有測試。
- [x] 4.2 [after: 1.4, 4.1] 戰鬥可以記下每個事件後的雙方快照（battle-simulation「A simulation reports both sides after every event」；design「模擬戰鬥：主 session 與設計定的（列給使用者，可以改）」）：HP、SP、防禦屬性、十六個戰鬥數值的目前值、狀態清單（對手上的減益含暈眩與沉默、自己的增益、下一擊、常駐被動；`added`、剩餘回合、層數、效果文字）。不開記錄時，同一組亂數跑出的事件與結果跟現在完全相同（寫一條測試證明）。完成時：三條情境（護甲被降、常駐被動、下一擊生效中）有測試。
- [x] 4.3 [after: 4.2] 模擬的用例與 API（battle-simulation「A fight against a chosen monster can be simulated」「A simulation changes nothing」）：`POST /api/adventure/simulations`；照冒險開打的方式組主角（HP／SP 滿）、怪物等級照遭遇列加目前星數的加成；不存任何東西；地點、分區或怪物不對回 404 `ENCOUNTER_NOT_FOUND`（代碼加進 `ErrorCodes`）。重新產生 OpenAPI 與 `frontend/src/api/schema.ts`。完成時：API 測試覆蓋規格的五條情境，其中「什麼都不變」比對模擬前後角色、背包、補給、冒險狀態與戰報。

## 5. 模擬戰鬥：前端

- [ ] 5.1 [after: 4.3, 3.1, 3.2] 模擬的資料與紀錄模型（battle-simulation「The simulation screen plays the fight and lists it」的紀錄、篩選與目前動作；design「Design Source」）：`src/game` 裡把回應轉成 VO，事件分成回合與動作的列（每一下的三種傷害、暴擊／抵抗／落空、冷卻減少、下一擊、剩餘 HP 或 SP，其他事件種類各有一列），依技能篩選與計數，動作對應到快照。完成時：vitest 覆蓋「Filtering by a passive skill」與各種事件的列。
- [ ] 5.2 [after: 5.1] 地圖入口與模擬畫面（battle-simulation「The map offers the simulation in debug mode」「The simulation screen plays the fight and lists it」）：`?debug` 時怪物列多「模擬」；模擬畫面上半演出、下半紀錄、控制列、點一列跳演出、展開、回到目前、再打一場、返回回到同一個明細、失敗由主角說。先讀 `.spectra/design-cache/next-hit-whole-action/BattleSim.dc.html`，數值照稿。完成時：規格的畫面情境有測試（樣式不寫測試）。
- [ ] 5.3 [after: 5.2] 舞台外兩側的能力與狀態（battle-simulation「Wide windows show both sides' ratings and statuses beside the stage」、screen-layout「One shared background fills spare space」）：左主角、右怪物，跟著目前動作的快照；顯示門檻照規格的表；其他畫面與等待、失敗時不顯示。完成時：五種視窗大小的顯示與否有測試。

## 6. 確認

- [ ] 6.1 [after: 1.2, 3.1, 3.2] 實機確認並截圖：用帶元素斬 Lv 10、元素汲取 Lv 10、被動欄放劍意的測試角色打一場，逐格記錄——普攻打中當下元素斬印章的數字減 1；元素斬對有護甲的怪跳出原色與真實傷害色兩個數字；元素汲取發動後同一次出手的每一下都是暴擊；連打全暴擊時各下的數字不一樣。
- [ ] 6.2 [after: 5.3] 模擬戰鬥實機確認並截圖：`?debug` 下從地圖挑三隻不同地點的怪各打一場（含一隻會上異常狀態的、帶寵物一場）；逐列對照紀錄與演出跳到的動作；1440×720 看兩側的能力變動與狀態增減是否跟紀錄一致、390×624／683／780 確認兩側不出現且版面正常；模擬前後角色的 HP、SP、金錢、經驗、補給數量與戰報不變；不帶 `debug` 時地圖沒有入口。
- [ ] 6.3 [after: 6.1, 6.2] 跑平衡基準與 `./scripts/check.sh`：`check.sh` exit 0；暴擊改擲骰後平衡基準會變：重算基準，把各職業勝率的變動列出回報，不自行調整數值。
