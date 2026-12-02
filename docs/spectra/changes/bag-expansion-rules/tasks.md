## 1. 擴充格數結構

- [x] 1.1 ♻️ 結構性變更（單獨 commit，行為不變）：照設計「擴充格數用 BagExpansions 值物件」新增 `Domain/Items/BagExpansions`（`SlotsFor(category)` 沒記的是 0、`Add(category, slots)` 累加、`BagExpansions.Legacy(bagBonus)` 只給道具與魔石），`InventoryRules.Capacity`／`TryAdd`／`TryAddEach`、`DepotRules.TryTake` 與所有傳 `character.BagBonus` 的呼叫端（`Shop`、`MissionRewards`、`HonourShop`、`ConsumableUse`、`InventoryService`、`ShopService`、`DepotService`、`ForgeService`、`AdventureService`）改成傳 `BagExpansions.Legacy(character.BagBonus)`；`Character.BagBonus` 暫時保留。先寫 `BagExpansionsTests`（`SlotsFor_MissingCategoryIsZero`、`Add_Accumulates`、`Legacy_GivesConsumableAndStoneOnly`），改動前後既有 `InventoryRulesTests`、`ConsumableUseTests` 與全部後端測試都綠。

## 2. 每類擴充資料

- [x] 2.1 照設計「每類擴充存成 characters.bag_expansions JSON」新增 `backend/db/ddl/V000000022__bag_expansions_per_category.sql`：`characters.bag_expansions JSON NOT NULL DEFAULT (JSON_OBJECT())`，`bag_bonus > 0` 的角色轉成 `{"Consumable": n, "Stone": n}`，再拿掉 `bag_bonus`；`docker compose up -d` → `./scripts/scaffold-db.sh`。先寫 Testcontainers 的 `DatabaseSchemaTests.BagExpansions_ConvertEarlierBagBonus`（舊值 4 → 道具與魔石各 4、其他沒有，對應「Earlier bag expansion carries over」）與新角色預設 `{}`，migration 前失敗、套用後通過。 [after: 1.1]
- [x] 2.2 `Character.BagBonus` 改成 `Character.BagExpansions`，`CharacterRepository` 讀寫 `bag_expansions`（鍵用分類 enum 名稱、只存大於 0 的），拿掉 `BagExpansions.Legacy`，所有呼叫端改傳 `character.BagExpansions`，達成「Bag capacity per category」：12 類各自 15＋該類擴充。先寫 `InventoryRulesTests.Capacity_UsesEachCategoryExpansion`（勳章 10 → 25、武器 5 → 20、其他 15）、`CharacterRepositoryTests.UpdateAsync_StoresBagExpansions`、Testcontainers 的 `InventoryEndpointsTests.Get_ReportsCapacityPerCategory` 與 `EconomyEndpointsTests.Buy_RefusesWhenWeaponCategoryFull`（武器擴 5 格、已有 20 件時買武器回 `BAG_FULL`）；原本「只有道具與魔石能擴」「勳章、鑰匙不能擴」的測試改成新規則。 [after: 2.1]

## 3. 擴充券

- [ ] 3.1 照設計「擴充券增加道具的 amount 格」在 Domain 新增 `Items/BagExpansion.Expand`（道具是 `BagExpansion` 時回傳該類加上 amount 的新 `BagExpansions`，否則 `NOT_USABLE`），`ConsumableUse` 對 `BagExpansion` 改成 `NOT_USABLE`、拿掉設定 `BagBonus` 的分支；`TestContent/items.json` 的 `test-bag-expansion` 改成 amount 5。先寫 `BagExpansionTests.Expand_AddsItemAmountToCategory`、`Expand_RefusesNonExpansionItem` 與 `ConsumableUseTests` 的 `BagExpansion` 不能使用，原本 `Use_BagExpansionSetsNotAdds` 這類舊規則測試刪除。 [after: 2.2]
- [ ] 3.2 照設計「擴充 API 指定擴充券那一疊與分類」新增 `InventoryService.ExpandAsync` 與 `POST /api/inventory/expand`（`{ inventoryId, category }` → `InventoryResponse`），達成「Bag expansion ticket」的擴充與拒絕：先寫 Testcontainers 的 `InventoryEndpointsTests.Expand_AddsTicketAmountToCategory`（3 張擴勳章兩次 → 容量 25、剩 1 張、其他 15）、`Expand_RefusesWithReason`（規格表四列：`ITEM_NOT_FOUND`、`NOT_USABLE`、`REQUEST_INVALID` ×2，背包與版本不變）、`Use_RefusesBagExpansionTicket`；`dotnet build` 重產 `backend/openapi`，`frontend` 與 `admin` 執行 `pnpm generate:api`。 [after: 3.1]

## 4. 擴充券取代舊背包

- [ ] 4.1 照設計「舊背包道具換成擴充券」達成「Earlier bag items become tickets」與「Bag expansion ticket」的上架：`backend/content/items.json` 新增 `bag-expansion-ticket`（背包擴充券、Consumable、BagExpansion、amount 5、price 10000、shopLevel 4、可買、說明「在任一分類最後的「＋」格使用，該分類 +5 格」），刪除 `item-455`、`item-456`、`item-533`、`item-542`、`item-1332`；`missions.json` 的 `mission-138`、`mission-208` 獎勵改成擴充券 ×1；新增 `backend/db/ddl/V000000023__replace_bag_items_with_ticket.sql` 把 `character_inventory`、`character_depot` 的 5 種舊背包 `item_id` 改成 `bag-expansion-ticket`，內容與 migration 同一個 commit。先寫 `JsonGameContentTests` 的擴充券定義、沒有舊背包、兩個任務獎勵（正式內容），Testcontainers 的 `DatabaseSchemaTests.EarlierBagItems_BecomeTickets`（2 個 `item-455` → 2 張擴充券）與 `EconomyEndpointsTests.Shop_Level4ListsBagExpansionTicket`。 [after: 3.2]

## 5. 拿掉銀行

- [ ] 5.1 照設計「倉庫與銀行整個拿掉」的銀行部分：先寫 Testcontainers 的 `EconomyEndpointsTests.Bank_RoutesAreGone`（deposit、withdraw 都 404）與 `CharacterEndpointsTests.Me_HasNoBankField`；刪除 `Domain/Economy/Bank`、`Application/Economy/BankService`、`Api/Endpoints/BankEndpoints`、`BankAmountRequest`、`Character.Bank`、`CharacterResponse.Bank`、`ErrorCodes` 的 `InvalidAmount`、`NotEnoughBank` 與相關測試；新增 `backend/db/ddl/V000000024__remove_bank.sql` 拿掉 `characters.bank`，`docker compose up -d` → `./scripts/scaffold-db.sh`；重產 `backend/openapi` 與兩邊 `schema.ts`；同一個 commit 裡前端跟著拿掉銀行（重產的 `schema.ts` 沒有 `bank` 與銀行路徑，不改會編譯失敗）：`api/client.ts` 的存款、提領方法，`game/character.ts`、`api/characterData.ts` 的 `bank`，`ui/BagScreen.tsx` 的「銀行」子頁與相關前端測試、`game/inventory.ts` 兩個已刪代碼的文字。後端全部測試與 `frontend` 的 `pnpm check` 綠。 [after: 4.1]

## 6. 拿掉倉庫

- [ ] 6.1 照設計「倉庫與銀行整個拿掉」的倉庫部分與「倉庫櫃與相關配方、掉落的處理」，達成「No depot or bank」的後端：先寫 Testcontainers 的 `EconomyEndpointsTests.Depot_RoutesAreGone`（三條路由 404）、`DatabaseSchemaTests.Depot_TableIsGone`，以及 `JsonGameContentTests` 的正式內容沒有 7 種倉庫櫃與 `recipe-168`～`recipe-170`、`monster-399`／`monster-409` 掉 `bag-expansion-ticket`（topr 370）；刪除 `DepotRules`、`DepotService`、`IDepotRepository`、`DepotRepository`、`DepotEndpoints`、`InMemoryDepotRepository`、`Character.DepotBonus`、`ConsumableKind.DepotExpansion`（含 `JsonGameContent` 的檢查與 `TestContent` 的 `test-depot-expansion`）、`ErrorCodes` 的 `DepotFull`、`StackLimit`；改內容檔；新增 `backend/db/ddl/V000000025__remove_depot.sql`（刪倉庫櫃的持有紀錄、`DROP TABLE character_depot`——使用者 2026-12-02 同意只用這一次、拿掉 `characters.depot_bonus`），scaffold；admin 的 `itemLabels.ts`、`ItemVo.ts` 拿掉倉庫擴充；重產 openapi 與兩邊 `schema.ts`；同一個 commit 裡前端跟著拿掉倉庫：`api/client.ts` 的倉庫方法、`ui/BagScreen.tsx` 的「倉庫」子頁與相關前端測試、`api/inventoryData.ts` 與 `game/inventory.ts` 的 `DepotExpansion` 與兩個已刪代碼的文字。後端測試、`frontend` 與 `admin` 的 `pnpm check` 綠。 [after: 5.1]
- [ ] 6.2 舊外殼背包分頁只剩「背包、裝備、商店、鍛造」，擴充券不再出現「使用」：`game/inventory.ts` 的 `isUsable` 拿掉 `BagExpansion`。先寫 `BagScreen.test.tsx` 的 `BagTab_OffersFourSubPages` 與「擴充券展開後沒有使用鈕」、`inventory.test.ts` 的 `BagExpansion` 不可使用，前者確認 5.1、6.1 的子頁刪減、後者失敗後再改；`frontend` 的 `pnpm check` 綠。 [after: 6.1]

## 7. 文件與收尾

- [ ] 7.1 文件對齊：`docs/superpowers/specs/2026-10-21-wog-remake-design.md` 的銀行、背包容量、消耗品三處註明「2026-12-02 bag-expansion-rules：倉庫與銀行已拿掉、每類各自擴充」；裁定彙整（一）第 5 條註明已作廢；確認「Honour listing」只從背包數勳章（既有 `HonourServiceTests` 通過，規格拿掉「不算倉庫」的說法即可）。以 `git diff` 檢查文件內容。 [after: 6.2]
- [ ] 7.2 `./scripts/check.sh` exit code 0。 [after: 7.1]
