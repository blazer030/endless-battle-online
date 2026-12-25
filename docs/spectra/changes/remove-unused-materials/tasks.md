## 1. 測試先行

- [x] 1.1 確認起點是綠的，並把這次會壞的既有測試先處理掉（結構性變更，前後 `dotnet test` 都綠，單獨 commit）：照 design「測試只改這次會壞的」的表處理各檔；處理完後，沒有測試再用名單上的道具當正式內容的樣本。驗證：`cd backend && dotnet test` 全綠，`grep` 測試目錄（`TestContent` 與 `MigrationTests.cs` 除外）找不到 design「刪除名單是這 113 項」表裡的代號。
- [x] 1.2 [after: 1.1] 規格 `unused-materials`「Nothing in the official content names a removed material」的情境「Every reference resolves」：加一條正式內容的結構檢查——地點掉落、怪物掉落、配方的產物與材料、勳章所兌換的品項與花費，指到的每個道具代號都是內容裡的道具。若載入時已有同樣的檢查，改成確認那條檢查涵蓋這四處並補缺的。驗證：測試在現有內容上是綠的。
- [x] 1.3 [after: 1.2] 規格 `unused-materials`「The official content holds none of the removed unused materials」與 `item-use`「No item gives proficiency or skill points」：加失敗測試——名單 113 個代號都不是道具、24 本心得書的代號都不是道具。驗證：測試先紅（道具還在）。

## 2. 移除內容

- [x] 2.1 [after: 1.3] 照 design「刪除名單是這 113 項」「掉落表直接拿掉該筆，其他筆不動」「連帶移除三條配方，保留 recipe-172」「三本心得書一起移除」移除內容：`items.json` 少 113 筆；地點的掉落表拿掉指到名單的項目（怪物的掉落若還有指到的也拿掉）；`recipes.json` 少 recipe-163、recipe-171、recipe-173。同一個 commit 照 design「gaps.md 記下移出的紀錄」更新 `docs/research/wog45/gaps.md`，並符合 `magic-kingdom-monsters`「The official content has no mission」改寫後的條文（design「魔法王國「道具都留著」的條文加例外」）與 `wog-content-import`「Missions, monsters and recipes use the extended rules」改寫後的例外（design「連帶移除三條配方，保留 recipe-172」）。驗證：1.3 的測試轉綠、1.2 的結構檢查仍綠、內容檔的 diff 只有刪除（照 design 的 Implementation Contract 確認），`dotnet test` 全綠。
- [x] 2.2 [after: 2.1] 規格 `bag-screen`「Item details」的情境「A material」：若前端或後端有測試用「舞者心得書LV1」驗這個情境，換成測試自己的假材料或「木材」。驗證：`cd frontend && pnpm check` 通過。

## 3. 存檔

- [x] 3.1 [after: 2.1] 規格 `unused-materials`「A save that holds a removed material loses it」：照 design「存檔裡的列用 migration 刪掉、不補償」先寫 migration 測試（背包有名單內兩種、名單外一種，跑完只剩名單外的），再新增 `backend/db/dml` 的 migration。開工時先確認哪些表存道具代號。驗證：migration 測試綠、`./scripts/check-sql.sh` 通過。

## 4. 收尾

- [x] 4.1 [after: 3.1] 照 design「規格不再列掉落表內容」，五條改寫的條文各有對應的結構檢查且沒有殘留的內容斷言：`central-continent-monsters`「Place drop tables carry the old drops」、`magic-kingdom-monsters`「Place drop tables of the magic kingdom carry the old drops that are not equipment」的情境「Shape of the place drop tables」（蛋在第一筆、之後至少一筆、不重複、沒有裝備）；`wild-frontier-monsters`「Drops of the removed monsters stay obtainable in their place」、`doom-kingdom-monsters`「Drops of the removed doom kingdom monsters stay obtainable in their place」、`restricted-zone-monsters`「Drops of the removed restricted zone monsters stay obtainable in their place」既有的結構檢查仍綠。沒有測試還在比對這些掉落表的筆數、頭尾項目或掉落率總和。驗證：`./scripts/check.sh` exit 0。
- [ ] 4.2 [after: 4.1] 主 session 驗收（依 design「排在禁區變更封存之後」的順序，這是整個變更的最後一步）：用腳本核對名單 113 項都不在內容、內容檔 diff 只有刪除、保留的 39 項與翡翠、億度鎔爐、顯影溶劑都還在；重跑 `./scripts/check.sh`；更新非裝備道具清單。
