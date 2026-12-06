## Why

在背包開寶箱，結果只用一行提示條「使用了 魔石寶箱：獲得 A、B」帶過，2.4 秒就消失，看不到開到的道具長什麼樣、有幾個；有好幾個寶箱時每開一個都要重新點道具、按「使用」。使用者 2026-12-06 決定寶箱類改成結果彈窗（設計稿：新比例成品 v96 BagFit）。

## What Changes

- `POST /api/inventory/use` 回應的 `obtained` 從名稱字串清單改成物件清單，每項帶 `itemId`、`name`、`category`、`quantity`（同一種合併成一項）。**BREAKING**：前端跟著改，舊畫面顯示名稱的地方改讀 `name`。
- 背包頁使用寶箱類道具（魔石寶箱、大魔石寶箱、精鍊寶盒）成功時，不再出提示條，改跳證書紙的「開箱結果」彈窗：寶箱圖與名稱、開到的道具清單（圖、名稱、數量）。
- 背包裡還有同種寶箱時，彈窗顯示「剩 N 個」與「確定」「再開一個」；按「再開一個」直接再開，彈窗換成新結果、不累加；失敗時關掉結果彈窗、跳共用失敗彈窗。最後一個時只有「確定」。
- 其他消耗品（膠囊、心得書、蛋、密藥、藥水）照舊用提示條。

## Non-Goals (optional)

- 不改寶箱的抽取規則、背包已滿的檢查（開之前就拒絕，不會有丟棄的道具）。
- 不補寶箱與魔石、精鍊石的內容圖；沒有圖時照現有規則顯示分類佔位圖。
- 不做一次開多個、開箱動畫。
- 舊畫面（非新設計的背包）不加彈窗，只跟著新的 `obtained` 形狀顯示名稱。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `item-use`: 使用道具的回應要說明寶箱給了哪些道具（編號、名稱、分類、數量）。
- `bag-screen`: 寶箱類使用成功改用「開箱結果」彈窗與「再開一個」；提示條的寶箱那一列拿掉。

## Impact

- Affected specs: item-use、bag-screen
- Affected code:
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/api/schema.ts
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/inventory.ts
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/ui/bag/ChestResultPopup.tsx（新增）
