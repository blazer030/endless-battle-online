## 1. 內容

- [x] 1.1 完成「Rare monsters of the restricted area drop their own material」：`items.json` 有 item-3441～item-3444 四種素材，`monsters.json` 的 monster-1183、1193、1203、1211 各在 `drops` 最後多一筆，數值照規格的表與設計「素材的道具資料」「掉落機率讓素材平均一小時各拿到一個左右」。驗證：正式內容通過載入器的既有測試（`dotnet test --filter-class "*JsonGameContentTests"`）；測試不讀正式內容，所以不為這些數值新增測試。
- [x] 1.2 完成「The keys of the restricted area are synthesised from the four materials」：`recipes.json` 最後依序多 recipe-235～recipe-238，照設計「每把鑰匙四種素材都要，數量照星數」各要 1、2、3、4 個，成功率 100。驗證：同 1.1 的載入測試。 [after: 1.1]
- [x] 1.3 完成「Every place is entered without a key or a pass」改寫的部分與設計「鑰匙在鐵舖合成，不在勳章所兌換」：`honour-shop.json` 不再有 honour-3、honour-4、honour-29、honour-101，其餘項目的內容與順序不變。驗證：同 1.1 的載入測試，且 `git diff` 只刪這四項。 [after: 1.2]
- [x] 1.4 `./scripts/check.sh` exit code 0。 [after: 1.3]

## 2. 圖片

- [x] 2.1 使用者看過並同意匯入後，八張道具圖（item-3441～3444、item-1338、item-1339、item-1405、item-1522）用 `tools/assets` 的 `import` 進 R2 與清單；沒同意前不執行。驗證：`pnpm cli missing items` 不再列出這八個鍵。 [after: 1.4]

## 3. 確認（主 session）

- [x] 3.1 用 scratchpad 的腳本比對內容檔與規格的兩張表，並確認改動前後其他道具、掉落、配方、兌換項目完全相同。驗證：腳本沒有列出差異。 [after: 1.3]
- [x] 3.2 本機實機：測試角色補上素材後，鐵舖「其他」分頁看得到四把鑰匙的配方與材料來源，合成一把洞窟鑰匙；勳章所看不到鑰匙。驗證：截圖。 [after: 1.4]
- [x] 3.3 圖片匯入後再跑一次 `./scripts/check.sh` exit code 0。 [after: 2.1]
- [x] 3.4 封存前審查找到的缺口：「Exchange details in the listing」「Reward pictures」「Arriving from the forge」——`honour`、`honour-screen` 規格裡用到已刪除兌換項目的例子改掉，規則不變。驗證：`spectra validate restricted-zone-keys` 通過，且 `docs/spectra/changes/restricted-zone-keys/specs/honour*/` 不再提到 honour-3、honour-29。 [after: 3.3]
