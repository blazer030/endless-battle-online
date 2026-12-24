## Why

冒險頁的傷害數字每一次都畫在同一個固定位置（怪物、主角、寵物各一個點）。普通攻擊命中後緊接著迴響這類附帶攻擊，或一招打好幾下時，前一組數字還沒消失，新的一組就疊在同一處，看不清楚。使用者 2026-12-25 回報，並決定「新的一組在下方好了，應該是舊的會往上跑」。

## What Changes

- 同一個目標身上，新的一組傷害數字出現時，還看得到的舊數字整組往上推，推到新的一組上方、彼此不重疊；新的一組出現在原本的位置。
- 推幾行由 `src/game` 的純函式算，畫面只負責照結果位移。
- 不同目標（怪物、主角、寵物）互不影響；舊數字消失後不再佔位置。

## Non-Goals (optional)

- 不改數字的顏色、大小、暴擊與 MISS 的樣子、每行錯開的時間、出現到消失的時長。
- 不改左右位置（使用者否決「左右錯開」）。
- 技能欄說明框太長超出畫面的修正是樣式調整，不在這個變更裡，另外直接改。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `adventure-screen`: 新增一條「同一個目標的傷害數字不重疊」的需求。

## Impact

- 受影響的規格：adventure-screen
- 受影響的程式：frontend/src/game/stageModel.ts（或同目錄新檔）、frontend/src/ui/adventure/DamageNumbers.tsx、frontend/src/ui/adventure/AdventureStage.tsx、frontend/src/ui/adventure/AdventureStage.css、frontend/src/ui/adventure/useStageMarks.ts
