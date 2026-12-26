## 1. 後端：來源與 API

- [x] 1.1 道具來源的計算（規格 `forge`「Item sources」，design「來源在後端算，規則放 Domain」）：Domain 純函式，輸入內容定義與各大陸的等級加成，輸出掉落地點（含小地區、推薦等級下限、排序）、商店、勳章所、配方。例表八列與「The recommended level follows the selected stars」各寫一條失敗測試（假資料，不讀正式內容），一次一條轉綠。
- [x] 1.2 [after: 1.1] 配方清單多回成品細節與材料來源（規格 `forge`「Recipe list」，design「材料來源直接放在配方清單的每個材料上」「推薦等級用含星數的下限」）：先寫 API 層失敗測試「Result details are reported」「Materials carry their sources」，再實作；現有「Result category is reported」維持通過。
- [x] 1.3 [after: 1.1] 精鍊石總覽 `GET /api/forge/refine-stones`（規格 `forge`「Refine stone catalogue」，design「精鍊石總覽另開一支 API」）：先寫 API 層失敗測試「A level 1 stone with a drop place」「A stone that does not drop」。
- [ ] 1.4 [after: 1.2, 1.3] `dotnet build` 產生 OpenAPI 文件、`pnpm generate:api` 產生 `frontend/src/api/schema.ts`；API client 與 VO 轉換加上新欄位與新的讀取（轉換有測試）。
- [ ] 1.5 移動、換星數、解放的回應帶離開期間報告（規格 `battle-pacing`「Moving, changing stars and liberating report the adventure they settled」，design「地圖上的結算也帶離開期間報告」）：先寫 API 層失敗測試「Moving after eight hours away」，再寫最小的重現測試（`WorldService` 結算後的結果帶報告），兩條一起轉綠；再補「Changing stars after two hours away」「Nothing to settle」。報告由 Application 的結算結果帶出，Api 只轉型；結算後角色的狀態與現在相同（既有的移動、星數、解放測試不改斷言就通過）。完成後 `dotnet build` 與 `pnpm generate:api` 更新 OpenAPI 與 `schema.ts`，API client 與 VO 轉換加上 `offline`（轉換有測試）。

## 2. 前端規則（src/game）

- [ ] 2.1 [after: 1.4] 來源清單的排法：掉落地點超過 4 個時「前 3 個＋其他 N 處」、剛好 4 個全列、沒有來源（規格 `forge-screen`「Material sources on the recipe card」的三個情境）；花費文字（100% 寫數字、不到寫 `0～N`，規格「Recipe card」兩個花費情境）。先寫失敗測試。
- [ ] 2.2 [after: 1.4] 精鍊卡沒有下一級精鍊石時要列哪些列、順序、哪些有「去合成」（規格 `forge-screen`「Refine card」的「No level 1 stone」「No stone of a higher level」）。先寫失敗測試。

## 3. 卡片

- [ ] 3.1 [after: 2.1] 配方卡：成品能力、裝備那一行、材料「持有/需要」、「花費」（規格「Recipe card」；design「沒有裝備條件寫「需要 無」」）。先寫失敗測試：「Owned and needed follow the count」「A short material is red」「Cost of a recipe that can fail」「Cost of a recipe that always succeeds」「Details of an equipment result」「A material result has no details」；現有「Count is limited by money and materials」維持通過。尺寸照 Design Source。
- [ ] 3.2 [after: 3.1] 來源按鈕、「其他 N 處」就地展開、「目前沒有取得方式」（規格「Material sources on the recipe card」）。先寫失敗測試「Sources of a material」「More than four drop places」「A material without a source」。按鈕按下先接到畫面外層給的處理函式，4.x 才接上換頁。
- [ ] 3.3 [after: 3.2] 「配方 ›」與「‹ 上一張」（同一條規格的「Following a recipe and coming back」「Closing from a followed recipe」）。先寫失敗測試。
- [ ] 3.4 結果彈窗「下一次」的花費（規格「Do it again」的「Next synthesis of a recipe that can fail」）。先寫失敗測試。
- [ ] 3.5 [after: 2.2] 精鍊卡：上限移到品名下面、「目前加成／無」、沒有精鍊石時的清單、「去合成 ›」（規格「Refine card」）。先寫失敗測試「The maximum is under the name」「No level 1 stone」「No stone of a higher level」「Going to merge」；現有「Only owned stones of the next level」維持通過，原本「No stone of the next level」的測試改成新的預期。鐵舖進場改讀四樣（規格「Loading the forge screen」），現有載入與失敗的測試跟著改。

## 4. 換頁

- [ ] 4.1 [after: 3.2] `GameScreen` 能從鐵舖直接到來源再回來（規格 `forge-screen`「Opening a source outside the forge」，design「到來源與回來都不經過城鎮」）：回來時同一本帳簿、書籤、卡片（含「配方 ›」開過的那幾張與次數）、清單捲動位置，重新讀角色與背包。先寫失敗測試「Back from the shop」（以假的目的地畫面測回來後的狀態與重新讀取）。做完確認同一時間只有一個 Pixi `Application`。
- [ ] 4.2 [after: 4.1] 商店：從鐵舖開到那一家、菜單翻開、那件的購買卡開著；返回鈕「鐵舖」（規格 `shop-screen`「Arriving from the forge」，design「從鐵舖來的時候，返回鈕一律回鐵舖」）。先寫失敗測試「Opened on the item」「Back returns to the forge」；從城鎮進商店的現有測試維持通過。
- [ ] 4.3 [after: 4.1] 勳章所：從鐵舖開到那項兌換的單子；返回鈕「鐵舖」（規格 `honour-screen`「Arriving from the forge」）。先寫失敗測試「Opened on the exchange」「Back returns to the forge」。
- [ ] 4.4 [after: 4.1] 地圖：單獨打開、停在那個大陸、開著那個地點的面板、選好小地區；關閉回鐵舖、前往後進冒險畫面（規格 `adventure-screen`「Map opened from another screen」與 `forge-screen` 的「Closing the map without moving」「Moving to the place」，design「從鐵舖點地點只開地圖，不進冒險畫面」）。先寫失敗測試「Opened on a place and a sub place」「Opened on the place the character is in」「Closing does not start a battle」。
- [ ] 4.5 [after: 1.5, 4.4] 地圖上三個動作的報告交給 `KeptOfflineReport`（規格 `adventure-screen`「An offline report from the map is shown on entering the adventure」，design「地圖上的結算也帶離開期間報告」）：不論地圖從冒險畫面還是鐵舖開，移動、換星數、解放成功後都把回應的報告交出去，不當場跳彈窗。先寫失敗測試「Going to a place from the forge after eight hours away」「Changing stars and closing the map」「A short settlement is not kept」。

## 5. 驗證

- [ ] 5.1 [after: 3.3, 3.4, 3.5, 4.2, 4.3, 4.5] 實機確認：照 design 的「驗收」走 390×624 與 390×780，對照板子狀態，五條路線各走一次；量配方清單回應的大小與讀取時間，寫在回報裡。差異與做不順的地方一起回報。
- [ ] 5.2 [after: 5.1] `./scripts/check.sh` exit code 0。
