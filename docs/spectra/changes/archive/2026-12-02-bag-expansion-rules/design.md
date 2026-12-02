## Context

背包頁要換成新設計（HomeJ 背包第三版）。功能對照時發現新設計的擴充規則與現行程式不同，使用者 2026-12-02 決定先把規則與資料換掉（本變更），新背包畫面另開第二段變更、等 EBO-design 的 BagFit 新比例稿。

現況：

- `Character.BagBonus` 是一個 int（`characters.bag_bonus`），`InventoryRules.Capacity(category, bagBonus)` 只讓道具（Consumable）與魔石（Stone）加上它，其他 10 類固定 15 格。
- `ConsumableUse` 的 `BagExpansion` 是「設成 amount」，amount 不大於目前值時回 `NO_EFFECT`；內容有 5 種背包（2、3、4 格在商店賣，5、6 格是任務獎勵）。
- 倉庫（`DepotRules`、`DepotService`、`character_depot`、`characters.depot_bonus`、7 種倉庫櫃）與銀行（`Bank`、`BankService`、`characters.bank`，Lv15 才能存）都只在舊外殼背包分頁的子頁使用。設計文件把它們列為 WOG 原有系統，當初保留是為了 PvP 時防止掉物品與錢；現在暫時不做 PvP，新設計也沒有這兩個功能。
- 呼叫 `InventoryRules` 並傳入 `character.BagBonus` 的地方：`Economy/Shop`、`Missions/MissionRewards`、`Honour/HonourShop`、`Items/ConsumableUse`（魔石寶箱檢查）、`Application` 的 `InventoryService`、`ShopService`、`DepotService`、`ForgeService`、`AdventureService`。

## Goals / Non-Goals

**Goals:**

- 12 個分類各自記擴充格數，容量＝15＋該類擴充，勳章與鑰匙也能擴。
- 新增「背包擴充券」與指定分類擴充的 API；擴充券不能從「使用」用。
- 舊 5 種背包換成擴充券，任務與商店改用擴充券。
- 倉庫、銀行、倉庫櫃與只給它們用的原因代碼全部拿掉。

**Non-Goals:**

- 新背包畫面（第二段變更，等 BagFit）；舊外殼背包與裝備子頁先保留，第二段換新頁時再拿掉。
- 新背包頁之前不在舊外殼加暫時的擴充按鈕（使用者決定不加），這段時間擴充券在畫面上無法使用。
- 寶箱開箱彈窗（已記在 `.spectra/todos.json`）。
- 不補償既有銀行存款與倉庫道具（使用者決定直接作廢）。
- 商店分頁、鍛造分頁不動。

## Decisions

### 擴充格數用 BagExpansions 值物件

Domain 新增 `Items/BagExpansions`（不可變，內部是 `ItemCategory → int` 對照），提供 `SlotsFor(category)`（沒記的是 0）與 `Add(category, slots)`。`InventoryRules.Capacity`、`TryAdd`、`TryAddEach`、`DepotRules.TryTake` 與所有呼叫端都改成傳 `BagExpansions` 而不是 int。先以結構性變更導入（`BagExpansions.Legacy(bagBonus)` 只給道具與魔石，行為不變，`Character` 暫時保留 int），下一步換資料與規則時再拿掉 `Legacy`。

替代方案：`Capacity` 改收 `IReadOnlyDictionary<ItemCategory,int>`。不採用，因為「沒記就是 0」「只能加不能減」這些規則會散在各呼叫端。

### 每類擴充存成 characters.bag_expansions JSON

`characters` 新增 `bag_expansions JSON NOT NULL DEFAULT (JSON_OBJECT())`，鍵是分類的 enum 名稱（`"Consumable"`、`"Medal"`…），值是擴充格數；只存大於 0 的分類。既有 `bag_bonus > 0` 的角色轉成 `{"Consumable": n, "Stone": n}`，然後拿掉 `bag_bonus`。`Character.BagBonus` 改成 `Character.BagExpansions`，`CharacterRepository` 讀寫 JSON。

替代方案：另開 `character_bag_expansions(character_id, category, slots)` 表。不採用，因為角色每次存檔都要多寫一張表，而擴充值永遠跟著角色一起讀寫，JSON 欄位更簡單；`refine_bonus`、`sockets` 已經是同樣做法。

Migration：`backend/db/ddl/V000000022__bag_expansions_per_category.sql`，步驟 migration → `docker compose up -d` → `./scripts/scaffold-db.sh`。

### 擴充券增加道具的 amount 格

擴充券仍是 `ConsumableKind.BagExpansion`，每張讓指定分類加上道具的 `amount` 格（內容是 5），沒有上限、可以無限疊。這樣格數只寫在內容檔，不寫死在程式。`ConsumableUse` 對 `BagExpansion` 改回 `NOT_USABLE`（跟 Supply、Capture 一樣），`POST /api/inventory/use` 用擴充券會被拒絕、數量不變。

### 擴充 API 指定擴充券那一疊與分類

`POST /api/inventory/expand`，body `{ "inventoryId": <擴充券那一疊的 id>, "category": "<ItemCategory 名稱>" }`，成功回 `InventoryResponse`（該類 `capacity` 增加、擴充券少一張）。拒絕時回 400 與原因代碼、什麼都不變：

| 情況 | 原因 |
| --- | --- |
| 缺 `inventoryId` 或 `category`、`category` 不是 12 類之一 | `REQUEST_INVALID` |
| 背包裡沒有這一疊（不存在、不是自己的） | `ITEM_NOT_FOUND` |
| 這一疊已裝備 | `ALREADY_EQUIPPED` |
| 那一疊不是 `BagExpansion` 道具 | `NOT_USABLE` |

規則放 Domain 的 `Items/BagExpansion.Expand`（檢查＋回傳新的 `BagExpansions`），`InventoryService.ExpandAsync` 負責讀寫與扣券，Api 只轉換。擴充不需要先結算冒險（容量變大不影響過去的戰鬥）。

替代方案：只傳 `category`、伺服器自己找券。不採用，因為新畫面本來就知道擴充券那一疊，而且之後若有不同 amount 的券，指定那一疊才不會用錯。

### 舊背包道具換成擴充券

內容新增 `bag-expansion-ticket`「背包擴充券」：道具分類、`consumable: BagExpansion`、`amount: 5`、`price: 10000`、`shopLevel: 4`、可在商店買，說明「在任一分類最後的「＋」格使用，該分類 +5 格」。刪除 `item-455`、`item-456`、`item-533`、`item-542`、`item-1332`；`mission-138`、`mission-208` 獎勵裡的舊背包改成擴充券 ×1。Migration `backend/db/ddl/V000000023__replace_bag_items_with_ticket.sql` 把 `character_inventory` 與 `character_depot` 裡這 5 種的 `item_id` 改成 `bag-expansion-ticket`（數量照舊；每一列一疊，最多 99，不會超過堆疊上限）。內容與 migration 同一個 commit，避免資料庫有內容裡不存在的道具。

依「原則上不刪道具，真要刪就個案處理、連同持有紀錄一起刪」：這次的個案是換成擴充券後再刪道具定義。

### 倉庫與銀行整個拿掉

**Supersedes**：裁定彙整（一）第 5 條「綁定物可以存取倉庫」（計畫 7・Task 4），倉庫不存在後作廢。

- 銀行：刪除 `Domain/Economy/Bank`、`Application/Economy/BankService`、`Api/Endpoints/BankEndpoints`、`BankAmountRequest`、`Character.Bank`、`CharacterResponse.Bank`；migration `backend/db/ddl/V000000024__remove_bank.sql` 拿掉 `characters.bank`（存款直接作廢）。
- 倉庫：刪除 `Domain/Economy/DepotRules`、`Application/Economy/DepotService`、`Application/Inventory/IDepotRepository`、`Infrastructure/Persistence/DepotRepository`、`Api/Endpoints/DepotEndpoints`、`Character.DepotBonus`、`ConsumableKind.DepotExpansion`、測試的 `InMemoryDepotRepository`；migration `backend/db/ddl/V000000025__remove_depot.sql` 刪掉倉庫櫃的持有紀錄、`DROP TABLE character_depot`（使用者 2026-12-02 同意這次使用一次）、拿掉 `characters.depot_bonus`。
- 原因代碼：`DEPOT_FULL`、`STACK_LIMIT`、`INVALID_AMOUNT`、`NOT_ENOUGH_BANK` 只有倉庫或銀行用，從 `ErrorCodes` 與前端文字移除；`LEVEL_TOO_LOW` 仍給轉職與任務。
- 前端：`api/client.ts` 拿掉倉庫與銀行方法，`game/character.ts`、`api/characterData.ts` 拿掉 `bank`，`ui/BagScreen.tsx` 拿掉「倉庫」「銀行」子頁，`game/inventory.ts` 拿掉 `DepotExpansion` 與上述代碼的文字。

### 倉庫櫃與相關配方、掉落的處理

刪除 7 種倉庫櫃（`item-1838`～`item-1841`、`item-1850`～`item-1852`）；`monster-399`（死神南瓜怪）、`monster-409`（殘暴史萊姆王）原本掉 `item-1838`（topr 370）的改掉 `bag-expansion-ticket`（topr 不變）；刪除產出倉庫櫃的 `recipe-168`～`recipe-170`（168 也拿 `item-1838` 當材料）。admin 的道具種類標籤拿掉倉庫擴充。

## Implementation Contract

**行為**

- 新角色 12 類都是 15 格。每用一張擴充券擴某一類，那一類的 `capacity` 加 5，其他類不變；同一類可以一直擴。
- 已經用舊背包擴過 n 格（n > 0）的角色，升級後道具與魔石都是 15＋n，其他類 15。
- 用 `POST /api/inventory/use` 使用擴充券回 400 `NOT_USABLE`，數量不變。
- 玩家原本持有的舊背包，升級後在背包裡變成同數量的背包擴充券。
- 商店道具 Lv4 賣背包擴充券 10,000；Lv1 不再有 2、3、4 格背包。完成 `mission-138`、`mission-208` 得到背包擴充券 ×1。
- `GET /api/depot`、`POST /api/depot/store`、`POST /api/depot/take`、`POST /api/bank/deposit`、`POST /api/bank/withdraw` 都回 404；`GET /api/characters/me` 沒有 `bank` 欄位。
- 舊外殼背包分頁只剩「背包、裝備、商店、鍛造」四個子頁；擴充券的展開列沒有「使用」鈕。

**介面**

- `POST /api/inventory/expand`：request `{ inventoryId: long, category: ItemCategory }`，200 回 `InventoryResponse`；400 原因見「擴充 API 指定擴充券那一疊與分類」的表。
- `Character.BagExpansions : BagExpansions`；`InventoryRules.Capacity(ItemCategory, BagExpansions)`；`BagExpansion.Expand(...)` 回傳拒絕原因或新的 `BagExpansions`。
- 資料：`characters.bag_expansions` JSON（`{"Consumable":5}`）；`characters.bag_bonus`、`bank`、`depot_bonus` 與 `character_depot` 不存在。

**失敗模式**：擴充被拒絕時背包、擴充值、版本都不變；版本衝突照既有規則回 409 `CONCURRENT_UPDATE`。

**驗收**

- Domain：`BagExpansionsTests`、`InventoryRulesTests`（每類容量）、`BagExpansionTests`（擴充與拒絕）、`ConsumableUseTests`（擴充券 `NOT_USABLE`）。
- Api（Testcontainers）：`InventoryEndpointsTests` 的擴充成功、各拒絕原因；`EconomyEndpointsTests` 確認倉庫、銀行路由 404、商店 Lv4 有擴充券。
- Infrastructure（Testcontainers）：`CharacterRepositoryTests` 擴充值讀寫；`DatabaseSchemaTests` 舊 `bag_bonus` 轉換、舊背包換券、倉庫表不存在。
- 內容：`JsonGameContentTests` 確認正式內容沒有倉庫櫃與舊背包、兩個任務獎勵是擴充券、兩隻怪物掉擴充券。
- 前端：`pnpm check` 通過；`BagScreen.test.tsx` 子頁只有四個、擴充券沒有「使用」。
- `./scripts/check.sh` exit code 0。

**範圍**：只動規則、資料、內容、API 與舊外殼必要的刪減；新背包畫面、城鎮紙籤數字、開箱彈窗不在範圍內。

**硬規則**

- 規則 1、2：擴充規則寫在 Domain（`BagExpansions`、`BagExpansion`），Api 只轉換。
- 規則 3：四個新 migration 依序 V22～V25；`DROP TABLE character_depot` 經使用者同意只用這一次；不改已 commit 的 migration。
- 規則 4、5：scaffold 後 `Persistence/Models` 與 `EndlessBattleDbContext` 只由 `scripts/scaffold-db.sh` 重產，`bag_expansions` 的 JSON 轉換寫在 `CharacterRepository`；Application 與 Domain 看不到 scaffold model。
- 規則 6：道具、任務、怪物、配方改在 `backend/content/*.json`；測試用 `EndlessBattle.Tests/TestContent/items.json` 的測試擴充道具改成新規則，刪掉測試倉庫擴充。
- 前端與 admin 的 `schema.ts` 只用 `pnpm generate:api` 重產。

## Risks / Trade-offs

- 拿掉銀行、倉庫會讓玩家的存款與倉庫道具消失：使用者已決定直接作廢；NAS 測試站的資料也會一起消失。
- 擴充券沒有上限：玩家可以一直買，背包會變得很大。這是使用者要的（想讓背包能放更多東西），之後若要上限再加規則。
- 新背包頁完成前擴充券用不到：使用者同意；第二段變更會接上 API。
- 舊背包 `amount` 是 2～6，換成每張 +5 後，玩家拿到的擴充可能比原本多或少；已經用掉的舊背包則照原格數記到道具與魔石，不會少。

## 實作時的調整（2026-12-02）

- 擴充券沒有說明文字：內容格式的道具沒有說明欄位（載入器不接受未知欄位），用法改由第二段新背包畫面的「＋」格暗示。
- 測試位置：migration 轉換測試（舊 `bag_bonus`、舊背包換券）放在既有的 `MigrationTests`（它有逐版套用的工具），倉庫表不存在放在 `DatabaseSchemaTests`；正式內容的檢查放在 `ItemTableTests`、`MissionTableTests`；商店 Lv4 賣擴充券用內容測試確認，不另寫端點測試。
- 原因代碼：除了 `DEPOT_FULL`、`STACK_LIMIT`、`INVALID_AMOUNT`、`NOT_ENOUGH_BANK`，`NO_EFFECT` 也跟著移除（只有舊背包的「設成 amount」會用到）；前端拿掉這些代碼與 `LEVEL_TOO_LOW` 在背包頁的文字。
- 擴充時指定的擴充券若正裝備在補給欄，`FindInBag` 照既有規則回 `ALREADY_EQUIPPED`。
