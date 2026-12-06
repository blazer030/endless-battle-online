## 1. 對照現況

- [x] 1.1 （規格「Popup papers」）逐一對照程式：共用彈窗預設是正式紙；升級／習得成功、轉職成功、離開期間、鐵舖成功結果帶證書紙；失敗彈窗、讀取失敗彈窗、登出確認、鐵舖失敗結果、標題頁讀取失敗字條、建角問答框是正式紙；世界裡的單據仍用撕邊羊皮紙。驗證：讀 `frontend/src/ui/feedback/Paper.css`、`Popup.css` 與各彈窗元件的 class，並確認 `frontend/src/game/forgeResults.test.ts` 有釘住鐵舖結果的成功／失敗分類；對不上的地方列出來另開修正。
