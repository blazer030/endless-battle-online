## 1. 內容

- [ ] 1.1 照 `docs/spectra/changes/stone-drops-by-monster/values.json` 改 `backend/content/monsters.json`（stone-drops「A monster drops stones of one kind only」「The stone's level and chance follow the area and the star」；design「使用者定的（2026-12-28～29）」「主 session 定的（列給使用者，可以改）」）：211 隻的 `drops` 先拿掉魔石與精鍊石，再接上檔案裡的項目；其他掉落保留。完成時：每隻怪的石頭掉落與 `values.json` 逐項相同。
- [ ] 1.2 `backend/content/world.json` 21 個地點的 `drops` 拿掉魔石與精鍊石（stone-drops「A monster drops stones of one kind only」）：其餘項目與順序不動。完成時：地點表沒有任何 `Stone`、`RefineStone` 類別的道具。
- [ ] 1.3 [after: 1.1, 1.2] 用一次性的腳本核對規格的情境並把結果寫在回報裡（stone-drops「The highest stones are only made」與其他三條；design「各大區各星數掉的等級」）：一隻怪只有一種、每個大區十六種都有來源、各星的等級範圍不重疊、各大區各星的等級與機率符合規格的表、沒有只能合成的石頭。不新增讀正式內容的測試；因正式內容改變而失敗的既有測試回報主 session。

## 2. 資訊頁

- [ ] 2.1 公開道具資料的 `monsterDrops` 每個機率一筆並帶 `stars`（public-game-data「Public item data for the information page」；design「資訊頁星數的寫法」）：星數由掉落的等級範圍、該怪遇到的等級與大區各星加成算出；同怪同道具同機率合成一筆、沒有任何星數成立的不列；順序照怪物、再照第一個星數。OpenAPI 與 `frontend/src/api/schema.ts` 重新產生。完成時：規格新增的情境有測試（用測試內容）。
- [ ] 2.2 [after: 2.1] 資訊頁道具詳情的怪物掉落一筆一列並標星數（info-page「Item detail window of the information page」）：部分星數才標，「1 星」「2～4 星」；機率的寫法不動。完成時：規格新增的情境有測試。

## 3. 確認

- [ ] 3.1 [after: 1.3, 2.2] 實機：資訊頁看一顆 LV1 精鍊石與一顆魔石的取得方式（同一隻怪各星數分開列、機率與 `values.json` 一致）、一般／菁英／首領各一隻的怪物明細、任一地點不再列石頭；用測試角色在任一大區打一段時間，掉到的石頭等級與星數相符。
- [ ] 3.2 [after: 3.1] `./scripts/check.sh` 通過。
