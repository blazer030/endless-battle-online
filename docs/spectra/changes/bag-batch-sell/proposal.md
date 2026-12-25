## Why

背包賣一件道具要點三下（點道具、賣出、確定賣出），沒有多選；清十件裝備要點三十下（2026-12-26 盤點實測）。使用者（2026-12-26）：「操作繁鎖，要賣東西只能一個一個賣」。

## What Changes

- 背包多一個「批次賣出」模式：木台左上的按鈕進入，點格子打勾（一疊點一下＝整疊），底列一直顯示已選件數與金額，按「賣出」開確認視窗，一次賣掉。
- 批次模式下同一顆按鈕變成「全選／全不選」：只選目前分類，略過精鍊、鑲嵌、打過孔的裝備。
- 確認視窗每種道具一列，可堆疊的可以在這裡減少數量；精鍊、鑲嵌、打過孔的裝備排最前並標「精鍊與鑲嵌不會補償」。
- 新增 API `POST /api/shop/sell-batch`：一次送多筆 {背包道具, 數量}，全部成功或全部不賣；金額是每筆各自 `floor(price × 0.5 × 數量)` 的總和。
- 單件賣出（詳情卡的「賣出」與 `POST /api/shop/sell`）不變。

## Non-Goals (optional)

（見 design.md）

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `bag-actions`: 新增「一次賣出多筆」的規則與 API。
- `bag-screen`: 新增批次賣出模式（進入、選取、全選、底列）與批次確認視窗。

## Impact

- Affected specs: `bag-actions`、`bag-screen`（都是新增條文）
- Affected code:
  - Modified:
    - backend/EndlessBattle.Domain/Economy/Shop.cs
    - backend/EndlessBattle.Application/Economy/ShopService.cs
    - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
    - backend/EndlessBattle.Api/Endpoints/Contracts.cs
    - backend/openapi/EndlessBattle.Api.json（產生）
    - frontend/src/api/schema.ts（產生）
    - frontend/src/api/client.ts
    - frontend/src/game/inventory.ts
    - frontend/src/ui/bag/BagScreen.tsx
    - frontend/src/ui/bag/BagScreen.css
  - New:
    - frontend/src/game/batchSale.ts
    - frontend/src/ui/bag/BatchSaleBar.tsx
    - frontend/src/ui/bag/BatchSaleDialog.tsx
    - backend/EndlessBattle.Tests 與 frontend 對應的測試檔
  - Removed: (none)
