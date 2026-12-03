## 1. 回店列表保留捲動位置

- [x] 1.1 規格 shop-screen「Inside a shop」：從店裡按「商店街」回店列表時，列表停在進店前的捲動位置、捲動暗示照新位置重算：畫面層級失敗測試 `ShopList_KeepsItsScrollPositionAfterLeavingAShop`（`frontend/src/ui/shop/ShopMenu.test.tsx`，進店前 490、回來仍是 490）先失敗，再在 `ShopScreen` 進店時記下位置、回列表時呼叫 `useScrollHints` 的 `scrollTo` 捲回（已在 commit 880aada 完成，apply 時確認測試仍綠即可打勾）
- [x] 1.2 `useScrollHints` 的 `scrollTo(top)` 把可捲區域捲到 `top` 並立即重算上下暗示：最小重現測試 `ScrollHints_ScrollToMovesAndUpdatesHints`（新檔 `frontend/src/ui/bag/useScrollHints.test.tsx`，可捲區域 clientHeight 550、scrollHeight 1040，`scrollTo(200)` 後 scrollTop 為 200、`hints` 上下都是 true） [after: 1.1]
- [x] 1.3 `./scripts/check.sh` exit code 0 [after: 1.2]
