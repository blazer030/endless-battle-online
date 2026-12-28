## 1. 戰鬥規則（backend/EndlessBattle.Domain）

- [ ] 1.1 下一擊套在整次出手（skill-effects「Strengthening the next hit」；design「使用者定的」「主 session 定的（列給使用者，可以改）」）：攻擊技能的每一下、連打普通攻擊的每一下都吃傷害加成與必定暴擊，該次出手結束才用掉；沒丟出任何一下的出手、被暈眩、追加出手、寵物、延遲落下的出手、反射、持續傷害都不吃也不消耗。完成時：`NextHitTests` 照規格的例子更新並通過（含「Every hit of a skill is a critical」「What uses the effect up」「Other damage does not take it」），其餘戰鬥測試不用改就通過。
- [ ] 1.2 攻擊事件帶真實傷害的部分（skill-strikes「Part of a hit can be true damage」；design「事件多兩個欄位」）：每一份的 `trueDamage` 是它裡面不過護甲的部分，沒有時是 0；單次傷害上限先扣過護甲的部分。完成時：測試覆蓋「The event keeps the type」「Parts without a true share」「A damage cap takes the rest first」並通過。
- [ ] 1.3 減冷卻的技能事件回報減了哪些（battle-turn-flow「Battle events report the player's skill cooldowns」）：`ReduceCooldown` 觸發的事件帶 `cooldownReductions`，其他技能事件是空清單。完成時：測試覆蓋「A reduction is reported when it happens」「Other skill events report none」並通過。

## 2. API

- [ ] 2.1 [after: 1.2, 1.3] 遊戲 API 的戰鬥事件帶出 `trueDamage` 與 `cooldownReductions`（design「事件多兩個欄位」）：回應型別加欄位、重新產生 OpenAPI 文件與 `frontend/src/api/schema.ts`。完成時：API 測試確認兩個欄位出現在回應裡，`check.sh` 的文件與型別檢查通過。

## 3. 冒險畫面（frontend）

- [ ] 3.1 [after: 2.1] 真實傷害另外跳字（adventure-screen「Damage numbers are coloured by damage type」）：`trueDamage` 大於 0 的一份拆成兩行，原類型顏色在上、真實傷害顏色在下；剩 0 只跳真實傷害。完成時：`stageModel` 的測試覆蓋「A part with a true share shows two numbers」「Nothing but the true share」並通過，沒有這個欄位的舊事件照舊播放。
- [ ] 3.2 [after: 2.1] 冷卻在事件播出當下就減（adventure-screen「Seals show the cooldown of their skill」）：播到帶 `cooldownReductions` 的技能事件時，印章上的數字馬上減；減到 0 當下亮一次、下一個回合事件不再亮。完成時：測試覆蓋「A reduction shows at once」「A reduction ends the cooldown」並通過。

## 4. 確認

- [ ] 4.1 [after: 1.1, 3.1, 3.2] 實機確認並截圖：用帶元素斬 Lv 10、元素汲取 Lv 10、被動欄放劍意的測試角色打一場，逐格記錄——普攻打中當下元素斬印章的數字減 1；元素斬對有護甲的怪跳出原色與真實傷害色兩個數字；元素汲取發動後同一次出手的每一下都是暴擊。
- [ ] 4.2 [after: 4.1] 跑平衡基準與 `./scripts/check.sh`：`check.sh` exit 0；平衡基準有變動就列出回報、不自行調整。
