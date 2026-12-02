## Why

背包頁要換成新設計（第六個內頁），新設計的擴充是「12 類各自擴、擴充券一張 +5、可無限疊、在格子最後的＋格擴」，跟現在的「一個 bagBonus、設成 N 格、只算道具與魔石」不同，畫面動工前要先把規則換掉。倉庫與銀行當初是為了 PvP 防止掉物品與錢而保留，現在暫時不做 PvP，新設計也沒有這兩個功能，這次一起拿掉（使用者 2026-12-02 決定）。

## What Changes

- 背包容量改成每個分類各自記擴充格數：容量＝15＋該類擴充；12 類（含勳章、鑰匙）都能擴。**BREAKING**：`characters.bag_bonus` 改成每類一個值，已擴過的角色把原格數同時記到道具與魔石兩類。
- 新增道具「背包擴充券」（`bag-expansion-ticket`，道具分類、一張 +5 格、可疊、商店道具 Lv4、售價 10,000）。
- 新增 `POST /api/inventory/expand`（指定擴充券那一疊與分類）：扣一張券、該類 +5（依道具的 amount），回傳背包。擴充券不能從 `POST /api/inventory/use` 使用（`NOT_USABLE`）。
- 舊的 5 種背包（`item-455`、`item-456`、`item-533`、`item-542`、`item-1332`）從內容刪除：玩家持有的每個換成一張擴充券；任務 `mission-138`、`mission-208` 的獎勵改成擴充券；商店不再賣舊的 3 種。
- **BREAKING** 拿掉倉庫：刪除 `GET /api/depot`、`POST /api/depot/store`、`POST /api/depot/take`，倉庫規則、服務、資料表 `character_depot`（使用者同意這次用一次 `DROP TABLE`）與 `characters.depot_bonus`；倉庫裡的道具直接作廢。
- **BREAKING** 拿掉銀行：刪除 `POST /api/bank/deposit`、`POST /api/bank/withdraw`、銀行規則與服務、`characters.bank`；角色回應不再有 `bank`；既有存款直接作廢。
- 倉庫櫃 7 種（`item-1838`～`item-1841`、`item-1850`～`item-1852`）連同玩家持有紀錄刪除；`monster-399`、`monster-409` 原本掉 5 格倉庫櫃的改掉背包擴充券；合成倉庫櫃的 `recipe-168`～`recipe-170` 刪除。
- 只用於倉庫與銀行的原因代碼 `DEPOT_FULL`、`STACK_LIMIT`、`INVALID_AMOUNT`、`NOT_ENOUGH_BANK` 移除，只有舊背包用的 `NO_EFFECT` 也一起移除；`LEVEL_TOO_LOW` 仍給轉職與任務用。
- 舊外殼背包分頁拿掉「倉庫」「銀行」子頁；「使用」不再出現在擴充券上（新背包頁之前擴充券暫時無法在畫面上使用，使用者同意不加暫時按鈕）。
- 推翻裁定彙整（一）第 5 條「綁定物可以存取倉庫」：倉庫不存在了，這條作廢。

## Capabilities

### New Capabilities

- `bag-capacity`: 背包每類容量、背包擴充券與擴充 API，以及不提供倉庫與銀行

### Modified Capabilities

- `honour`: 勳章數量只從背包計算，拿掉「不算倉庫」的說法

## Impact

- Domain：`Items/InventoryRules`、`Items/ConsumableUse`、`Items/ConsumableKind`、`Characters/Character`、`Characters/CharacterFactory`、新增背包擴充規則；刪除 `Economy/DepotRules`、`Economy/Bank`；`ErrorCodes` 移除四個代碼；所有呼叫 `InventoryRules` 傳擴充值的地方（`Economy/Shop`、`Missions/MissionRewards`、`Honour/HonourShop`）
- Application：`Inventory/InventoryService`（擴充用例、容量）、`Economy/ShopService`、`Forge/ForgeService`、`Adventure/AdventureService`；刪除 `Economy/DepotService`、`Economy/BankService`、`Inventory/IDepotRepository`；`DependencyInjection`
- Infrastructure：`Persistence/CharacterRepository`（擴充值讀寫）、刪除 `Persistence/DepotRepository`、scaffold 重產的 `Persistence/Models`、`Content/JsonGameContent`（擴充道具檢查）、`DependencyInjection`
- Api：`Endpoints/InventoryEndpoints`（新增 expand）、`Endpoints/CharacterEndpoints`、`Endpoints/Contracts`、刪除 `Endpoints/DepotEndpoints`、`Endpoints/BankEndpoints`、`Program`；`backend/openapi` 重產
- db：新增 ddl migration（每類擴充欄、舊背包換券、刪倉庫櫃持有紀錄、拿掉 bank／depot_bonus／bag_bonus、DROP TABLE character_depot）
- content：`items.json`、`missions.json`、`monsters.json`、`recipes.json`
- Tests：上述各層測試、`Support/InMemoryDepotRepository` 刪除、`TestContent`
- frontend：`api/schema.ts` 重產、`api/client.ts`、`api/characterData.ts`、`api/inventoryData.ts`、`game/inventory.ts`、`game/character.ts`、`ui/BagScreen.tsx`、`test/fixtures.ts`
- admin：`api/schema.ts` 重產、`content/items/itemLabels.ts`、`content/items/ItemVo.ts`（拿掉倉庫擴充種類）
- 文件：`docs/superpowers/specs/2026-10-21-wog-remake-design.md` 背包、倉庫、銀行三處註明已改
