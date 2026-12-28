## Why

使用者 2026-12-28：「現在移動中是不是也不會有像住宿中的那個倒數／我是想加回來」。兩場戰鬥之間主角行進時，原本有一塊「下一場 N」的倒數牌，2026-12-24 的 battle-march-and-interval 照使用者 12/13 的決定（「行進中不用顯示倒數牌」）拿掉了，只剩住宿牌有倒數。現在使用者要加回來。

## What Changes

- 兩場之間主角行進時，舞台上顯示「下一場」倒數牌：從這次等待的秒數開始、每秒減一、最低停在 1，下一場遭遇、NPC 或住宿播出時收起。
- 牌子的位置與樣子跟住宿牌一樣，標題「下一場」、沒有第二行字。
- 移動到別的地點後、回到冒險頁（或回到前景）時還有剩餘秒數，也顯示這塊牌，從剩餘秒數接著數。
- 住宿牌出現時不顯示這塊牌；還不知道要等多久時（剛進來、什麼都還沒播）不顯示。
- 主角照常行進、背景照常捲動；等待結束就要求下一場的規則不變。

## Non-Goals

- 不改等待的秒數、戰鬥節奏與後端回報的內容。
- 不改住宿牌。
- 不重新設計牌子的外觀（沿用住宿牌的樣子）。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `battle-pacing`: 場間、移動後、回到冒險頁時顯示「下一場」倒數牌。
- `adventure-screen`: 「Battle presentation」的場間那一列與「Marching between fights」的例子跟著改。

## Impact

- Affected specs: `battle-pacing`、`adventure-screen`
- Affected code:
  - Modified: frontend/src/game/stageModel.ts、frontend/src/ui/adventure/AdventureStage.tsx、frontend/src/ui/adventure/AdventureStage.css、frontend/src/motion/timings.ts
- 後端與 API 不動（剩餘秒數與等待事件本來就有回報）。
