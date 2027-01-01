設計「鐵舖的素材來源這次不寫星數」沒有對應的任務：這次不做。

## 1. 怪物每星的設定

照設計「接續 12-28 已寫好的程式」套用 patch（排除兩個正式內容檔）後，逐項核對規格情境都有測試，缺的補上。

- [x] 1.1 完成「A monster can carry settings for a star」與設計「怪物每星一包」：內容載入認得 `stars`，`star` 缺少、不在 1～5、重複、沒有 `drops` 或掉落不合格時載入失敗，錯誤指出怪物與欄位；沒有 `stars` 的怪物行為不變。驗證：用測試內容的載入測試。
- [x] 1.2 完成「A monster's drops at a star come from that star's entry」：Domain 一個共用入口取得第 N 星的掉落，冒險、傭兵與鐵舖的道具來源都走它。驗證：規格例子「drops by star」三列的測試，以及傭兵走同一份掉落的測試。 [after: 1.1]
- [x] 1.3 完成「The admin edits a monster's star settings」：後台每星一區，可加可刪，看得出會取代原本的掉落；原樣開啟再儲存不改變紀錄。驗證：後端紀錄測試與 `admin` 的 `pnpm check`；OpenAPI 與 `admin/src/api/schema.ts` 重新產生。 [after: 1.1]
- [x] 1.4 完成「The content sheet carries star settings」：匯出再讀回，`monsters.json` 逐字不變。驗證：`tools/content-sheet` 的 `pnpm check`。 [after: 1.1]

## 2. 材料背包 40 格

- [x] 2.1 完成「Bag capacity per category」與設計「材料背包 40 格，其他分類維持 15 格」：先寫失敗測試——Domain 測材料 40、材料加 5 格擴充 45、武器 15；API 測 `GET /api/inventory` 的 Material 是 40、其他是 15，以及持有 15 種材料時第 16 種放得進去。「Earlier bag expansion carries over」與「Bag expansion ticket」的既有測試照樣通過，斷言改成其他分類跟使用前一樣。驗證：`dotnet test` 全綠。

## 3. 資訊頁

- [x] 3.1 完成「Public item data for the information page」與設計「資訊頁照星數分開列」：`monsterDrops` 每個機率一筆並帶 `stars`，全部星數都成立時是 null，沒有任何星成立的不列；判斷道具取得得到也看各星的掉落。驗證：API 測試涵蓋規格的情境與排序。 [after: 1.2]
- [x] 3.2 完成「Public monster data for the information page」：掉落放在各星底下，怪物層級沒有 `drops`。先寫失敗測試「Drops follow the star's entry」。驗證：API 測試全綠，OpenAPI 與 `frontend/src/api/schema.ts` 重新產生；跟 3.3 同一個 commit，中間不留前後端對不上的狀態。 [after: 3.1]
- [x] 3.3 完成「Monster detail window of the information page」與「Item detail window of the information page」：怪物明細列所選星數的掉落；道具明細一筆一列，`stars` 不是 null 才標「1 星」「2～4 星」。先寫失敗測試：切換星數時掉落跟著變、規格情境「A monster drop names its stars」的兩列。驗證：`frontend` 的 `pnpm check` 通過。 [after: 3.1]

## 4. 正式內容

測試不讀正式內容，所以這一組不新增測試，由既有的載入測試與 5.1 的比對腳本驗證。

- [x] 4.1 道具：`backend/content/items.json` 照實作約定與設計「分配以 drops.json 與 materials.json 為準」多 211 種素材；設計「沿用名稱相符的舊材料」的 17 種不新增；既有道具一個字都不變。驗證：載入測試通過，`git diff` 只有新增的行（最後一筆的逗號除外）。 [after: 2.1]
- [x] 4.2 怪物與地點：`monsters.json` 的 211 隻照 `drops.json` 寫上 `stars`（設計「每一星的包放什麼」「石頭誰掉、掉幾級」），原本的 `drops` 改成空清單；`world.json` 的 21 個地點照設計「地點只留地區蛋」。涵蓋「Every monster drops a material of its own」「The chance of an own material rises with the star」「Each place has a star material from three stars」「Drops without a connection to the monster or the place are gone」「Rare monsters of the restricted area drop their own material」「A monster drops stones of one kind only」「The stone's level and chance follow the area and the star」「The highest stones are only made」。驗證：載入測試通過；既有測試因正式內容改變而失敗時回報主 session，不要只改數字。 [after: 4.1, 1.2, 1.3, 1.4, 3.2, 3.3]
- [x] 4.3 `./scripts/check.sh` exit code 0。 [after: 4.2]

## 5. 確認（主 session）

- [x] 5.1 用 scratchpad 的腳本比對：`monsters.json` 的 `stars` 與 `drops.json` 逐項相同，素材道具與 `materials.json` 相同，地點只剩地區蛋，其他欄位與改動前相同；每個大區十六種石頭都有來源、沒有只能合成的石頭。驗證：腳本沒有列出差異。 [after: 4.2]
- [x] 5.2 量掉落速度：同一角色在 1、3、5 星各模擬或實跑，記下每小時場數與素材、石頭、星髓的件數，跟設計的估計比；差一倍以上時回報使用者。驗證：數字寫進回報。 [after: 4.3]
- [x] 5.3 本機實機：打怪後背包有專屬素材（沒圖時顯示佔位圖）、材料分類顯示 40 格；資訊頁的怪物明細切換星數時掉落跟著變、道具明細一星一列、星髓從 3 星開始列；後台開一隻怪看五星的設定、改一筆再改回。驗證：截圖。 [after: 4.3]
- [x] 5.4 資訊頁的內容正確（使用者 2027-01-01：「記得資訊頁也要確定是正確的」）：用腳本拿 `GET /api/public/info/monsters` 與 `GET /api/public/info/items` 跟 `drops.json` 全部比對——211 隻怪每一星的道具、機率與順序，以及每種素材、星髓、石頭反查回來的怪物、星數與機率；地點只列地區蛋；沒有來源的舊材料與消耗品不再顯示掉落。再用瀏覽器抽看畫面：一般、菁英、稀有怪、禁區鑰匙素材怪各一隻的怪物明細（切換 1、3、5 星），專屬素材、星髓、魔石、精鍊石、沒有來源的道具各一種的道具明細，電腦版與手機版都看。驗證：腳本沒有列出差異，並附截圖。 [after: 4.3]

## 6. 審查發現的修正

正式內容目前都沒有碰到這幾種情形，資訊頁與遊戲現在的結果是對的；這裡補的是之後改內容時會出錯的地方。

- [x] 6.1 資訊頁道具明細的掉落等級範圍，改用怪物在那一星的最低～最高等級判斷（現在是各遭遇列等級的聯集，中間有空檔時會跟怪物明細與實際掉落不同）。驗證：一隻怪在同一地點有 Lv 1～3 與 Lv 10～12 兩列、掉落限 Lv 5～8 的測試，怪物明細與道具明細都列出這一星。 [after: 4.3]
- [x] 6.2 完成規格情境「A drop out of the monster's levels is not a source」：遊戲內的道具來源看掉落的等級範圍，等級含該大區那一星的加級。驗證：該情境的測試（2 星是來源、1 星不是）。 [after: 4.3]
- [x] 6.3 完成規格情境「An NPC with star settings is refused」：NPC 帶 `stars`（含空清單）時載入失敗，錯誤指出 NPC 與欄位。驗證：有內容與空清單各一個載入測試；後台原樣開啟再儲存 NPC 不改變紀錄。 [after: 4.3]
- [x] 6.4 前端測試用的背包假資料，材料容量改成 40，跟遊戲規則一致。驗證：`frontend` 的 `pnpm check`。 [after: 4.3]
- [x] 6.5 `./scripts/check.sh` exit 0。 [after: 6.1, 6.2, 6.3, 6.4]
- [ ] 6.6 完成「Item sources」的情境「A drop limited to the levels of one sub place」：遊戲內的道具來源判斷小地區時，只算自己的等級（含加級）碰得到掉落範圍的遭遇列；沒有單獨一列碰得到時才算全部。`MonsterDrops.ByStar` 的註解一併寫清楚：最低～最高等級對整個地點成立，選了小地區時只遇得到那個小地區的等級。驗證：該情境的測試，以及既有「fang」「hide」兩列照舊。 [after: 6.5]
- [ ] 6.7 補上掉落機率例子「dropRarity 3 → 1/2」的測試。驗證：`Drop_denominators` 多一列並通過。 [after: 6.5]
- [ ] 6.8 `./scripts/check.sh` exit 0。 [after: 6.6, 6.7]
