## 1. 紅點由前端從任務板資料判斷

- [x] 1.1 `src/game/` 有一個純函式，從任務板資料回答任務板要不要亮紅點（規格「Mission board sign shows a dot when something needs attention」的條件表）。驗證：單元測試涵蓋條件表的五列。

## 2. 城鎮每次顯示出來讀一次

- [x] 2.1 [after: 1.1] 城鎮顯示出來時送一次 `GET /api/missions`，停留期間不重送，過期回應丟掉；第一次讀取中與讀取失敗不顯示紅點也不顯示錯誤，之後的讀取中沿用上一次結果。驗證：城鎮的測試涵蓋規格的「The read fails」「Returning from the mission board」（只送一次）與既有的「Town makes no adventure requests」仍通過。

## 3. 紅點只是視覺提示，另給輔助文字

- [x] 3.1 [after: 2.1] 任務板名牌在該亮時顯示紅點（`aria-hidden`），名牌的可及名稱加上有委託要處理的說明；其他名牌不變。樣式照 design.md 的 Design Source 表，顏色用 theme.css 變數。驗證：城鎮的測試涵蓋規格的「A mission is ready to complete」「A daily mission can be accepted」「Hands are full」「Nothing to do」（以可及名稱與紅點元素是否存在判斷）；樣式不寫測試。

## 4. 驗收

- [x] 4.1 [after: 3.1] 實機在視窗寬 390 與 430 下看公會前的任務板名牌：有紅點與沒有紅點各截一張存 `.design-work/shots/town-mission-dot-impl/`，位置與大小對照 `.design-work/shots/town-mission-dot-zoom.png`；確認城鎮停留時沒有重複送 `GET /api/missions`、沒有送冒險請求。用完 `preview_stop`。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` exit 0（背景跑、不同時開 api 預覽、後面不接其他指令）。
