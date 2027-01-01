## Why

一般怪（190 隻）完全沒有自己的掉落，東西都掛在地點上，打同一個地點的哪一隻都一樣；地點掉的舊材料又大多跟當地的怪物無關（101 種裡有 42 種沒有任何配方用到）。使用者要每隻怪都有自己獨特的掉落物、移掉沒有相關的掉落物，並讓高星和低星有差別。

## What Changes

- 211 隻怪各有一種專屬素材：新增 190 種、沿用名稱相符的舊材料 17 種、禁區四隻稀有怪沿用現有的鑰匙素材。對照表在這個變更的 `materials.json`。
- 專屬素材的掉率隨星數提高；鑰匙素材的機率不變。
- 每個地點多一種「星髓」（共 21 種），3 星以上打該地點的任何怪都可能掉，掉率也隨星數提高。
- 地點的掉落只留地區蛋、魔石、精鍊石與星髓；舊材料、藥水、能力之水、經驗膠囊與背包擴充券都拿掉。稀有怪也拿掉舊材料與全部消耗品（能力之水、經驗膠囊），只留專屬素材、魔石與精鍊石。
- 材料分類一開始的格數從 15 格改成 40 格，其他分類不變；之後要更多由玩家用背包擴充券加。
- 公開資訊頁的道具明細把每一星的掉率分開列出（例如「1 星 4%」「2 星 5%」），不再只寫最高星的那個數字。
- 道具、配方、玩家背包裡已有的東西都不刪。已知結果：現在做得到的配方有 15 個暫時做不出來（使用者 2027-01-01 同意），等裝備配方重做時改用新素材。

## Capabilities

### New Capabilities

- `monster-materials`: 每隻怪物的專屬素材、每個地點的星髓、隨星數提高的掉率，以及地點與怪物還掉哪些東西

### Modified Capabilities

- `bag-capacity`: 材料分類的基本格數改成 40
- `restricted-zone-keys`: 鑰匙素材就是那四隻稀有怪的專屬素材，不再寫「其他掉落不變」
- `public-game-data`: 道具的掉落來源改成逐星的機率
- `info-page`: 道具明細的掉落機率照星數寫

## Impact

- Affected specs: `monster-materials`（新增）、`bag-capacity`、`restricted-zone-keys`、`public-game-data`、`info-page`
- Affected code:
  - content：`backend/content/items.json`、`backend/content/monsters.json`、`backend/content/world.json`
  - Domain：`backend/EndlessBattle.Domain/Items/InventoryRules.cs`
  - Application：`backend/EndlessBattle.Application/World/InfoItemService.cs`、`backend/EndlessBattle.Application/World/InfoMonsterService.cs`
  - Api：`backend/EndlessBattle.Api/Endpoints/Contracts.cs`、`backend/openapi/EndlessBattle.Api.json`
  - Tests：`backend/EndlessBattle.Tests`
  - frontend：`frontend/src/api/infoItemData.ts`、`frontend/src/api/schema.ts`、`frontend/src/game/infoItems.ts`、`frontend/src/game/infoItemPage.ts`
- 沒有推翻裁定彙整的條目；不需要 migration。
