## Problem

商店頁從店裡按「商店街」回到店列表時，列表總是回到最上面。玩家往下捲去進 Lv 5～7 的店，出來後得再捲一次才回得到剛才的位置。

## Root Cause

進店時店列表整個卸載，回列表時重新建立，可捲區域的位置歸零；規格 `shop-screen`「Inside a shop」只寫「商店街」回到店列表，沒寫回到哪個位置。

## Proposed Solution

- 進店時記下店列表捲到的位置；回到店列表時捲回這個位置，並依新位置重算上下的捲動暗示（淡出與箭頭）。
- 捲動暗示的 hook `useScrollHints` 提供 `scrollTo(top)`：由 hook 自己改可捲區域的位置並重算暗示，畫面元件不直接改 hook 回傳的 ref。
- 規格 `shop-screen` 的「Inside a shop」補上這條行為與情境。

## Non-Goals

- 離開商店頁（回市集）再打開時不保留位置，仍從最上面開始。
- 店裡菜單（商品清單）的捲動位置不在這次範圍。

## Success Criteria

- 在店列表捲到某個位置後進任一家店，按「商店街」回來，列表停在原本的位置；測試 `ShopList_KeepsItsScrollPositionAfterLeavingAShop`（進店前 490，回來仍是 490）。
- 回來時上下捲動暗示符合當下位置（實機：捲到 200 時上下都有暗示）。
- `./scripts/check.sh` 通過。

## Impact

- Affected specs: `shop-screen`（修改「Inside a shop」）
- Affected code:
  - Modified: frontend/src/ui/shop/ShopScreen.tsx、frontend/src/ui/bag/useScrollHints.ts、frontend/src/ui/shop/ShopMenu.test.tsx
- 只動 frontend；實作已在 commit 880aada 完成，這個變更補上規格。
