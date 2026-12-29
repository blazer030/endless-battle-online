## Why

冒險頁的新設計（AdventureTalk，使用者 2026-12-28 定案）把自動用藥畫成 HP 藥水、SP 藥水各選一瓶、各看各的門檻。現行只有一格補給欄，而且 HP、SP 都低於門檻才喝，所以帶 HP 藥水的人要把 SP 門檻設成 100 才喝得到，也沒辦法同時帶兩種。使用者 2026-12-29 決定把藥水分開，並把補給欄拿掉，統一在冒險設定裡選。

這個變更只做規則、資料與背包頁；選藥水的新畫面在下一個變更（冒險頁新畫面）。

## What Changes

- **HP 藥水與 SP 藥水分開設定**：冒險設定多兩個欄位——HP 藥水與 SP 藥水各選一種。能回 HP 的可以選成 HP 藥水，能回 SP 的可以選成 SP 藥水，兩種都回的兩邊都能選。
- **各看各的門檻、先 HP 後 SP**：每回合先看 HP 低不低於門檻，低就喝 HP 藥水；再用喝完之後的數值看 SP，低就喝 SP 藥水。所以兩種都回的藥水，喝了 HP 那一瓶之後 SP 還是不夠才會再喝一瓶。
- **每場上限分開算**：HP 藥水、SP 藥水各 9 瓶。
- **直接用背包裡的藥水**：不用先放進補給欄，也沒有一次 99 瓶的限制；背包裡沒有了就不喝，選擇保留，補貨後繼續喝。
- **門檻 0 就是不用**：用藥門檻的範圍改成 0～100，不再有「略過（−1）」。**BREAKING**
- **補給欄拿掉**：裝備沒有補給這一欄，背包頁的裝備頁剩六列，藥水的道具卡不再有「放進補給欄」。**BREAKING**
- **新 API**：`GET /api/adventure/potions` 列出背包裡可以選的藥水與數量，給下一個變更的設定畫面用。
- **舊資料搬移**：原本在補給欄的藥水全數退回背包，並自動設成對應的那一種藥水。

## Non-Goals (optional)

- 選藥水的畫面：下一個變更（冒險頁新畫面）做。這個變更做完到下一個變更做完之間，只能用搬移過來的藥水設定，畫面上不能改選。
- 住宿門檻的「略過（−1）」不動（旅館頁共用同一個設定）。
- 不改藥水的內容、售價與掉落，不新增兩種都回的藥水。
- 不改喝藥的演出（喝藥姿勢、+N HP／+N SP 的字）與戰報句子。
- 平衡報告照舊不喝藥。

## Capabilities

### New Capabilities

- `auto-potions`：角色在戰鬥中自己喝藥的規則——選哪兩種、什麼時候喝、從哪裡扣、舊資料怎麼搬。

### Modified Capabilities

- `bag-actions`：裝備沒有補給欄；藥水不能裝備；拿掉「放進補給欄」。
- `bag-screen`：裝備頁六列、沒有補給的挑選清單與動作。
- `battle-turn-flow`：回合裡喝藥那一步改成照新規則、先 HP 後 SP。
- `battle-simulation`：模擬戰鬥用選好的藥水與背包數量，不扣背包。
- `adventure-screen`：現行設定面板的用藥門檻最低到 0。

## Impact

- Affected specs: auto-potions（新）、bag-actions、bag-screen、battle-turn-flow、battle-simulation、adventure-screen
- Affected code:
  - backend/EndlessBattle.Domain（Battle/PotionRules.cs、Battle/WogBattle.cs、Characters/AdventureSettings.cs、Equipment/EquipmentSlot.cs、Equipment/Loadout.cs、Adventure 的結算）
  - backend/EndlessBattle.Application（Adventure/SupplySlot.cs、Adventure/AdventureService.cs、Adventure/BattleSimulationService.cs、Inventory/InventoryService.cs、角色設定）
  - backend/EndlessBattle.Infrastructure（角色與裝備的 Repository、重新 scaffold 的 model）
  - backend/EndlessBattle.Api（Endpoints/CharacterEndpoints.cs、Endpoints/InventoryEndpoints.cs、新的 potions endpoint、Endpoints/Contracts.cs）、backend/openapi、frontend/src/api/schema.ts（產生）
  - backend/db/ddl（新 migration：角色多兩個藥水欄位、搬移補給欄）
  - frontend/src/game 與 frontend/src/ui 的背包頁（裝備頁、道具卡、結果台詞）與冒險設定面板
