## Why

使用者 2026-12-28 看掉落分配時指出：怪物之間掉的東西沒什麼差、升高星後也沒差多少，魔石與精鍊石的等級跟進度對不上。2027-01-01 又決定每隻怪都要有自己獨特的掉落物、移掉沒有相關的掉落物，並讓高星和低星有差別。

現況：190 隻一般怪完全沒有自己的掉落，東西都掛在地點上；地點掉的舊材料有 42 種沒有任何配方用到；掉落沒有依星數區分，精鍊石全遊戲只掉 LV1。

這個變更把 12-28 寫好後暫存的 `stone-drops-by-monster` 與 2027-01-01 的專屬素材合成一份（使用者 2027-01-01：「跟今天的合併一起處理好了」）。

## What Changes

- **怪物照星數各有一份設定**：怪物多一個 `stars` 清單，一星一份，這次裡面只有掉落；之後技能、等級放進同一份。結算、傭兵、遊戲內的道具來源、資訊頁、後台、內容試算表都認得。
- **每隻怪一種專屬素材**：211 隻各一種（新增 190、沿用名稱相符的舊材料 17、禁區四隻稀有怪沿用鑰匙素材），掉率隨星數提高；鑰匙素材的機率不變。
- **星髓**：每個地點一種（共 21 種），3 星以上打該地點的任何怪都可能掉。
- **魔石與精鍊石改由怪物掉**：一隻怪只掉其中一類的一種；每升一星走一步，先提高機率、再提高等級。魔石 LV4 以上、精鍊石 LV7 以上與混合精鍊石只能合成。
- **地點只掉地區蛋**：舊材料、藥水、能力之水、經驗膠囊、背包擴充券、魔石與精鍊石都從地點拿掉。稀有怪也拿掉舊材料與全部消耗品。
- **材料背包一開始 40 格**（原本 15），其他分類不變。
- **資訊頁照星數分開列**：怪物明細列所選星數的掉落；道具明細同一隻怪一星一列、標出星數與機率。
- 道具、配方、玩家背包裡已有的東西都不刪。已知結果：現在做得到的配方 56 個變 41 個（使用者同意），14 種消耗品沒有來源。

## Non-Goals

- 新素材的用途（裝備配方、交付素材的任務）。
- 怪物的技能與等級照星數設定；之後另開變更，放進同一份 `stars`。
- 道具圖的匯入：圖另外產，使用者看過再分批匯入，匯入前顯示道具佔位圖。
- 改合成規則、配方、商店、勳章所；拿掉掉落的怪物等級範圍條件（保留不動）。

## Capabilities

### New Capabilities

- `monster-star-settings`: 怪物每個星數的設定（這次是掉落）怎麼寫、怎麼生效、後台與試算表怎麼編
- `monster-materials`: 每隻怪物的專屬素材、每個地點的星髓、隨星數提高的掉率，以及地點與怪物還掉哪些東西
- `stone-drops`: 魔石與精鍊石由誰掉、掉幾級、哪些只能合成

### Modified Capabilities

- `bag-capacity`: 材料分類的基本格數改成 40
- `restricted-zone-keys`: 鑰匙素材就是那四隻稀有怪的專屬素材，寫在每一星的設定裡
- `public-game-data`: 怪物的掉落放到各星底下；道具的怪物掉落每個機率一筆並帶星數
- `info-page`: 怪物明細讀所選星數的掉落；道具明細標出星數
- `forge`：道具來源看怪物在那一星的掉落與等級範圍，小地區也照這個判斷。

## Impact

- Affected specs: `monster-star-settings`、`monster-materials`、`stone-drops`（新增）；`bag-capacity`、`restricted-zone-keys`、`public-game-data`、`info-page`、`forge`（修改）
- Affected code:
  - content：`backend/content/items.json`、`backend/content/monsters.json`、`backend/content/world.json`
  - Domain：`backend/EndlessBattle.Domain/Content/MonsterDefinition.cs`、`backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs`、`backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs`、`backend/EndlessBattle.Domain/World/ItemSources.cs`、`backend/EndlessBattle.Domain/Items/InventoryRules.cs`
  - Application：`backend/EndlessBattle.Application/World/InfoItemService.cs`、`backend/EndlessBattle.Application/World/InfoMonsterService.cs`、`backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs`
  - Infrastructure：`backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs`、`backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs`
  - Api：`backend/EndlessBattle.Api/Endpoints/Contracts.cs`、`backend/openapi`
  - Tests：`backend/EndlessBattle.Tests`
  - frontend：`frontend/src/api`、`frontend/src/game`、`frontend/src/ui/info`
  - admin：`admin/src/content/monsters`、`admin/src/content/shared/DropList.tsx`
  - tools：`tools/content-sheet/src`
- 沒有推翻裁定彙整的條目；不需要 migration。
