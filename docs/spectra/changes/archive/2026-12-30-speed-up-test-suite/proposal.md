## Why

雲端同一輪的後端測試耗時 24 分 50 秒，管理後台的 Vitest 另花 11 分 48 秒，最後仍有逾時。調整職業時需要完整報告，日常開發只需要迅速知道計算、資料選取、儲存與畫面互動是否正確。

## What Changes

- 在現有檢查流程量測各階段和慢案例，記錄失敗階段、結束碼與並行度。先建立可比較的基線，再依量測安排各批改動。
- 用能手算答案的小型假資料驗證平衡報表。測試實際公式、正式與草稿來源、兩種技能等級和五種配點、基準讀寫與相容性。保留小型串接與可重現性驗證，完整職業模擬留給後台產生報告。
- 先處理後台技能與職業表單中的重複渲染，再評估遊戲前端純邏輯測試使用 Node 的效益。保留實際按鍵、欄位連動、驗證失敗與送出流程。
- 讓立繪測試一次解碼後檢查多列像素，保留實際轉檔、尺寸與輸出比對。

## Non-Goals

- 不調整任何職業數值、正式報表的模擬時數、種子或樣本數。職業強度由設計者比較實際報告後判斷。
- 不共用登入、角色或資料庫狀態，不調高逾時、不自動重試、不跳過檢查，不改提交門檻。不更動現有 API、產品畫面、正式圖片處理或部署方式。

## Impact

- Affected specs: none
- Affected code:
  - New: 測試資料、量測與檢核工具，置於 backend/EndlessBattle.Tests/、scripts/。
  - Modified: scripts/check.sh、backend/EndlessBattle.Tests/、backend/EndlessBattle.Application/Balance/、backend/EndlessBattle.Application/Admin/、backend/EndlessBattle.Application/DependencyInjection.cs、admin/src/content/、frontend/vite.config.ts、frontend/src/test/、tools/assets/src/。Application 的改動限於提供可獨立驗證的計算與報告產生介面。
  - Removed: 無。
- Compatibility: 維持對外行為、回應格式、舊基準檔和既有檢查的成功與失敗判定。沿用現有工具鏈。
