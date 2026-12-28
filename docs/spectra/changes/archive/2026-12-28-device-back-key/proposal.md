## Why

使用者 2026-12-28 回報：「如果用手機按返回鍵，他會直接離開整個遊戲」。遊戲內的換頁都在同一個網頁裡切換，沒有寫進瀏覽器的瀏覽紀錄，所以手機的返回鍵（與 iPhone 的邊緣右滑、瀏覽器的上一頁）會直接回到上一個網站或關掉分頁；放置中的戰鬥也跟著中斷顯示。只有公開的遊戲資訊頁（`/info`）有處理返回。

使用者在兩種做法裡選了「返回鍵等於畫面上的返回鍵」（另一種是只擋住離開）。

## What Changes

- 進到遊戲裡（城鎮與各內頁、冒險畫面）之後，返回鍵不再離開遊戲。
- 返回鍵做的事＝畫面最上面那一層自己提供的「退回一步」：
  - 彈窗開著：等於點彈窗外面關掉；一定要選一顆鈕的讀取失敗彈窗，等於按離開的那一顆（「關閉」「回城鎮」等）。
  - NPC 對話開著：等於點對話框外面（招呼收起、確認取消、結果回清單）；點外面不會關的對話，返回鍵沒有反應。
  - 單據、明細、子頁開著：等於它的關閉或返回。
  - 都沒有：等於畫面左上的返回鍵（例如勳章所回城鎮、從鐵舖開的商店回鐵舖）。
- 沒有地方可退的時候（城鎮、沒有返回鍵的畫面）：返回鍵沒有反應，留在遊戲裡。
- 等待結果中、畫面的返回鍵被停用時、進出場動畫中：返回鍵沒有反應。
- 標題頁與建立角色：有可以關或可以退的就照上面做；沒有的時候返回鍵照瀏覽器原本的行為離開。
- 遊戲的網址不變，不會多出可以「下一頁」的紀錄。
- 公開的遊戲資訊頁照舊，不受影響。

已知限制：瀏覽器規定玩家要先點過畫面一次才擋得住返回，所以剛開啟、還沒點過任何東西就按返回，仍會離開。

## Non-Goals

- 不做離開前的確認視窗（「確定要離開嗎？」）。
- 不把各頁做成網址（不能用網址直接開到某一頁、重新整理後仍回城鎮）。
- 不改畫面上任何返回鍵、關閉鍵的行為與外觀。
- 不處理電腦鍵盤的 Esc。

## Capabilities

### New Capabilities

- `device-back-key`: 裝置的返回鍵在遊戲裡的行為。

### Modified Capabilities

(none)

## Impact

- Affected specs: 新增 `device-back-key`。
- Affected code:
  - New: frontend/src/game/backSteps.ts（最上層的「退回一步」是誰）、frontend/src/ui/stage 下接瀏覽紀錄的部分與登記用的 hook
  - Modified: frontend/src/ui/App.tsx、frontend/src/ui/kit/BackButton.tsx、frontend/src/ui/kit/TalkLayer.tsx、frontend/src/ui/companions/BackButton.tsx、frontend/src/ui/feedback/Popup.tsx、frontend/src/ui/feedback/LoadFailurePopup.tsx、frontend/src/ui/feedback/ActionWait.tsx，以及各畫面自己的單據、明細與子頁（清單由任務 1.1 盤點）
- 後端、API、內容檔都不動。
