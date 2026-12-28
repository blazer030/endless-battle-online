## 1. 內容

- [ ] 1.1 照 `docs/spectra/changes/stone-drops-by-monster/values.json` 改 `backend/content/monsters.json`（stone-drops「A monster drops stones of one kind only」「The stone's level follows the monster's level」「Stone drop chances follow the monster's rank」；design「使用者定的（2026-12-28～29）」「主 session 定的（列給使用者，可以改）」）：211 隻的 `drops` 先拿掉魔石與精鍊石，再接上檔案裡的項目；其他掉落保留。完成時：每隻怪的石頭掉落與 `values.json` 逐項相同。
- [ ] 1.2 `backend/content/world.json` 21 個地點的 `drops` 拿掉魔石與精鍊石（stone-drops「A monster drops stones of one kind only」）：其餘項目與順序不動。完成時：地點表沒有任何 `Stone`、`RefineStone` 類別的道具。
- [ ] 1.3 [after: 1.1, 1.2] 用一次性的腳本核對規格的情境並把結果寫在回報裡（stone-drops「The highest stones are only made」與其他三條；design「各大區各星數掉的等級」）：一隻怪只有一種、每個大區十六種都有來源、等級範圍不重疊且最低 31、沒有只能合成的石頭、三種機率。不新增讀正式內容的測試；因正式內容改變而失敗的既有測試回報主 session。

## 2. 確認

- [ ] 2.1 [after: 1.3] 實機：資訊頁看三隻怪（一般、菁英、首領各一）的掉落與等級條件怎麼顯示、任一地點不再列石頭、任一顆 LV1 精鍊石與 LV4 魔石的來源；用測試角色在末日王城 1 星與任一大區高星各掛一段時間（或用現有的 debug 手段），確認掉到的石頭等級與怪物等級相符。資訊頁沒有顯示等級條件時回報，不自行加。
- [ ] 2.2 [after: 2.1] `./scripts/check.sh` 通過。
