## 1. 規則（backend/EndlessBattle.Domain）

- [x] 1.1 設定多兩個藥水欄位與新的門檻範圍（auto-potions「A character chooses a health potion and a mana potion」；design「主 session 定的（列給使用者，可以改）」）：`AdventureSettings` 帶 HP／SP 藥水道具、用藥門檻 0～100、住宿門檻不變、新預設 15 與 20；道具合不合格的判斷可單獨測。完成時：規格三個情境的判斷有測試。
- [x] 1.2 [after: 1.1] 喝藥改成兩次判斷（auto-potions「Potions are drunk from the bag, the health potion first」；battle-turn-flow「A round runs in a fixed order」；design「使用者定的（2026-12-29）」）：先 HP 後 SP、第二次用喝完後的數值、各 9 瓶、門檻 0 不喝、沒貨不喝、暈眩不喝、同一種道具共用數量。完成時：規格例子表六列與三個情境各有測試，現有喝藥的測試改成新設定後仍通過。
- [x] 1.3 [after: 1.2] 拿掉補給欄（bag-actions 的三條 MODIFIED 與 REMOVED「Filling the supply slot」；design「Implementation Contract」）：`EquipmentSlot.Supply`、`Loadout` 的補給數量與相關分支移除，行為由 1.2 的新輸入取代。結構性與行為性分開 commit。

## 2. 用例、資料與 API

- [x] 2.1 [after: 1.3] 新 migration 與重新 scaffold（auto-potions「Potions in supply slots return to the bag」）：角色表加兩個藥水欄位、補給欄的藥水併回背包並設成對應的藥水、門檻調整、刪掉 Supply 列；照 skill `ebo-db-change`。完成時：規格情境（30＋5 瓶、門檻 15／100）有需要資料庫的測試，另測只回 SP 的藥水與 −1 的門檻。
- [x] 2.2 [after: 2.1] 冒險結算與模擬戰鬥用背包的藥水（auto-potions「Potions are drunk from the bag, the health potion first」；battle-simulation「A fight against a chosen monster can be simulated」「A simulation changes nothing」）：進戰鬥前帶入兩種藥水的數量、結算後從背包扣（最小 inventory id 的疊先扣、扣完移除）、離線連打時數量逐場往下帶；模擬不扣。完成時：「The bag runs out」的情境與模擬的情境有測試。
- [x] 2.3 [after: 2.1] 設定 API 帶兩個藥水欄位（auto-potions「A character chooses a health potion and a mana potion」）：`PUT /api/characters/me/settings` 與 `GET /api/characters/me` 帶 `healthPotionItemId`、`manaPotionItemId`；`INVALID_POTION`、用藥門檻 −1 回 `INVALID_PERCENT`；沒帶兩個欄位視為 null。
- [x] 2.4 [after: 2.2] `GET /api/adventure/potions`（auto-potions「The adventure lists the potions a character can choose」）：兩份清單、兩種都回的兩邊都列、選了但沒貨的列數量 0、不結算冒險。
- [x] 2.5 [after: 1.3] 背包 API 沒有補給欄（bag-actions「Bag contents」「Equipping an item」「Unequipping an item」）：`equipment` 不含 Supply、藥水 `equip` 回 `NOT_EQUIPMENT`、`unequip` 的 `Supply` 是未知欄位、`equip` 不再收數量。
- [x] 2.6 [after: 2.3, 2.4, 2.5] 重新產生 OpenAPI 與 `frontend/src/api/schema.ts`。

## 3. 前端

- [x] 3.1 [after: 2.6] 背包頁拿掉補給（bag-screen「Equipment page」「Equipment pick list」「Item card」「Item card actions」「Action results」「Sorting」）：裝備頁六列、沒有補給的挑選清單、藥水的道具卡只有賣出與取消與新台詞、沒有「放進補給欄」的結果；`src/game` 的補給型別與預覽一併清掉。
- [x] 3.2 [after: 2.6] 冒險設定面板（adventure-screen「Adventure settings sheet」）：用藥門檻最低 0；儲存時把兩個藥水欄位原樣送回。完成時：規格例子表的步進有測試，另有一條測試證明儲存不會把藥水欄位送成 null。

## 4. 確認

- [x] 4.1 [after: 3.1, 3.2] 實機：補給欄有藥的測試角色套用 migration 後，背包數量正確、裝備頁六列；冒險中 HP 低於門檻時喝藥、背包數量跟著減、喝完不再喝；模擬戰鬥喝藥但背包不變。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` 通過。

## 5. 其他規格的補給欄字樣（封存前審查補上，只改文件）

- [x] 5.1 規格差異拿掉已不存在的補給欄說法：`job-change`「A job change only changes the job」、`rebirth`「Rebirth changes nothing else」、`region-eggs`「Pets are not captured in battle」、`adventure-catch-up`「Entering the adventure settles and reports the time away」、`job-bonuses`「Equipment that fails its requirements stays equipped but inactive」「APIs report job bonuses and inactive equipment」；行為不變，例子改成藥水在背包
