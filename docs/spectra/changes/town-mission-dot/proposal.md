## Why

換新城鎮時把任務板名牌上的紅點先拿掉了，玩家要自己走進任務板才知道有沒有委託可以交付或有新的每日委託。使用者 2026-12-06 決定把紅點加回來（背包數量、同伴人數不補）。

## What Changes

- 城鎮「公會前」那一段的「任務板」名牌，在有事要處理時右上角顯示紅點（設計：新比例成品 v95 TownFit，startView `guildDot`）。
- 紅點亮的條件（使用者 2026-12-06 決定「有新每日也亮」）：手上有委託已可交付；或公告欄上有每日委託可以接，而且手上的委託還沒滿（「還沒滿」是 Claude 加的條件，已告知使用者：滿了接不了，紅點會整天亮著）。
- 只有任務板名牌上有紅點，通往公會前的箭頭鈕不帶（使用者 2026-12-06 決定）。
- 城鎮顯示出來時讀一次任務板資料（`GET /api/missions`），不輪詢、不結算冒險；讀取中與讀取失敗都不顯示紅點、不顯示錯誤。
- 不改後端。

## Non-Goals (optional)

- 背包數量、同伴人數的紙籤數字不補。
- 城鎮不因為紅點而結算冒險；紅點反映上次結算時的任務進度。
- 不做通知、不做其他設施的紅點。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `town-screen`: 新增任務板名牌紅點的顯示條件與讀取方式。

## Impact

- Affected specs: `town-screen`
- Affected code:
  - Modified: `frontend/src/game/`（任務板資料判斷紅點的純函式）、`frontend/src/ui/town/`（名牌紅點、進城鎮時讀任務板）、`frontend/src/ui/theme.css`（紅點用色若現有變數不夠）
  - New: 無
  - Removed: 無
