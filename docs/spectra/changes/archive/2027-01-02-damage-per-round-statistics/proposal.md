## Why

掛機統計的 DPS 只計怪物實際被扣掉的 HP，又把每場 1 秒的登場時間算進分母。傷害破萬、一擊打死低血量的怪時，DPS 仍不到 1,000，換裝備或技能也看不出差別。遊戲是回合制，每個動作固定 0.5 秒，「每秒」對玩家沒有意義。

## What Changes

- 掛機統計第一列從「DPS」換成「每回合傷害」：打出的總傷害（含溢出）÷ 總回合數，主角與寵物合計。
- 其他三列（每小時經驗、每小時金錢、勝率）、歸零、進出冒險頁重新累計都不變。
- 推翻的是 `idle-statistics` 變更「用遊戲內的完整週期估計每小時收益」裡 DPS 只用戰鬥秒數、排除溢傷的部分；不涉及裁定彙整。

## Non-Goals

- 不增加其他指標（例如每場回合數、最高一擊），不改每小時收益與勝率的算法。
- 不改平衡報告的每秒傷害，那是後台比較職業用的。
- 不改戰鬥規則、戰鬥時間與 API。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `idle-statistics`: 「Weighted online rates」的傷害指標改成每回合傷害、計入溢出；「Statistics panel and reset」的四項改列每回合傷害。

## Impact

- Affected specs: idle-statistics
- Affected code:
  - Modified: `frontend/src/game/idleStatistics.ts`、`frontend/src/game/idleStatistics.test.ts`、`frontend/src/ui/adventure/AdventureStatistics.tsx`、`frontend/src/ui/adventure/AdventureStatistics.test.tsx`、`frontend/src/ui/adventure/AdventureScreen.tsx`
  - New：無
  - Removed：無
- 只碰 frontend；後端、內容檔、資料庫、admin 都不動。
