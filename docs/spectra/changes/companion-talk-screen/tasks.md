## 1. 後端規則

- [x] 1.1 寵物上限 50（pets「Pet listing」的「The stable holds fifty pets」；region-eggs「A full stable refuses hatching」）：`PetRules.MaxPets` 改 50；孵蛋與任務獎勵在第 50 隻收得下、第 51 隻回 `PETS_FULL`；`GET /api/pets` 回的上限是 50。先把現有用到上限的測試跑過一次確認都是引用常數，再改。
- [x] 1.2 寵物等級上限 150（pet-growth「Pet levels and the experience they need」「Pet listing carries growth values」；design「Implementation Contract」的後端）：`PetRules.MaximumLevel` 改成自己的 150、不再等於怪物上限；Lv 149 拿到再多經驗也停在 Lv 150、經驗 0；`maxLevel` 回 150、Lv 150 的下一級所需是 0。怪物等級上限仍是 200（`MonsterLevelTests` 不改就通過）。
- [x] 1.3 [after: 1.2] 拿到寵物時等級不超過 150（pets「A pet's level and starting intimacy are set when it is obtained」；design「主 session 定的」第一項）：`PetCapture.NewPet` 把等級壓在上限內（遇敵列 160–180 的蛋孵出 Lv 150）；任務內容的 `rewards.pet.level` 151 載入失敗並指出任務。測試用 TestContent 與假資料，不讀正式內容。
- [x] 1.4 [after: 1.2] 一次餵多隻（pet-growth「A pet gains experience only by absorbing another pet」「Absorbing a pet is refused in four cases」）：`PetGrowth.CanAbsorb`／`Absorb` 收多隻，照規格的拒絕順序與例子表逐列寫測試（含重複 id 算一次、一隻不行整筆不動）；`PetService.AbsorbAsync` 一次移除全部被餵的並存回吃的那隻；`POST /api/pets/absorb` 的請求改成 `absorbedPetIds`，沒有 id 回無效請求。先寫 API 層級的測試（Lv 1 一次吃 Lv 1 與 Lv 2 的普通寵物後是 Lv 3、兩隻都不在了）。
- [x] 1.5 清單回稀有度（pets「Pet listing」的「Rarity of a listed pet」）：`GET /api/pets` 每隻多回 `rarity`，物種不在內容時是 `Common`。
- [x] 1.6 [after: 1.4, 1.5] `dotnet build` 重產 OpenAPI、`pnpm generate:api` 重產 `frontend/src/api/schema.ts`；`frontend/src/game/pets.ts` 的轉換加上稀有度與多隻的吸收請求，舊的單隻呼叫先保留到 3.4 換掉（這一步結束前後端都能 build、測試全綠）。

## 2. 純資料與共用元件

- [x] 2.1 [after: 1.6] 寵物清單的篩選與排序（companions-screen「Pet list」）：`src/game` 新的純函式——攜帶中置頂、篩選全部／普通／稀有與哪些停用、三種排序的第一個方向與反向、同分時的順序；照規格的情境與例子表寫測試。
- [x] 2.2 [after: 2.1] 餵寵物的選取（companions-screen「Feeding pets to a pet」）：純資料——勾選與取消、改篩選後保留、合計經驗、前後等級與經驗（沿用 `pets.ts` 現有的升級預覽）、夠升到最高等級時其他不能選、攜帶中排最後不能選、送出失敗保留與成功清空。規格的「Selecting several pets」「Enough to reach the highest level」先寫成測試。
- [x] 2.3 同伴頁的頁面流程（companions-screen「Enter and leave the companions screen」「Opening on the mercenary contract」「Keepers speak load failures」）：純資料——目前在哪一頁、從哪裡來（同伴、背包、任務板、勳章所）、每一頁返回鈕的字與去處、讀取失敗時離開選項的字。
- [x] 2.4 新的共用元件（design「Design Source」的尺寸表、「Implementation Contract」的前端）：可勾選的寵物列（頭像、名字、等級、物種、標籤、勾選圓圈、停用）、選取合計列、果實列、稀有度標籤的顏色；放 `ui/kit` 並補 Storybook。互動（點列勾選、停用不反應）寫測試，樣式不寫。

## 3. 獸欄

- [x] 3.1 [after: 2.3, 2.4] 入口與米菈招呼（companions-screen「Companions entrance」「Mira's greeting」「Companions pages use the talk layout」；design「使用者定的」的原稿兩項、「主 session 定的（列給使用者，可以改）」的入口讀不到與米菈台詞）：兩張卡與狀態、讀不到時不顯示狀態仍可進；米菈三種招呼與點了之後去哪；獸欄讀取失敗由米菈說。
- [x] 3.2 [after: 2.1, 3.1] 寵物清單（companions-screen「Pet list」）：標題與 `n / 50`、每列的內容與稀有度標籤、篩選列與排序選單、空清單的兩種文字、點列進資訊頁、返回。
- [x] 3.3 [after: 3.2] 寵物資訊與動作（companions-screen「Pet information」「Keepers speak results」「Companion actions use the shared waiting」）：三條量條、餵養／能力／戰鬥數值、攜帶與放回、改名、放生（含放生最後一隻）、各種結果與失敗的台詞、失敗後回到原本的問題並保留輸入。
- [x] 3.4 [after: 3.3] 餵果實（companions-screen「Feeding fruits」）：四列、價格只在表頭、停用條件與 10 秒倒數、吃飽時不送出只說話、成功用浮字不開對話、`TOO_SOON` 與錢不夠的台詞。
- [x] 3.5 [after: 2.2, 3.3] 餵寵物多選（companions-screen「Feeding pets to a pet」；design「使用者定的」的多選、不做全選、不另外提醒，「設計 session 定、跟整頁一起定案的（照做）」的預設排序與升到 150 回資訊頁）：候選清單與自己的篩選排序、勾選與合計列、單隻與多隻的確認卡、送出一次請求、結果後留在本頁或回資訊頁、失敗保留選取；`餵寵物` 的停用條件。舊的單隻吸收呼叫與 `AbsorbConfirmPopup` 在這一步之後不再被引用。

## 4. 傭兵所

- [x] 4.1 [after: 3.1] 巴頓招呼、名冊與僱用（companions-screen「Mercenary hall on the talk layout」「Keepers speak results」）：三種招呼與選項、名冊五列（僱用中、價格千分位與不足、勳章所）、點列後的五種情況、僱用成功進契約頁。
- [x] 4.2 [after: 4.1] 契約頁、派遣、召回、解約、改名（companions-screen「Mercenary hall on the talk layout」「Keepers speak load failures」）：契約頁內容與底列、冒險地清單四個分頁與建議等級、派遣確認、解約確認、改名 `n / 8`、冒險地讀取失敗的「再試一次」「回契約」。
- [x] 4.3 [after: 4.2] 從勳章所直開契約頁（companions-screen「Opening on the mercenary contract」；design「稿上沒畫、照現行保留的」）：不經入口與招呼、返回鈕「勳章所」、解約後回勳章所、讀取失敗的「回勳章所」；勳章所那邊現有的測試不改就通過。

## 5. 背包與任務板

- [x] 5.1 [after: 3.2] 背包「獸欄已滿」（bag-screen「A full stable offers the way to it」「Hatching an egg」「Action results」；companions-screen「Enter and leave the companions screen」）：第一次使用與「再孵一個」被 `PETS_FULL` 拒絕時主角說「獸欄已滿」與兩個選項、點背景沒有反應、「先不要」回背包、「去獸欄」直接開寵物清單（返回鈕「背包」、讀取失敗「回背包」）、回來停在蛋的分類並重新讀背包與角色。`GameScreen` 加這個入口。
- [x] 5.2 [after: 5.1] 任務板「去獸欄」（missions-screen「Lise speaks feedback and errors」）：`PETS_FULL` 時莉瑟那一句旁邊多一顆「去獸欄」、下一個動作時跟著那一句消失；點了開寵物清單（返回鈕「任務」、讀取失敗「回任務」），回來任務板重新讀、不開單子、獎勵沒有領。

## 6. 返回鍵與清理

- [x] 6.1 [after: 4.3, 5.2] 裝置返回鍵（device-back-key「The back key takes one step back on the topmost layer」「The back key does nothing when there is no step back」）：米菈與巴頓的問題等同「取消」、結果等同點背景、讀取失敗等同「回…」、各頁等同返回鈕、背包「獸欄已滿」等同「先不要」、從背包開的清單回背包、送出中沒有反應。
- [x] 6.2 [after: 6.1] 同伴頁不再用共用彈窗（action-feedback「Shared failure popup」「Shared load failure popup」「Loading and failures are announced」「Disabled controls look」「Popup button colours」「Popup papers」）：同伴頁的動作失敗與讀取失敗都不出現 `FailurePopup`、`LoadFailurePopup`；米菈或巴頓說的失敗是 `role="alert"`、其他句子是一般狀態訊息、讀取中有一個看不見的「讀取中」狀態；停用的樣子用 `ui/kit` 元件自己的。補「失敗時畫面上沒有彈窗、對話框是 alert」的測試；後兩條規格只是拿掉同伴頁的例子，沒有程式要改。
- [x] 6.3 [after: 6.2] 清理（design「Implementation Contract」的清理）：刪掉 `AbsorbConfirmPopup`、`KeeperSay`、`RenameField`、同伴頁自己的 `BackButton`、`PenButton`、`useKeeperPage`、舊的 CSS 與 `assets/companions/` 不再引用的圖，每一個刪之前搜尋引用；`FailurePopup`、`LoadFailurePopup` 留著。結構性變更，單獨 commit，測試不改就通過。

## 7. 確認

- [x] 7.1 [after: 6.3] 實機確認（design「Implementation Contract」的驗收、「Risks / Trade-offs」）：624、683、780 三種高度照驗收清單逐項走過並截圖；50 隻寵物的清單捲動；design「稿上沒畫、照現行保留的」逐項確認還在。測試帳號的帳密只放在檔案裡、不印出來。
- [x] 7.2 [after: 7.1] `./scripts/check.sh` 通過（以 exit code 判斷）。

## 8. 審查後的修正

- [x] 8.1 動作失敗後重讀該頁資料（companions-screen「Keepers speak results」的「A feeding whose answer was lost」「The contract ended meanwhile」）：同伴頁任何動作失敗（被拒或沒有回應）後，在背景重讀寵物或傭兵，不出墨點、重讀失敗不說話；已不在清單上的寵物從選取拿掉，餵寵物送出的是目前還在清單上的選取；該頁的寵物或契約不見時，關掉失敗後回寵物清單或巴頓的招呼。先寫「餵食的回應遺失、再看清單」這條失敗測試。
- [x] 8.2 選中的篩選不停用（companions-screen「Pet list」的「The chosen filter stays enabled」）：補這個情境的測試，程式已經是這樣。
- [x] 8.3 一次刪多隻寵物（pet-growth「Absorbing a pet is refused in four cases」；行為不變）：`IPetRepository` 加一次移除多隻的方法，`PetService.AbsorbAsync` 改用它，不再逐隻查詢與儲存；現有的吸收測試不改就通過。結構性變更，單獨 commit。
- [x] 8.4 清掉沒人引用的舊圖（design「Implementation Contract」的清理）：`frontend/src/assets/inn/counter-edge.webp`、`door-plate.webp` 刪之前再搜尋一次引用；`docs/art/README.md` 拿掉這兩張與已刪的 `pet-silhouette`、`stall-gate`、`name-plate` 的列。
- [x] 8.5 [after: 8.1, 8.2, 8.3, 8.4] `./scripts/check.sh` 通過。
- [x] 8.6 花錢的動作失敗後重讀角色（companions-screen「Keepers speak results」的「A fruit feeding whose answer was lost」）：餵果實或僱用失敗（被拒或沒有回應）後都重讀角色，不只 `NOT_ENOUGH_MONEY`；不出墨點、重讀失敗不說話。先寫「餵果實的回應遺失、金錢更新」這條失敗測試。
- [x] 8.7 [after: 8.6] `./scripts/check.sh` 通過。

## 9. Codex 審查後的修正

- [x] 9.1 兩間共用角色回應的先後（companions-screen「Keepers speak results」）：獸欄與傭兵所各有一份角色重讀的先後紀錄，獸欄失敗後的重讀若在傭兵所僱用成功之後才回來，會把金錢蓋回舊值。改成整個同伴頁共用一份，任何一間收到較新的角色後，較早送出的重讀都丟掉。先寫「獸欄的重讀晚於傭兵所的僱用成功」這條失敗測試。
- [ ] 9.2 選取被拿掉就不再回來、沒有選取時收掉餵食的問題（companions-screen「Keepers speak results」）：重讀後不能餵的寵物從選取裡真的拿掉（現在只是顯示時濾掉，之後又能餵時會自己回到選取）；餵食的確認開著時若重讀讓選取變成 0 隻，問題收掉，不留下「要把這 0 隻餵給…」與可按的「餵」。各先寫一條失敗測試。
- [ ] 9.3 任務交付寵物的測試要真的在滿欄下跑：`MissionServiceTests.Complete_PetDeliveryFreesRoomForPetReward` 還是放 10 隻，上限改成 50 後已經不是滿欄；改成放到 `PetRules.MaxPets` 隻，並確認把「先移除交付的寵物」拿掉時這條會失敗。只改測試。
- [ ] 9.4 `PetFeeding.test.tsx` 的 `Feeding_ConfirmingSeveral_SendsOneRequest`：假回應（Lv 11、經驗 1,100）跟選的三隻合計 2,100 經驗對不上，改成與成長規則一致的結果（Lv 12），斷言跟著改。只改測試。
- [ ] 9.5 [after: 9.1, 9.2, 9.3, 9.4] `./scripts/check.sh` 通過。

