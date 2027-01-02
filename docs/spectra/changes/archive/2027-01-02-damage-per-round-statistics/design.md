## Context

`IdleStatistics`（`frontend/src/game/idleStatistics.ts`）逐項接收冒險頁播放的戰鬥事件，一場收尾時併入累計。現在的 DPS 用怪物事件前後的 HP 差累加，除以遭遇到收尾的秒數。

戰鬥事件已經有需要的資料：`AttackEvent.damage` 與 `SkillEvent.damage` 是這一下的完整傷害，超過怪物剩餘 HP 的部分沒有截掉；怪物倒下後，同一招剩下的幾下照樣打完、也有事件；每回合開始有一筆 `RoundEvent`。斬殺例外，它的傷害就是怪物剩下的 HP。

## Goals / Non-Goals

**Goals:** 數字能反映角色實際打出多少傷害，換裝備、技能、寵物時看得出差別。

**Non-Goals:** 見 proposal。

## Decisions

### 掛機統計用每回合傷害，不用每秒傷害

**Supersedes**: idle-statistics / 用遊戲內的完整週期估計每小時收益

使用者 2027-01-01：「應該還是要看溢出的比較準，不過在想算每秒傷害好像沒意思」「我覺得可以換成每回合傷害」。只取代其中 DPS 的定義，每小時收益的算法照舊。

回合數跨場加總後再除，不是先算每場再平均，長短不同的場次才不會失真。**否決**：DPS 扣掉登場時間並計入溢出（每個動作固定 0.5 秒，等於把出手次數換個單位）。

### 開打的那一回合就算一回合

主 session 定：回合開始就計 1，怪在回合中途倒下也算完整一回合。一擊打死就是 1 回合。

### 顯示整數

主 session 定：每回合傷害四捨五入到整數、加千分位，跟每小時經驗、金錢一致；原本 DPS 顯示一位小數。

## Implementation Contract

- **行為**：掛機統計面板第一列名稱是「每回合傷害」，圖示與其他三列不變；還沒有完整的一場時顯示「—」。
- **資料**：`IdleRates.damagePerSecond` 改成 `damagePerRound`。`record` 只需要事件本身，不再需要事件前的怪物 HP；`AdventureScreen` 的呼叫跟著改。
- **算法**：對象是怪物的 `attack` 加 `event.damage`；對手是怪物的 `skill`（用 `skillOpponent` 判斷，而且 `opponentHealthPointsAfter` 不是 null）加 `event.damage`；`round` 事件加 1 回合。怪物自己付的 HP、打主角或寵物的傷害不算。中途歸零或換地圖丟掉的那一場，傷害與回合都不算。
- **分母為零**：沒有回合的完整場次（例如測試資料）回傳 0，不產生非有限值。
- **驗收**：`idleStatistics.test.ts` 與 `AdventureStatistics.test.tsx` 覆蓋規格的例子；`./scripts/check.sh` exit code 0。
- **硬規則**：不涉及內容檔、資料表、scaffold 產生檔、schema.ts 與 admin 路由。`src/game/` 維持純 TypeScript。

## Risks / Trade-offs

- [每場一回合就打死時，數字只反映開場那一下，冷卻長的技能看起來特別強] → 掛機實際就是這樣打，接受；使用者已知道。
