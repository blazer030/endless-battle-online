## Why

冒險設定的每個門檻一次只能調 5%，而且每按一下就先結算戰鬥、再送出整份設定，按鈕要等回應回來才會動。每按一下要等一次結算加一次存檔的來回，本機約 70 毫秒（估計，EBO-dev 依關閉時量到的結算 31 毫秒＋設定更新 35 毫秒推算），經過 NAS 或手機網路會更久；從 15% 調到 50% 要這樣等 7 次。（提案初版寫的「833、997、1001 毫秒」是在背景的無頭瀏覽器用「等下一格畫面」量的，那時每秒只更新一格，數字不準，作廢。）使用者（2026-12-26）：「要調整自動補水還是逃跑時，按一下就會發一個 request 就會停頓一下」。

## What Changes

- 冒險設定面板裡按 ＋／− 只改畫面上的數值，立刻反應，不送任何請求。
- 關閉面板（按 × 或點暗處）時，數值和打開時存好的不同才存一次：先結算到當下的戰鬥，再送整份設定；沒改就直接關，不送請求。
- 存的期間面板留在畫面上、照共用的等待規則顯示墨點；成功才關閉。
- 存失敗時面板不關，五個門檻回到上次存好的值，並顯示共用的失敗彈窗。
- 面板仍然沒有儲存按鈕、沒有「尚未儲存」的標記、沒有說明文字。
- 「Waiting and failures」條文裡「every settings press」改成「saving the settings」，對應的情境一起改。

## Non-Goals (optional)

- 不改旅館「自動住宿」分頁：那裡已經是停手 `InnThresholdSaveDelayMilliseconds` 後才存一次（規格 inn-screen「Automatic rest thresholds」）。
- 不改門檻的步進（5%）、上下限、顯示文字，也不加拖曳。
- 不改按鈕大小與面板樣式；觸控尺寸另外和其他頁一起處理。
- 不改後端：`PUT` 設定的 API 與規則不動。
- 否決的做法：比照旅館用「停手一段時間後存」。面板關閉前沒有別的地方會用到新門檻（戰鬥在面板開著時不會讀畫面上的值），關閉時存一次就夠，也不必處理計時器和先後回應。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `adventure-screen`: 「Adventure settings sheet」從每按一下就存改成關閉面板時存一次；「Waiting and failures」跟著把「每次按設定」改成「存設定」。

## Impact

- Affected specs: `adventure-screen`（修改）
- Affected code:
  - Modified:
    - frontend/src/ui/adventure/AdventureSettings.tsx
    - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - New: (none)
  - Removed: (none)
