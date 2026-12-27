## Problem

2026-12-27 驗收四份變更（info-page-monsters、info-page-items、status-ailments-apply-once、adventure-skill-cooldown、magic-stone-simplification）時，審查找到八個小缺口，主 session 以「正式內容目前沒用到」為由記下後就封存。使用者 2026-12-27：「驗收時的小缺口，怎麼沒有改就驗收完」——這份變更把它們補完。

1. 資訊頁怪物分頁：大區的星數不到 5 級時整頁讀取失敗。後端允許大區有 1～5 級星數，前端解析（`frontend/src/api/infoMonsterData.ts` 的 `toStars`）要求剛好 1～5 星各一筆。
2. 資訊頁怪物分頁：遭遇列的「幾星以上才出現」（`EncounterRow.MinimumStars`）沒有反映——`InfoMonsterService` 對每隻怪都列出大區的全部星數，低於最低星數時清單仍會列出那隻怪。
3. 資訊頁怪物分頁：地點掉落的怪物等級限制有沒有帶進回應，驗收時記為缺口但沒有重現過；規格「Monster detail window」已寫「等級限制與該星數等級範圍不相交的掉落不列」，地點掉落也在其內。
4. 資訊頁道具分頁：配方的前置任務（`RequiredMissionId`）沒有顯示，訪客看不出這張配方要先解任務。
5. 資訊頁網址：預設值（第一個大區、武器分類）不寫進網址，所以清單停在預設值、經搜尋打開別區的怪或別類的道具時，網址沒有大區／分類；重新整理後底下的清單換成那隻怪的大區／那件道具的分類。明寫 `?category=weapon` 也一樣被拿掉。
6. 持續效果的「攻擊技能命中延長回合」（`extension`，`AttackSkillHit`）掛在暈眩上時，`SkillCaster.AttackSkillHitLanded` 只延長施放者那邊的剩餘回合，對手身上已經上去的暈眩照原回合數結束。
7. 技能冷卻顯示：戰鬥播放中把冷卻中的技能換成另一招，新技能的印章沿用舊倒數與無障礙名稱到這場戰鬥結束。`SkillCooldown` 只帶欄位，`AdventureSkillRail` 的 `cooldownOf` 只比欄位。
8. `tools/content-sheet`：`tables.ts` 的 `buildObject` 把只含空陣列、空字串或 null 的可省略物件整組丟掉；`{"options": {"tags": []}}` 匯出再匯入後 `options` 不見。

## Root Cause

1. 前端把「畫面用星數當索引」寫成「一定是五級」。
2. 資訊頁的怪物資料只看遭遇列的等級，沒看 `MinimumStars`。
3. 未重現；任務第一步先重現，現況若已符合規格就回報、不改。
4. 道具分頁的配方資料與畫面沒有這個欄位。
5. 網址規則把「不寫預設值」也套在開著明細的網址上，於是「明確選了預設值」與「沒寫」分不出來。
6. 暈眩在上狀態時把起訖回合記在對手身上（status-ailments-apply-once），延長只改施放者那邊的回合數。
7. 冷卻事件沒有帶技能代號。
8. 「整組空白就是沒寫」的判斷把明確寫出的空值也算成空白。

## Proposed Solution

以下顯示方式是主 session 的決定，使用者可以改：

1. 怪物分頁的星數鈕照大區實際有的級數顯示（1 到該大區的級數）；有搜尋文字時顯示到公開大區中最多的級數。選到的星數超過目前大區的級數時回到 1 星。前端解析接受 1～5 級、從 1 星起連續。
2. 怪物只列在遇得到的星數：回應裡怪物的 `stars` 只含它遇得到的星數（各遭遇列最低星數的最小值起，到大區最高星數）；清單在其他星數不列那隻怪，地點因此沒有怪可列時整塊不列。打開的怪物在目前星數遇不到時，星數換成它遇得到的最低星數；明細的星數鈕只有它遇得到的星數。
3. 先寫測試重現「地點掉落帶等級限制、該星數等級範圍不相交時不列」；現況通過就只留測試。
4. 道具明細的配方區，在材料下面多一行 `需先完成任務「<任務名稱>」`；回應的配方多 `requiredMissionTitle`（沒有前置任務時是 null）。
5. 開著明細時網址一律寫出大區／分類，預設值也寫；清單網址維持不寫預設值。開著明細的網址明寫預設值時不再被拿掉。
6. 延長發生時，這個效果已經上在對手身上的暈眩，結束回合跟著往後延同樣的回合數。
7. 冷卻事件多帶技能代號；印章只在欄位與技能代號都相符時顯示倒數。
8. 可省略的物件只有在每一格都是空白儲存格時才算沒寫；明確寫出的空陣列、空字串、null 要留著。

## Non-Goals

- 剛冷卻完同一回合就再放招時看不到歸零的閃光：技能沒有閒置過，不算缺陷，不改。
- 煉化元素、萬物之源的去留：等使用者決定，不在這次。
- 不調任何遊戲數值、不動正式內容與內容圖。
- 資訊頁標題入口、怪物分頁其他版面都不動。

## Success Criteria

- 八項各有測試（3 可能只有測試）：修缺陷照兩條測試——一條 API 或元件層級、一條最小重現；樣式不寫測試。
- 假資料的大區只有 2 級星數時，`/info/monsters` 讀得出來、星數鈕只有 1、2。
- 假資料的怪物最低星數 3 時，1、2 星的清單沒有牠，直接開牠的網址時星數是 3。
- 清單停在武器分類、經搜尋打開一件材料的明細後重新整理，底下仍是武器清單。
- `./scripts/check.sh` exit code 0。

## Impact

- Affected specs: info-page（修改四條、新增兩條）、public-game-data、skill-effects、battle-turn-flow、adventure-screen
- Affected code:
  - Modified: backend/EndlessBattle.Application/World/InfoMonsterService.cs、道具資訊的服務與端點（backend/EndlessBattle.Application/World、backend/EndlessBattle.Api/Endpoints）、backend/EndlessBattle.Domain/Battle/SkillCaster.cs、backend/EndlessBattle.Domain/Battle/BattleEvents.cs、backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs、backend/openapi、backend/EndlessBattle.Tests、frontend/src/api（infoMonsterData.ts、道具資料、schema.ts 用產生的）、frontend/src/game（infoPath.ts、infoMonsterPage.ts、infoItemPage.ts、冒險播放的冷卻）、frontend/src/ui/info、frontend/src/ui/adventure/AdventureSkillRail.tsx、tools/content-sheet/src/tables.ts
  - New: 無
  - Removed: 無
