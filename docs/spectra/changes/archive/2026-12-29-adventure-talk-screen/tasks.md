## 1. 共用元件與純資料

- [x] 1.1 kit 缺的元件（design「Design Source」的篩選列與地圖選單面板；design「Implementation Contract」的共用元件）：三選一分段鈕（選中的樣式、按得到的範圍 44）、地圖最下面的選單面板外殼；各有 Storybook。
- [x] 1.2 技能欄的純資料（adventure-screen「Skill slot sheet」；design「使用者定的」的互換與篩選、「設計 session 定、跟整頁一起定案的（照做）」）：按下候選技能後五格的結果（四種情況）、候選清單（類型與職業篩選、分組、奧義排最後）、空清單的四種文字、職業清單（各階有沒有候選、每個職業的技能名）、篩選何時重設。完成時：規格表的四列與各情境有純函式測試。
- [x] 1.3 設定的純資料（adventure-screen「Adventure settings sheet」；design「主 session 定的（列給使用者，可以改）」的藥水清單與 −1）：門檻的步進與文字、−1 顯示與送出成 0、有沒有改過、藥水列與藥水清單的內容（使用中置頂、沒有藥水）。
- [x] 1.4 地圖的純資料（adventure-screen「Map and moving」；design「Design Source」的地圖鏡頭）：各區的鏡頭、打開明細時的位移與要藏的圖釘、怪物列的等級文字與稀有標籤；常數照設計稿的 `BOX`、`PINS`。
- [x] 1.5 台詞（adventure-screen「Waiting and failures」「Offline summary popup」「Map and moving」；level-up-popup「Level-up popup follows the offline summary」）：各情況的第一行與台詞、離開摘要與升級卡片的資料。

## 2. 主畫面

- [x] 2.1 [after: 1.5] 新版面（adventure-screen「Adventure screen layout」「Status box」「Skill rail」；design「Design Source」的主面板、技能格、「稿上沒畫、照現行保留的」）：一塊面板放狀態、技能、戰報，地面線改在面板上緣往上 16，舞台元件不動；空格的樣子；讀取中與連線不穩照舊。
- [x] 2.2 [after: 2.1] 加成與委託（adventure-screen「Location bar」「Mission plaque」「Mission plaque list」）：加成點開黑色清單、委託移到同一列右邊、兩個只開一個。
- [x] 2.3 [after: 2.1] 離開摘要與離開期間的升級改成主角說話（adventure-screen「Offline summary popup」「Talk steps set the adventure screen back」；level-up-popup「Level-up popup follows the offline summary」）：卡片內容、固定與捲動、接續順序（含道具與地圖留下來的報告）。

## 3. 地圖

- [x] 3.1 [after: 1.1, 1.4] 滿版地圖、選單面板與地點明細（adventure-screen「Map and moving」「Map opened from another screen」；design「使用者定的」的難度標示）：圖釘、分頁、明細開關與選單的顯示、前往、讀取中、讀不到時主角說話；debug 的「模擬」鈕留在怪物列。
- [x] 3.2 [after: 3.1] 星數與解放（adventure-screen「The map shows and changes the stars of a continent」「The map shows and completes the liberation mission of a continent」；design「主 session 定的（列給使用者，可以改）」的解放面板）：星數在選單面板、兩個數字、解放面板、成功的提示。

## 4. 選技能與設定

- [x] 4.1 [after: 1.1, 1.2, 2.1] 選技能頁與職業清單（adventure-screen「Skill slot sheet」）：五格、目前技能與卸下、篩選、候選清單、互換並儲存、變動的格子彈一下。
- [x] 4.2 [after: 1.3, 2.1] 冒險設定頁與藥水清單（adventure-screen「Adventure settings sheet」）：滑桿、選藥水、確認才送出（先 advance）、返回放棄、成功的提示。

## 5. 接線與清理

- [x] 5.1 [after: 3.2, 4.1, 4.2] 失敗改成主角說話（adventure-screen「Waiting and failures」「Talk steps set the adventure screen back」）：前往、設定、技能、星數、解放。
- [x] 5.2 [after: 5.1, 2.2, 2.3] 返回鍵（adventure-screen「Device back key on the adventure screen」）：表上每一層。
- [x] 5.3 [after: 5.2] 刪掉冒險頁專用的舊元件與樣式（design「Implementation Contract」的舊元件）；其他頁還在用的不動。

## 6. 驗證

- [x] 6.1 [after: 5.3] 實機確認並截圖（樣式在這裡看）：舞台高 624、683、780 各走一遍——主畫面、加成與委託、地圖五區與地點明細、換星與解放、選技能（互換、搬移、卸下、篩選、職業清單）、設定（選藥水、確認、返回放棄）、離開回來與升級、各種失敗；對照 design「Design Source」的截圖。
- [x] 6.2 [after: 6.1] `./scripts/check.sh` 通過。
