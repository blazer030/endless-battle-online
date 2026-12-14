## Why

寵物現在靠「補給欄放捕捉器、打贏後擲 12%」取得，任何打得贏的怪都抓得到，包含任務怪。使用者（2026-12-12、2026-12-14）決定不再有捕捉：寵物只從地區蛋來，在哪個地點打就只掉那個地點的蛋、只孵得出那個地點的怪，越稀有越難孵到，而且要能標記「遇得到但孵不出來」的怪，替之後技能多、掉落好的類 NPC 角色留位置。

這是寵物改版三個變更的第一個，只換「來源」；寵物的能力模型、戰鬥、培育分別在 `pet-battle-revamp`、`pet-raising`。

## What Changes

- 怪物內容新增 `rarity`（Common／Uncommon／Rare／Legendary）與 `hatchable`。沒填 `rarity` 時 `encounterRate` 為 0 的是 Common、其他是 Uncommon；沒填 `hatchable` 時是可孵，但有 `missionId` 的怪（任務怪與 NPC）一律孵不出來，填 `hatchable: true` 會拒絕載入。這次不手動標任何 Rare、Legendary 或 `hatchable: false`。
- 新增 21 種地區蛋（`region-egg-1`～`region-egg-21`，每個地點一種），沿用 `consumable: "PetEgg"`，多一個 `eggPlaceId` 指出是哪個地點的蛋。商店不賣。
- 每個地點的 `drops` 放自己的蛋，打贏一場約 1%（`dropRarity` 112）。
- 用蛋孵化改成只從該地點遭遇列裡可孵的怪選：先照稀有度比重 70／22／7／1 在該地點實際有的稀有度之間擲，再在那個稀有度裡平均選一種。寵物已滿（3 隻）照舊拒絕、不消耗蛋。
- **BREAKING** 移除捕捉整套：戰鬥後的捕捉擲骰、補給欄的捕捉道具、戰鬥事件 `capture`、冒險摘要的 `petsCaptured`、離線報告的 `captured`、畫面上的「捕捉成功」緞帶、戰報與離線摘要的捕捉內容。取代裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）第 9 條「捕捉道具放在補給欄」與〔判斷〕「捕捉道具因損壞歸零時不再擲捕捉」。
- **BREAKING** 移除內容：三種捕捉器（`item-258`、`item-1837`、`item-2236`）、勳章所兌換 `honour-135`、舊的 `pet-egg` 與 `honour-pet-egg`、任務 `mission-341` 新人入門2。任務 `mission-223` 改名為「[每日]寵物徵集任務」。
- 存檔：背包與補給欄裡已有的被移除道具由 migration 刪掉（不補償），已接的 `mission-341` 紀錄留著不處理。現有寵物不動。
- 後台怪物表單可編 `rarity`、`hatchable`，道具表單可編 `eggPlaceId`；草稿與內容試算表照樣來回。
- 交指定種類寵物的任務維持不變，只有一個例外：`mission-268` 捕捉行動要交的 `monster-435` 是任務怪、沒有捕捉就拿不到，使用者 2026-12-14 決定「可以先把任務拿掉」——`mission-268` 捕捉行動、它的任務怪 `monster-435` 龍人逃犯與 `encounters.json` 裡 `monster-435` 的 4 列一起刪除，`mission-269` 的前置改成 `mission-267`。

## Capabilities

### New Capabilities

- `region-eggs`: 怪物的稀有度與可否孵化、地區蛋道具、地點掉蛋、用蛋孵化的選怪規則。

### Modified Capabilities

- `adventure-screen`: 戰鬥演出、離線摘要彈窗、未播放戰鬥的摘要行拿掉捕捉。
- `adventure-catch-up`: 離線報告不再有 `captured`。
- `game-api-contract`: 戰鬥事件不再有 capture 事件。
- `monster-encounters`: NPC 遭遇的描述拿掉捕捉。
- `bag-actions`: 只有補給品能放進補給欄。
- `bag-screen`: 道具說明與動作表拿掉捕捉道具，寵物蛋的效果列改成地點。
- `honour-screen`: 兌換單的效果文字拿掉捕捉道具與寵物蛋。
- `shop`: 商品清單範例不再用捕捉道具。
- `wog-content-import`: 捕捉相關的原版內容不留在正式內容；地區蛋列為保留的自訂內容。
- `content-draft`: 怪物紀錄帶 `rarity`、`hatchable`，道具紀錄帶 `eggPlaceId`。
- `admin-console`: 怪物表單編稀有度與可否孵化，道具表單編蛋的地點。

## Impact

- Domain：`Pets/PetCapture`（只留 `NewPet` 與 `CapturedPet`）、`Items/ConsumableKind`、`Items/ConsumableUse`、`Items/ItemDefinition`、怪物定義、`Adventure/AdventureSimulator`、`AdventureRun`、`AdventureCompanions`、`Battle/BattleEvents`；新增孵化選怪規則。
- Application：`Adventure/AdventureService`、`OfflineReport`、`Inventory/InventoryService`、道具使用的用例。
- Infrastructure：`Content/JsonGameContent`、`ItemCodec`、`MonsterCodec`（載入、驗證、草稿）。
- Api：`Endpoints/Contracts`、`BattleEventResponses`、admin 的怪物與道具紀錄；`backend/openapi` 兩份文件重新產生。
- Tests：`Domain/Pets/PetCaptureTests`、`ConsumableUseTests`、`AdventureSimulatorTests`、`AdventureServiceTests`、`InventoryServiceTests`、`JsonGameContentTests`、`WogImportTests`、`EconomyEndpointsTests`、`TestContent/`。
- content：`monsters.json`（不改資料，只多可選欄位）、`items.json`、`world.json`、`honour-shop.json`、`missions.json`；`docs/research/wog45/gaps.md`。
- db：`backend/db/dml` 新增一支 migration（只用 `DELETE`）。
- frontend：`src/game/battleEvents.ts`、`battleLog.ts`、`battlePlayback.ts`、`inventory.ts`、`bagText.ts`、`honour.ts`、離線摘要、`src/api/adventureData.ts`、`src/ui/adventure/`、`schema.ts` 重新產生。
- admin：`src/content/monsters/`、`src/content/items/`、`schema.ts` 重新產生。
- tools：`tools/content-sheet`（新欄位能匯出與寫回）。
