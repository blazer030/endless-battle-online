修缺陷照兩條測試的做法：先一條 API 或元件層級的失敗測試，再一條最小重現，兩條一起轉綠。測試一律用假資料（TestContent、Support 的輔助或測試內自建），不讀 `backend/content`。樣式不寫測試。各組互不相關，各自 commit；OpenAPI 與 `schema.ts` 用產生的方式更新。任何一項的前提與現況不符（例如先重現時發現本來就是對的）就停下來回報主 session，不要自己改規格。

## 1. 資訊頁怪物資料：星數與等級限制（後端）

- [x] 1.1 規格 public-game-data「Public monster data for the information page」的情境 A monster met from star level 3、Rows that start at different star levels：先寫 `GET /api/public/info/monsters` 的失敗測試（假資料的怪物遭遇列 `minimumStars` 3，回應的 `stars` 只有 3、4、5；兩列最低星數不同時各星數的等級範圍只算遇得到的列），再寫 `InfoMonsterService` 的最小重現，一起轉綠
- [x] 1.2 同一條規格的情境 An area with two star levels：測試假資料的大區只有 2 級星數時，地點與怪物的 `stars` 最多只有 1、2 兩筆（現況若已通過就只留測試）
- [x] 1.3 同一條規格的情境 A place drop with a level limit：地點掉落的回應多 `minimumMonsterLevel`、`maximumMonsterLevel`（沒有限制時 null）；先寫失敗測試。若地點掉落在 Domain 根本不能設等級限制，停下來回報

## 2. 資訊頁怪物分頁：畫面（前端）

- [x] 2.1 [after: 1.3] 規格 info-page「Monster list of the information page」的情境 An area with fewer than five star levels：`frontend/src/api/infoMonsterData.ts` 接受 1～5 級、從 1 星起連續的地點星數，以及在大區星數內連續到最高星的怪物星數；其他形狀仍報解析錯誤。星數鈕照所選大區的級數顯示，有搜尋文字時到公開大區中最多的級數。先寫 `infoMonsterPage` 的測試
- [x] 2.2 [after: 2.1] 同一條規格的情境 A monster met only from a higher star level、A place with nothing to meet at the star level：清單在怪物沒有資料的星數不列牠，地點沒有怪可列時整塊不列
- [x] 2.3 [after: 2.2] 規格 info-page「Monster detail window of the information page」的情境 Opening a monster that is not met at the selected star level、A place drop limited by monster level：打開的怪物在目前星數遇不到時星數換成牠的最低星數、明細的星數鈕只有牠遇得到的星數、網址帶上該星數；地點掉落照等級限制過濾
- [x] 2.4 [after: 2.3] 規格 info-page「The information page is public and addressed by its path」的情境 A star level the area does not have：`stars` 不是所選大區有的星數時換回預設、網址不寫

## 3. 資訊頁網址：開著明細時寫出預設值

- [x] 3.1 [after: 2.4] 規格 info-page「The information page is public and addressed by its path」的情境 A detail opened from a search keeps the list's area 與例子表：`frontend/src/game/infoPath.ts` 在怪物明細開著時一律寫出 `area`（第一個大區也寫），清單網址維持不寫；先寫 `infoPath` 的測試，再寫 `InfoPage` 的元件測試（清單在第一個大區、搜尋後開別區的怪，網址是 `?area=<第一個大區>`，重新載入後底下仍是第一個大區）
- [x] 3.2 [after: 3.1] 規格 info-page「Item addresses of the information page」的情境 A detail opened from a search keeps the list's category：道具明細開著時一律寫出 `category`（`weapon` 也寫），清單網址維持不寫；`/info/items/<id>?category=weapon` 不再被拿掉。測試同 3.1 的兩層
- [x] 3.3 [after: 3.2] 規格 info-page「Details of the information page link to each other」：從明細連到另一筆明細時網址照同一套規則——同一分頁的寫底下清單的分類／大區，另一個分頁的寫那件道具自己的分類、那隻怪自己的大區；「Monster detail window of the information page」的情境 Opening a detail 的網址帶第一個大區。元件測試各一條

## 4. 資訊頁道具分頁：配方的前置任務

- [x] 4.1 規格 public-game-data「Public item data for the information page」的情境 A recipe that requires a mission：配方的回應多 `requiredMissionTitle`（內容配方有 `RequiredMissionId` 時是該任務的標題，否則 null；推導出的精鍊石配方是 null）。先寫 API 失敗測試與服務的最小重現
- [x] 4.2 [after: 4.1] 規格 info-page「A recipe of the item detail names the mission it needs」：道具明細的配方在材料下面顯示 `需先完成任務「<標題>」`；字級與顏色沿用同一區塊的次要文字，不另設計。`infoItemPage` 與明細元件各一條測試

## 5. 暈眩跟著延長

- [x] 5.1 規格 skill-effects「An extension also lengthens the stun its effect has applied」的兩個情境：先寫 `WogBattle` 層級的失敗測試（2 回合暈眩、延長 1 回合上限 1，第 2 回合攻擊技能命中後對手第 3 回合仍不能行動、第 4 回合行動），再寫 `SkillCaster` 的最小重現；沒有命中時照原回合結束。已結束或沒上成的暈眩不受影響

## 6. 冷卻事件帶技能代號

- [x] 6.1 規格 battle-turn-flow「Reported cooldowns name their skill」：`SkillCooldown` 與回應多 `skillId`；Domain 測試與 API 測試各一條
- [x] 6.2 [after: 6.1] 規格 adventure-screen「A seal shows a cooldown only for the skill it holds」：`AdventureSkillRail` 的印章只在欄位與技能代號都相符時顯示倒數與無障礙名稱；先寫元件測試（播放中把冷卻中的欄位換成另一招，印章沒有倒數、名稱只有新技能），`src/game` 的冷卻資料帶 `skillId`

## 7. 試算表工具保留明確寫出的空值

- [x] 7.1 `tools/content-sheet/src/tables.ts` 的 `buildObject`：可省略的物件只有在底下每一格都是空白儲存格時才省略；儲存格明確寫出空陣列、空字串或 null 時物件要留著。先寫來回測試（`{"id":"a","options":{"tags":[]}}` 與 `{"id":"b"}` 匯出再匯入後逐字相同），魔石 `fixed` 不會憑空冒出來的既有測試仍通過；`cd tools/content-sheet && pnpm check` 通過

## 8. 收尾

- [x] 8.1 [after: 3.2] 實機確認：用瀏覽器走一次「清單停在武器、搜尋後開一件材料、重新整理」與怪物分頁的對應流程，網址與清單符合規格；375 與 1280 寬都看
- [x] 8.2 [after: 8.1] `./scripts/check.sh` exit code 0

## 9. 審查後補上（2026-12-27）

Codex 審查的兩項與 EBO-dev 回報的兩項；主 session 查證過程式後決定修。

- [x] 9.1 怪物明細改星數後，搜尋中的清單要跟著換：`MonsterSection` 的 `searchStars` 蓋過了網址的星數，搜尋中從明細把星數改掉、關掉明細後清單仍是舊星數。規格「Monster detail window of the information page」寫明細的星數與清單是同一個選擇；補元件測試（搜尋中選 4 星、開一隻怪、明細改 2 星、關閉後清單是 2 星）
- [x] 9.2 `frontend/src/api/infoMonsterData.ts` 的 `toMonster`：怪物的星數必須從 1 以上開始（`[0, 1, 2]` 或負數要報解析錯誤）；補解析測試
- [x] 9.3 規格 skill-effects「An extension also lengthens the silence its effect has applied」：沉默跟暈眩一樣跟著延長；`WogBattle` 層級與 `SkillCaster` 各一條測試。能跟暈眩共用同一套就共用
- [x] 9.4 `tools/content-sheet`：完全空的可省略物件（`"options": {}`）匯出再匯入後要還在；補來回測試。若試算表格式上真的沒有地方表達，停下來回報做法的選項，不要硬做
- [x] 9.6 規格 info-page「Monster list of the information page」的情境 Searching finds a monster of a higher star level（使用者 2026-12-27 選的做法）：搜尋時名稱相符的怪不管目前星數都列出；目前星數遇不到的，卡片顯示牠最低星數的等級範圍並標 `<n> 星起`，點開時明細在那個星數。標記的樣式沿用「稀有」那種標籤（`InfoTag`），不另設計。`infoMonsterPage` 與元件各一條測試
- [x] 9.5 [after: 9.6] `./scripts/check.sh` exit code 0
- [x] 9.7 （Codex 第二輪）搜尋中的星數要跟著瀏覽器的上一頁還原：搜尋中選 2 星、開一隻怪、明細改 5 星、按瀏覽器上一頁，清單要回到 2 星（`InfoPage`／`MonsterSection` 的 `searchStars` 不屬於任何一筆歷史紀錄）；明確關掉明細時仍保留改過的星數。補元件測試
- [x] 9.8 （Codex 第二輪）`tools/content-sheet`：匯出時有空物件標記欄的表，匯入時少了那一欄要報缺欄，不能默默把空物件丟掉；補測試
- [x] 9.9 [after: 9.8] `./scripts/check.sh` exit code 0
- [x] 9.11 規格 info-page「Monster list of the information page」的情境 Searching finds a monster that stops at a lower star level（使用者 2026-12-27：「1~2星吧」）：怪物最高星數比選的低時標記寫 `<最低>～<最高> 星`（相同時 `<n> 星`），最低星數比選的高時維持 `<n> 星起`；卡片與點開的星數照舊用最低星數。`infoMonsterPage` 與元件測試各補一條，`pnpm check` 通過

取消的項目：原 9.10（怪物分頁篩選面板固定在上方）——使用者 2026-12-27：「算了 不用 fix 好了，發現在怪物那邊也是可以切換」，規格那一條一併拿掉。
