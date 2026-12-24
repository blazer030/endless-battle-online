## Why

升等時冒險頁把 HP、SP 條畫成全滿，但規則是「升等不改目前的 HP、SP」，下一場開打又跳回原本的數值。使用者 2026-12-25 決定：升等就真的回滿。

## What Changes

- 升等後目前的 HP、SP 設成新的上限（含裝備等加成後的上限），一次升好幾級也只在最後設一次。
- 所有會升等的來源都適用：冒險的經驗、經驗道具、任務獎勵、傭兵代打。
- 推翻導入時沿用原版的做法（`LevelUp` 的註解「不回滿 HP／SP」；裁定彙整沒有這一條，規則寫在 `character-stats` 規格）。
- 冒險頁不用改：規格本來就寫升等時兩條是滿的，改完後畫面與規則一致。

## Non-Goals (optional)

- 不改升等事件與 API 的欄位。冒險頁上限的數字仍在下一場遭遇時更新，這次不動。
- 不改重生、旅館、藥水的回復規則。
- 不重調節奏（升等回滿會讓角色少回旅館，等怪物都排完再一起看）。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `character-stats`: 升等後目前的 HP、SP 回到新的上限

## Impact

- Domain：`backend/EndlessBattle.Domain/Progression/LevelUp.cs` 與它的四個呼叫處（`Adventure/AdventureSimulator.cs`、`Items/ConsumableUse.cs`、`Missions/MissionRewards.cs`、`Mercenaries/MercenarySimulator.cs`）
- Tests：`backend/EndlessBattle.Tests`
