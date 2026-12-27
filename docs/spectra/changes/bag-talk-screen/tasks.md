開工前先讀 `design.md`（Design Source 的數值表、Decisions、Implementation Contract）、`.spectra/design-cache/bag-talk-screen/BagTalk.dc.html`，以及共用筆記資料夾的 `design-bag-talk-handoff-2026-12-28.md`（開箱與孵蛋看第 8 節）與 `bag-talk-shots/` 截圖（`7-expand-box-level.png` 裡的兩張開箱已作廢，看 `10-gained.png`、`11-gained-motion.png`）。新畫面先做在 `frontend/src/ui/bag/` 的新檔案裡，舊畫面的檔案與測試在第 7 組才換掉，中間每一步都要能 build、測試全綠。樣式不寫測試，只在第 8 組做畫面確認。每一項都照 TDD：先寫列出的失敗測試，再寫剛好讓它通過的實作。

## 1. 共用元件

- [x] 1.1 對話框的並排選項（ui-kit「Dialogue box」；design「kit 補三處」）：`DialogueBox` 的選項可以標成並排——相鄰兩個標了的排成一列各佔一半，只有一個標了的仍佔整列；沒標的選項與現有呼叫端外觀不變。先在 `DialogueBox.test.tsx` 寫「Two options share a row」「A lone marked option」的失敗測試，再實作；story 加「裝備＋賣出｜取消」與只有取消兩個例子。
- [x] 1.2 對話層的職業立繪（ui-kit「Talk layer」；design「kit 補三處」「主角立繪的位置」）：`TalkLayer` 的 `portrait` 除了圖片網址，也可以給職業立繪（立繪鍵、人物高、left），用 `PortraitFigure` 畫，進出場的位移與現有圖片相同；缺圖時顯示立繪佔位圖、對話照常。先在 `TalkLayer.test.tsx` 寫「A job portrait」「A job portrait without a picture」的失敗測試，再實作；story 加一個職業立繪的例子。鐵舖、旅館、商店的呼叫不改。
- [x] 1.3 能力列的變後值與刪除線（ui-kit「Stat comparison lines」；design「kit 補三處」）：`StatLines` 的一列可以改給變後的值與方向（千分位、不帶正負號，後面 `▲` 或 `▼`，不顯示差值）；整組可以標成刪除線（名稱與數值都劃掉並變淡）。先寫「A resulting value with its direction」「Struck through lines」的失敗測試，再實作；story 各加一個例子。商店的呼叫不改。

## 2. 資料準備（frontend/src/game）

- [x] 2.1 四個地方與返回（bag-screen「Entrance and places」的表；design「四個地方與返回」）：純資料描述入口、裝備頁、換裝清單、背包頁，各自返回鈕的字（城鎮、返回、裝備、返回）與返回後到哪裡。先寫表裡四列的失敗測試，再實作。
- [x] 2.2 道具卡的台詞、結果行與選項（bag-screen「Item card actions」的表與「A worn item that does not fit back」「The equip action follows the adjusted stat」「A medal」「Supply unequip fills a matching stack」；design「道具卡的選項與來源」「『失效中』又放不回背包時先寫放不回」）：純函式依道具、來源（背包頁或換裝清單）、角色與背包回傳台詞、結果行（種類與文字）與選項（字、主要／危險／次要、是否停用、是否並排）；從換裝清單開的沒有「賣出」；身上那件失效又放不回時回放不回那一列。沿用現有的 `itemActions` 與放不回的判斷，簽章要改時測試跟著改。先寫表裡十列與上述 Scenario 資料部分的失敗測試，再實作。
- [x] 2.3 「換上之後／拿下來之後」的列（bag-screen「Item card」第 4 塊與「After wearing」的四個 Example、「After taking off shows the loss from an item that would become inactive」「No after block when the item cannot be equipped」；design「『換上之後／拿下來之後』」）：純函式用現有的 `statsWith` 算換上或拿下後的十八項，只回有變的，照規格的固定順序與名稱，各帶變後的值與方向；不能裝備、沒有變、補給欄時回空。先寫四個 Example 與兩個 Scenario 的失敗測試（數值直接用規格裡的），再實作。
- [x] 2.4 動作結果的第一行與台詞（bag-screen「Action results」的表、「Results of actions」的 Example、「A name with a comma is not split」；design「結果的第一行與台詞由 src/game 給兩段」）：純函式把成功的動作轉成 `{ 結果行, 台詞 }`，把失敗的原因代碼轉成 `{ 結果行, 台詞 }`（`BAG_FULL` 一句、其餘一句；文字用現有的 `failureText`），不靠拆字串。先寫 Example 六列、名稱含逗號那條與兩種失敗的失敗測試，再實作。
- [x] 2.7 使用道具的回應帶孵出的寵物（region-eggs「Hatching reports the pet」兩個 Scenario；design「孵蛋顯示孵到的寵物」）：`POST /api/inventory/use` 的回應把 `petName` 換成 `hatchedPet`（`monsterId`、`name`、`level`、`personality`，不是蛋時 null），資料在 Application 從這次建立的寵物取、endpoint 只做對應。先在 `InventoryServiceTests`（Testcontainers）寫「An egg reports what hatched」的失敗測試、在 API 測試寫「Other items report no pet」，再實作；`dotnet build` 重新產生 OpenAPI、`pnpm generate:api` 重新產生 `schema.ts`，前端的轉換與 `ItemUseVo` 跟著改（舊背包的孵化提示改讀 `hatchedPet.name`，行為不變）。驗證：後端測試與 `cd frontend && pnpm check` 都綠。
- [x] 2.5 其他談話步驟的資料（bag-screen「Question before equipment becomes inactive」「Selling from the item card」「Batch sale confirmation」「Expanding a category」「Opening a box」「Loading the bag screen」的台詞與選項；level-up-popup「Level-up popup after an item gives levels」的卡片內容；design「升級卡保留熟練度等級與奧義」）：純資料／純函式給會失效的提問（兩種台詞、選項）、賣出（選項的金額、強化過的警告）、批次確認（台詞的件數、列的順序與備註、總額）、擴充（N → M、張數、有券與沒券的台詞、成功後的結果行與第二個選項）、開箱（剩幾個的台詞與選項）、升級卡（用 `levelUpPopup(report)` 的資料只留有成長的能力）、讀取失敗。先寫各條 Scenario 裡文字與數字的失敗測試（例如「一共 25 件」與 437、「30 → 35 格」、升級卡不列智力），再實作。
- [x] 2.6 裝備列與清單列的標籤（bag-screen「Equipment page」的「Seven rows」、「Equipment pick list」的「A requirement that is not met」「The supply pick list」）：純函式把道具轉成列上的標籤——裝備每項加成一個（戰鬥值在後）、補給品是效果文字照「、」拆開——與條件標籤（名稱、數值、是否不足）；補給清單只取道具分類裡種類是補給的。能用商店已有的標籤函式就共用，不重寫。先寫三條 Scenario 資料部分的失敗測試，再實作。

## 3. 入口與讀取

- [x] 3.1 [after: 1.2, 2.1] 入口（bag-screen「Entrance and places」「Entering and leaving the bag screen」；design「主角自己說話」「主角立繪的位置」）：新的背包畫面打開時在入口——軍備室背景、左上返回「城鎮」、右上金錢、主角目前職業與性別的立繪、名牌是角色名稱、台詞與選項「裝備」「背包」、後面不壓暗；「裝備」到裝備頁、「背包」到背包頁，兩頁的返回回入口；「城鎮」帶著最新的角色回城鎮。立繪的 left 照 design 的公式。先寫「Entrance」「To the equipment page and back」「Open and return」的失敗測試，再實作。
- [x] 3.2 [after: 3.1] 讀取中與讀取失敗（bag-screen「Loading the bag screen」五個 Scenario；action-feedback「Loading and failures are announced」的「Loading is announced」「A bag load failure is announced by the dialogue box」、「Shared load failure popup」；design「讀取中：入口可用，打開的頁顯示讀取的樣子」「讀取失敗由主角說，『回城鎮』真的回城鎮」）：背包與角色到齊前金錢顯示「—」、入口可用；裝備頁是「—」與七列佔位、背包頁是 12 個空格且排序與批次賣出按不到；任一請求失敗時不開共用彈窗，主角說「讀取失敗」與台詞，選項「再試一次」「回城鎮」；重試成功回到原本的地方，再失敗再說一次。先寫這些 Scenario 的失敗測試，再實作。

## 4. 裝備頁與換裝清單

- [x] 4.1 [after: 3.2, 2.6] 裝備頁（bag-screen「Equipment page」四個 Scenario、job-mastery-rewards「Inventory reports the reached level bonuses」的「The bag shows the same strength as the character page」、「Inactive equipment is marked in the bag」的「Inactive boots on the equipment page」；design「能力面板的值照現行在前端算」）：上方固定的能力區（HP、SP、四項能力、物理｜魔法表、四個單項，值用 `statsWith` 算、千分位、不預覽），下面「目前裝備」七列只有列會捲；有裝備的列有圖與孔、名稱 +N、部位、標籤（一行、放不下收成「另 N 項」）；空的列寫「沒有<部位>裝備」「沒有補給」；失效的列有「失效」標籤、標籤劃掉；每一列都能按、進該部位的清單。先寫「Current values match the server」「Seven rows」「An empty slot opens its pick list」「Inactive boots on the equipment page」的失敗測試，再實作（「Values follow an action at once」留到 6.2）。版面照 design 的 Design Source。
- [x] 4.2 [after: 4.1] 換裝清單（bag-screen「Equipment pick list」的「A slot with a worn item」「Nothing to change to」「A requirement that is not met」「The supply pick list」、「Entrance and places」的「Back from a pick list keeps the position」、「Sorting」的「The pick list shares the bag's sort」）：面板標題是部位名、右側排序鈕；身上那件釘在最上面（「裝備中」或「失效」），下面是該分類背包裡的道具照該分類的排序，補給清單只列補給品並顯示數量；條件不足的那一項標不足、圖框變錯誤色、照樣能按；沒東西寫「沒有別的可以換」；返回「裝備」回裝備頁原本的捲動位置；排序與背包頁同一份設定。先寫這六條的失敗測試，再實作。

## 5. 背包頁

- [x] 5.1 [after: 3.2] 分類與格子（bag-screen「Bag page」三個 Scenario、「Holes show the picture of the stone they hold」三個 Scenario、「Sorting」的「Toggle direction」與例表、「Sort remembered per category」）：左邊十二個分類兩欄（沒有全部；空的分類變淡但能選），右邊標題列（分類名、已用／容量、排序鈕、批次賣出）與四欄格子（道具、空格、最後一格擴充）；格子有圖、+N、×N、孔，條件不足的裝備蓋紅；分類欄與格子各自捲動；選的分類在背包畫面開著時保留。排序用現有的 `sortItems` 與儲存鍵。先寫這些 Scenario 的失敗測試，再實作。
- [x] 5.2 [after: 5.1] 批次賣出模式（bag-screen「Batch sale mode」七個 Scenario）：按「批次賣出」後擴充格隱藏、按格子改成勾選、勳章與售價 0 的格子停用、跨分類保留選取且分類鈕顯示數量、全選／全不選只管目前分類且跳過強化過的、底部一列顯示已選件數與金額與「取消」「賣出」；取消或離開背包頁都結束模式並清掉選取。沿用 `game/batchSale.ts`。先寫七個 Scenario 的失敗測試，再實作。

## 6. 道具卡與談話步驟

- [x] 6.1 [after: 4.2, 5.1, 1.1, 1.3, 2.2, 2.3] 道具卡（bag-screen「Item card」全部 Scenario 與 Example、「Item card actions」的「Cancel」「A medal」「A worn item that does not fit back」「The equip action follows the adjusted stat」「Supply unequip fills a matching stack」、「Equipment pick list」的「No sale from a pick list」、「Entrance and places」的「Back is blocked while a card is shown」、「Rating bonuses on items are listed by name」三個 Scenario、「Inactive equipment is marked in the bag」的「Card of an inactive weapon」「Comparison against an inactive item」「Opening a card marks nothing on other rows」）：按格子、清單列或釘住的那一列開卡、不送請求——主角與對話框到前層並壓暗、返回按不到、點背景沒反應；卡片照七塊的順序、有內容才出現、太長在卡內捲動；台詞、結果行與選項照 2.2；「取消」回到開卡的地方、位置不變。先寫列出的 Scenario 的失敗測試，再實作。
- [x] 6.2 [after: 6.1, 2.4] 裝備、卸下、放進補給欄、使用與結果（bag-screen「Item card actions」的「Equip from the grid」、「Action results」七個 Scenario 與 Example、「Equipment pick list」的「Equipping returns to the equipment page」、「Equipment page」的「Values follow an action at once」；action-feedback「Shared failure popup」的「The bag does not use the popup」；design「失敗回到剛才那張卡；成功後的去向」）：動作用共用的動作等待送出、選項外觀不變；結果是沒有選項與卡片的談話步驟，點掉後成功回背包頁（同分類、同位置）或裝備頁（從清單開的），失敗回剛才那張卡；成功後換上回傳的背包並重讀角色（重讀失敗留舊的）；不出現定時提示與共用失敗彈窗，失敗結果是 alert。先寫列出的 Scenario 的失敗測試，再實作。
- [x] 6.3 [after: 6.2] 會失效的提問（bag-screen「Question before equipment becomes inactive」五個 Scenario；action-feedback「Confirmation before equipment becomes inactive」——背包不再開確認彈窗）：按「裝備」「卸下」會讓別的裝備新失效時不送請求，卡片換成提問（警告結果行、台詞、失效清單照部位順序、選項）；取消回道具卡；確認送一次請求、之後不再問。沿用 `newlyInactiveEquipment`。先寫五個 Scenario 的失敗測試，再實作。
- [x] 6.4 [after: 6.2] 從道具卡賣出（bag-screen「Selling from the item card」四個 Scenario、「Action results」的「A success on the bag page keeps the place」）：「賣出」把卡片換成賣出步驟（道具、數量的 −＋與滑桿、選項的金額跟著數量、強化過的有警告且賣出是危險色）；取消回道具卡；賣出送選的數量，結果照 6.2。先寫這些 Scenario 的失敗測試，再實作。
- [x] 6.5 [after: 5.2, 6.2] 批次賣出確認（bag-screen「Batch sale confirmation」九個 Scenario；design「批次賣出被拒絕」）：批次列的「賣出」開談話步驟——清單（強化過的在前並有備註）、可疊的列有 −＋、台詞的件數與選項的總額跟著數量、後面的控制用鍵盤也碰不到；取消保留選取與調過的數量；成功離開批次模式並說結果；失敗保留選取，數量已變動時重讀背包並修正選取，點掉後回確認（一件不剩就回批次模式的格子）。先寫九個 Scenario 的失敗測試，再實作。
- [x] 6.6 [after: 6.2] 擴充（bag-screen「Expanding a category」四個 Scenario）：擴充格開談話步驟（N → M 格、擴充券張數、台詞、選項）；沒券時「擴充」停用並換台詞；成功後留在步驟、顯示新的容量、結果行、浮起的 +S 與看不見的狀態列，第二個選項變「好了」；重開不播任何東西；失敗點掉回擴充步驟。先寫四個 Scenario 的失敗測試，再實作。
- [x] 6.7 [after: 6.2] 開箱（bag-screen「Opening a box」五個 Scenario 與 Example）：用魔石寶箱或精鍊寶盒成功後主角說「打開了 <名稱>」並列出拿到的東西；還有同一種箱子時有「再開一個」「收好」，沒有時點一下關；再開一個只顯示新的結果；再開失敗時關掉並說失敗，點掉回背包頁。先寫五個 Scenario 與 Example 三列的失敗測試，再實作。
- [x] 6.8 [after: 6.2] 升級（level-up-popup「Level-up popup after an item gives levels」六個 Scenario；design「升級卡保留熟練度等級與奧義」）：使用後回應帶 `levelUp` 時不開升級彈窗、不說一般的使用結果，主角說「升到 Lv N」與台詞，卡片有熟練度（加了才有；等級變化與奧義有才出現）與有成長的能力；點掉回背包頁；`levelUp` 是 null 時照一般結果，離開期間的升級仍在冒險畫面顯示。先寫六個 Scenario 的失敗測試，再實作。冒險與任務的升級彈窗不動。
- [x] 6.9 [after: 6.2, 2.7] 孵出的寵物帶稀有度（region-eggs「Hatching reports the pet」的「An egg reports what hatched」；design「開箱與孵蛋的結果：得到的東西放大置中」）：`hatchedPet` 多一個 `rarity`（怪物的稀有度），在 Application 取、endpoint 只做對應。先把該 Scenario 的測試改成也要求 `rarity` `Uncommon`（看它失敗），再實作；重新產生 OpenAPI 與 `schema.ts`，前端的轉換與 `ItemUseVo` 跟著加。驗證：後端測試與 `cd frontend && pnpm check` 都綠。
- [x] 6.10 [after: 6.7] 開箱結果改成放大置中（bag-screen「Opening a box」六個 Scenario 與 Example；design 同一節的尺寸與動畫）：取代 6.7 做的卡片——得到的道具顯示在舞台中間（一樣置中、兩樣並排）、下面是名牌（名稱＋道具卡效果的標籤）、主角立繪不顯示；台詞一樣是「我拿到這個！」、兩樣「我拿到這些！」；「再開一個」「收好」並排；每次結果都重掛讓動畫重播，`prefers-reduced-motion` 不播。6.7 的測試跟著改：先改成新的斷言（看它失敗），補「The same item twice in a row」，再實作。動畫本身不寫測試，8.1 實機看。
- [x] 6.11 [after: 6.9, 6.10] 孵蛋結果（bag-screen「Hatching an egg」六個 Scenario、「Action results」的「Hatching with a full stable keeps the egg」）：用寵物蛋成功後主角說「孵出了 <名字>」，寵物圖用 6.10 的同一個呈現（缺圖是怪物佔位圖），名牌有名字、稀有的「稀有」、`Lv N`、個性與加成（用同伴頁的 `personalityLabel`、`personalityBonus`）；還有同一種蛋時台詞接「蛋還有 N 顆，要接著孵嗎？」與「再孵一個」「收好」，沒有了點一下回背包頁；「再孵一個」被拒絕（含 `PETS_FULL`）時收掉結果、說失敗、回背包頁；第一次用就被拒絕照一般失敗回道具卡。先寫六個 Scenario 的失敗測試，再實作。

變更紀錄（2026-12-28）：原本的 6.9「孵蛋卡」還沒開始做就被設計定案取代，改成上面的 6.9～6.11；6.7 已完成的開箱卡片由 6.10 改成新的呈現，6.7 的紀錄保留。

- [ ] 6.12 [after: 6.11] 傳說的標籤（bag-screen「Hatching an egg」的「A legendary pet」；design 尺寸表的「傳說標籤」）：孵出 `Legendary` 的寵物時名牌在名字後放「傳說」標籤、不放「稀有」；`Rare` 照舊。`StatusTag` 多一種傳說的樣式（漸層底、深色字、外圈光，數值照 design），Storybook 補上。先把該 Scenario 寫成失敗的測試，再實作；樣式不寫測試。

## 7. 換上新畫面與清理

- [x] 7.1 [after: 6.3, 6.4, 6.5, 6.6, 6.7, 6.8, 6.11] 換上新畫面：`GameScreen.tsx` 改用新的背包畫面（props 不變）；把 `BagScreen.test.tsx`、`BagBatchSale.test.tsx`、`BagInactiveConfirm.test.tsx`、`BagInactiveMarks.test.tsx` 的每一條對到新畫面的測試，沒有對應的在 commit 訊息或回報裡列出並說明原因（例如紙娃娃、分頁的 ▲▼、「全部」鈕已經拿掉）；`GameScreen.test.tsx` 等經過背包的測試跟著改。驗證：`cd frontend && pnpm check` exit code 0，且對照清單交給主 session。
- [x] 7.2 [after: 7.1] 其他規格的例子（action-feedback「Loading and failures are announced」的「A load failure is announced by the popup」、「Shared load failure popup」的「Retry succeeds」改以勳章所為例；「Confirmation before equipment becomes inactive」六個 Scenario 改以轉職為例；「Disabled controls look」的例表）：確認勳章所與轉職已有對應的測試（`HonourScreen.test.tsx` 的讀取失敗與重試、`CharacterScreen.test.tsx` 的轉職確認），缺的那一條補上（例如「頁面上沒有其他 alert」「已經失效的不列」「連鎖照部位順序」）。驗證：每個 Scenario 與 Example 都指得出一條測試。
- [x] 7.3 [after: 7.1] 結構性變更（單獨 commit，註明 refactor 或 chore）：刪掉只有舊背包在用的檔案、樣式、圖與常數（design「舊檔只清背包自己的」列的那些），刪之前逐一 grep 確認沒有別頁引用；`BagCell.tsx` 的 `ItemPicture`、`SocketHole`、`InactiveConfirmPopup`、升級彈窗等別頁還在用的留著。驗證：刪除前後 `pnpm check` 都 exit code 0，`grep` 不到被刪名稱的引用。

## 8. 實機確認與總檢查

- [x] 8.1 [after: 7.3] 實機確認（舞台高 624、683、780 各走一次，對照 `bag-talk-shots/`）：入口（換兩三個職業與性別看立繪位置、選項有沒有蓋到臉）、讀取中進兩頁、讀取失敗與重試、裝備頁捲動與七列、每個部位的清單、背包十二個分類與排序、一件加成很多的裝備的道具卡（卡內捲動）、裝備／卸下／放進補給欄／使用、會失效的提問、賣出（一件與一疊）、批次賣出（含調數量）、擴充兩次、開箱連開（一樣與兩樣，看完整動畫、圖糊不糊）、連孵（看寵物圖大小、稀有標籤、獸欄滿了）、升級卡、失敗（背包滿）回到卡片。逐步記錄實際出現的元素並截圖；360～430 寬沒有整頁捲動、內文 ≥ 13px、小標籤 ≥ 11px。
- [x] 8.2 [after: 8.1] `./scripts/check.sh` exit code 0。
