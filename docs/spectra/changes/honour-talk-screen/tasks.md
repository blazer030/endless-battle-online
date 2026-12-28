## 1. 共用元件

- [x] 1.1 清單列右側的花費（ui-kit「List row cost」；design「kit 補兩處」）：`ListRow` 可以改給一到五個花費（小圖、千分位數量、朗讀名稱），列的朗讀名稱帶每個「<數量> <名稱>」；標成不足的那個用錯誤色並對輔助技術標成不足，列照樣能按；可以指定排到名稱下一行。給字、給金額或都不給時跟現在一樣。完成時：`ListRow.test.tsx` 有對應三個 Scenario 的測試並通過，Storybook 有兩種與五種花費的例子。
- [x] 1.2 對話層立繪的大小（ui-kit「Talk layer portrait size」）：`TalkLayer` 圖片網址的立繪可以給高度與上緣離舞台底的距離，不給是 560／420。完成時：`TalkLayer.test.tsx` 有預設與 720／560 兩個測試並通過，現有用到 `TalkLayer` 的四頁測試不用改就通過。

## 2. 資料準備（frontend/src/game）

- [x] 2.1 分頁、排序與篩選（honour-screen「Exchange panel」「Medal filter」；design「頁面層次與台詞是 src/game 的純資料」）：新檔 `frontend/src/game/honourTalk.ts` 的純函式——兌換項目歸到七個分頁（五個裝備部位、其餘道具歸「道具」、傭兵）、分頁內依勳章總數由少到多再照內容順序、依選中的勳章留下花費含任一種的項目、哪些分頁沒有東西、目前分頁變空時的下一個分頁、選滿五種回到沒選。完成時：`honourTalk.test.ts` 用假資料覆蓋「Exchange panel」的「Tabs by reward」「Sorted by medals needed」與「Medal filter」四個 Scenario 並通過。
- [x] 2.2 [after: 2.1] 談話步驟與台詞（honour-screen「Clerk greeting and layers」「Exchange confirmation」「Exchange results」「Loading the honour screen」的台詞表；design「設計 session 定、使用者沒有逐項看過的（照做，列給使用者）」「主 session 定的（列給使用者，可以改）」）：純資料描述招呼（一般、一枚都沒有）、確認的四種情況（已有傭兵先於勳章不夠）、結果的八種情況（拒絕取第一個原因、`BAG_FULL` 帶分類名稱、其他都是「沒有換成」）、連續兌換的累計與第 2 次起的台詞、讀取失敗（從城鎮與從鐵舖的第二個選項）。完成時：`honourTalk.test.ts` 對每張表的每一列有測試並通過。
- [x] 2.3 [after: 2.1] 列與確認卡的資料（honour-screen「Exchange panel」的列、「Exchange confirmation」的卡片內容）：純函式把兌換項目轉成列上的標籤（沿用背包與商店的道具標籤函式，負的能力標成負的）、花費（不足的標記）、確認卡的各區塊（勳章持有／需要、跟身上同部位的比較含「身上有、這件沒有」的能力、條件、孔與精鍊上限、消耗品效果、傭兵五項）。完成時：`honourTalk.test.ts` 覆蓋「Negative armour」「Short of medals」「Several of one reward」「Compared with the equipped item」並通過。

## 3. 新畫面

- [x] 3.1 [after: 1.2, 2.2] 招呼與讀取（honour-screen「Clerk greeting and layers」「Loading the honour screen」「Enter and leave the honour screen」；action-feedback「Shared load failure popup」的「The honour screen does not use the popup」）：新的勳章所畫面開啟時讀勳章所資料與背包各一次，顯示公會大廳背景、返回「公會前」、莉瑟（高 720）與招呼，不顯示金錢；資料到了才能點掉招呼換成清單；任一讀不到由莉瑟說讀取失敗並給「再試一次」「回公會前」，不出現共用彈窗；招呼時按返回回城鎮。完成時：`HonourScreen.test.tsx` 覆蓋這三條的 Scenario 並通過。
- [x] 3.2 [after: 3.1, 1.1, 2.3] 兌換清單（honour-screen「Exchange panel」「Medal filter」「Reward pictures」；design「使用者定的」）：面板有勳章篩選格（短名、持有數、「全部」、0 個變淡仍可點）、七個分頁（沒東西的停用）、清單列（圖、名稱、花費、能力與條件標籤、條件不足圖示底變紅、不變淡）；傭兵的圖是名稱第一個字；換分頁或篩選捲回頂端。完成時：`HonourScreen.test.tsx` 覆蓋這三條的 Scenario 並通過。
- [x] 3.3 [after: 3.2] 兌換確認（honour-screen「Exchange confirmation」）：點列開確認、不送請求；卡片照 2.3 的資料畫；換得起有「兌換」「取消」且點背景不動作；勳章不夠或已有傭兵沒有選項、點哪裡都回清單；說話時返回鍵不能按；取消後分頁與捲動位置不變。完成時：`HonourScreen.test.tsx` 覆蓋五個 Scenario 並通過。
- [x] 3.4 [after: 3.3] 兌換結果（honour-screen「Exchange results」）：選「兌換」用共用等待送出；結果照表顯示；道具可以「再換一次」（不夠時停用）與「好了」，卡片顯示累計；裝備與失敗點了回清單；成功後用回傳資料並重讀角色與背包、回報角色；失敗後重讀勳章所資料；連續換等待時前一次結果留著。連續換的回饋動畫時長放 `frontend/src/motion/timings.ts`。完成時：`HonourScreen.test.tsx` 覆蓋八個 Scenario（「去派遣」的切頁在 4.1）並通過。
- [x] 3.5 [after: 3.4] 從鐵舖來（honour-screen「Arriving from the forge」）：帶著兌換 id 打開時不說招呼，資料到了就顯示那一項所在的分頁與它的確認；返回一律「鐵舖」；讀取失敗的第二個選項「回鐵舖」。完成時：`HonourScreen.test.tsx` 覆蓋三個 Scenario 並通過，`ForgeScreen` 從來源列開勳章所的現有測試通過。

## 4. 接線與清理

- [x] 4.1 [after: 3.4] 去派遣（companions-screen「Opening on the mercenary contract」；honour-screen「Exchange results」的 `去派遣`；design「同伴頁多一個開啟位置」）：`CompanionsScreen` 可以直接開在傭兵所、契約開著；`GameScreen` 在勳章所選「去派遣」時切到同伴頁的那個位置，之後「同伴」回入口、「城門」回城門。完成時：`GameScreen.test.tsx` 或同伴頁測試覆蓋兩個 Scenario 並通過。
- [x] 4.2 [after: 3.5, 4.1] 換上新畫面並刪掉舊的（design「舊素材只清勳章所自己的」；action-feedback「Popup papers」——羊皮紙兌換單不再存在）：`GameScreen.tsx` 從城鎮與從鐵舖都用新畫面（圓形展開、收回、不送冒險請求的現有測試通過）；刪掉 `HonourRack.tsx`、`HonourSheet.tsx`、`HonourScreen.css` 與 `honour.ts` 裡只給舊畫面用的函式和它們的測試；背景圖用 `tools/assets` 的 `design` 指令從設計的原始檔轉進 `frontend/src/assets/honour/hall.webp`；舊圖確認沒有別處引用後刪掉；`screenImages.ts` 的勳章所預載與 `docs/art/README.md` 的素材表跟著改。完成時：`cd frontend && pnpm check` 通過，`grep` 找不到被刪檔案與函式的引用。

- [x] 4.3 [after: 4.2] 去派遣之後回勳章所（companions-screen「Opening on the mercenary contract」改過的條文；honour-screen「Coming back from the mercenary hall」；取代 4.1 做的「同伴→入口、城門→城門」）：從勳章所開的傭兵所返回鍵寫「勳章所」、按了回勳章所（最新角色、不放圓形展開）；回來的勳章所不招呼、清單停在「傭兵」分頁、返回鍵「公會前」回城鎮公會前，原本從鐵舖開的也一樣；從同伴入口開的傭兵所照舊。4.1 當時寫的「Back goes through the entrance」測試改成新的情境。完成時：兩條條文的七個 Scenario（含名冊讀取失敗按「關閉」回勳章所；action-feedback 表的那一列同步改了）都有測試並通過，`cd frontend && pnpm check` 通過。

## 5. 驗證

- [x] 5.1 [after: 4.2] 實機確認並截圖（樣式不寫測試，在這裡看）：用測試帳號在舞台高 624、683、780 各走一遍——招呼、清單七個分頁、勾一種與兩種勳章、勾滿五種回到全部、五種勳章的那一列、負護甲的三件、確認卡（裝備在 624 高要能在卡片內捲到「精鍊上限」）、勳章不夠、已有傭兵、換到裝備、連換三次（看得到每次的回饋）、背包滿、簽下傭兵與去派遣、從鐵舖來、讀取失敗；對話開著時背景與面板失焦、返回鍵清楚；無整頁捲動。截圖放共用筆記目錄並回報哪些沒看到。
- [x] 5.2 [after: 5.1] `./scripts/check.sh` exit code 0。
- [ ] 5.3 [after: 4.3] 實機走一次「簽下傭兵→去派遣→勳章所→公會前」與「從同伴入口開傭兵所→同伴」，截圖放共用筆記目錄；`./scripts/check.sh` exit code 0。
