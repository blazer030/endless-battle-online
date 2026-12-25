## 1. 規則：小數只活到放大那一步

- [x] 1.1 盤點並回報（不改程式）：列出所有不經 `MonsterLevel.AtLevel`／`MonsterLevel.Scale`／`RewardFormulas` 就直接讀怪物 Lv 1 數值的地方（`backend/EndlessBattle.Domain/Pets/`、`backend/EndlessBattle.Domain/World/MonsterFormula.cs`、`backend/EndlessBattle.Domain/World/PlaceMonsters.cs`、`backend/EndlessBattle.Application/Admin/Content/` 的怪物檢查、`backend/EndlessBattle.Application/Balance/`），寫明每一處拿到小數後要怎麼處理（先放大再四捨五入，或只做比較不用處理）。有任何一處沒辦法照「打鬥、獎勵、寵物用到的永遠是整數」處理時停下回報主 session。驗證：回報裡有這份清單。
- [x] 1.2 [after: 1.1] 結構性變更，單獨以結構性變更 commit，前後 `dotnet test` 都要綠：把怪物定義裡會隨等級放大的欄位（規格「A monster is defined at level 1 and scaled by its level」列的十項、八個可選戰鬥值、經驗、金錢）改成能放一位小數的型別（用 `decimal`，不用 `double`，避免 3.5 這類值的進位誤差），遇到時的值仍是整數；現有內容全是整數，行為不變。型別怎麼拆（同一個紀錄型別加上放大後一律是整數，或拆成內容用與戰鬥用兩個型別）由 EBO-dev 依 1.1 的清單選改動最小的，選了哪一種寫進回報。
- [x] 1.3 [after: 1.2] 規格「A monster is defined at level 1 and scaled by its level」的情境「Values with one decimal place」與「The decimal is kept until the level is applied」：先在 `MonsterLevelTests` 加失敗測試 `One_decimal_values_are_rounded_after_scaling`（HP 13.9、物理傷害 3.5、物理護甲 2.1、敏捷 2.7 在 Lv 1、2、61、83 的值照規格的表；物理傷害 3.5 與 4 在 Lv 83 分別是 191 與 219），再讓放大規則在 Lv 1 也四捨五入。經驗 7.6 的那一欄用 `RewardFormulas` 的測試驗（大區倍率 1、星數倍率 1 時 Lv 1、2、61、83 是 8、8、142、415）。規格「Money is the monster's base money times its level multiplier」：金錢 7.6 在 Lv 83 是 415，加一條測試。
- [x] 1.4 [after: 1.3] 寵物：用怪物數值的地方（1.1 清單裡 `Pets/` 的每一處）拿到一位小數的物種時，寵物的每一項數值仍是整數。先加失敗測試（測試自己組一隻 HP 13.9、物理傷害 3.5 的物種，不讀正式內容），再改到通過；1.1 的清單顯示寵物都經過 `AtLevel` 而不需要改時，只留測試。

## 2. 內容檔載入

- [x] 2.1 [after: 1.4] 規格「A monster is defined at level 1 and scaled by its level」的情境「More than one decimal place is rejected」與 `monster-levels` 的金錢 requirement：內容檔的怪物數值可以寫一位小數並載入；`physicalDamage` 3.25、`money` 1.25 各自讓載入丟出 `GameContentException`，訊息含怪物編號與欄位名。先在內容載入的測試（用 `EndlessBattle.Tests/TestContent/` 或測試自己寫的暫存內容，不讀正式內容）加這三條失敗測試，再改 `MonsterCodec` 與載入檢查。`element`、`encounterRate`、`stability`、`armorPenetration` 寫小數時載入失敗（維持整數），加一條測試。

## 3. 後台與試算表

- [x] 3.1 [after: 2.1] 規格 content-draft「Monster level-1 values accept one decimal place」與「Monster records carry experience」：admin API 讀寫怪物紀錄時保留一位小數、整數寫回時不帶小數點（讀出再原樣存回，草稿檔那隻怪的內容逐位元組不變）、兩位小數存檔被擋下且錯誤的 `field` 是該欄位。先在 `AdminMonsterTests` 依規格四個情境中的前三個各加一條失敗測試（資料用測試內容，不借正式內容），再改 `MonsterRecord` 與存檔檢查；`dotnet build` 後 `backend/openapi/EndlessBattle.Api_admin.json` 這些欄位的型別是 number，`cd admin && pnpm generate:api` 重新產生 `admin/src/api/schema.ts`（不手改）。
- [x] 3.2 [after: 3.1] 規格 content-draft「Monster level-1 values accept one decimal place」的表單部分與 admin-console「The monster form edits experience」：後台怪物表單這 20 個欄位可以輸入並送出一位小數（例如物理傷害 3.5、經驗 7.6），輸入兩位小數時表單擋下、不送出。先在 `admin/src/content/monsters/` 的表單測試加失敗測試（輸入 3.5 送出的紀錄是 3.5；輸入 3.25 不送出），再改表單與轉換；樣式不寫測試。驗證：`cd admin && pnpm check`。
- [x] 3.3 [after: 3.2] 規格 content-draft「Monster level-1 values accept one decimal place」的情境「The content sheet keeps the decimal」：`tools/content-sheet` 匯出再匯入後，`agility` 2.7 仍是 2.7、內容檔沒有變動。先在 `tools/content-sheet/src/` 的互轉測試加失敗測試，再改怪物表數字欄的讀寫（若現有讀寫本來就保留小數，只留測試並在回報註明）。驗證：`cd tools/content-sheet && pnpm check`。

## 4. 收尾

- [x] 4.1 [after: 3.3] 現有內容不受影響：平衡報告重算後與 `backend/balance-baseline/report.json` 的數字一致（現有內容全是整數）；不一致時不重存基準，把差異回報主 session。`backend/content/monsters.json` 沒有被這個變更改動（`git diff --stat` 起點到 HEAD 不含這個檔）。
- [x] 4.2 [after: 4.1] `./scripts/check.sh` 以 exit code 0 通過（前景執行、看 exit code）。回報列出 1.1 的清單、1.2 選的型別做法、新增的測試名稱、沒有測試的規格情境與原因。

## 5. 主 session 驗收（不交 EBO-dev）

- [x] 5.1 [after: 4.2] 主 session 讀整個 commit 區間的 diff、在最新 HEAD 重跑 `./scripts/check.sh`；在後台把一隻測試用草稿怪物的物理傷害改成 3.5 存檔、確認草稿檔寫的是 3.5，再丟棄草稿（不發布）。
