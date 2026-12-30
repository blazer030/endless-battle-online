## Why

技能特效與連擊跳字的強化（PR blazer030/endless-battle-online#1，merge commit `b364991a`）沒有走 Spectra 就合併了，主規格 `adventure-screen` 有六條條文跟現在的程式不一致。使用者 2026-12-30 決定「這次就先合併後調整規格」，並把「吐息從嘴巴噴出」改成不強求嘴巴位置、用固定位置。

## What Changes

- 規格補成合併後的現況（程式不變）：
  - 怪物出手：技能的物理外觀有投射物、或第一種軌跡是 `grasp` 時，怪物留在原地施放，不撲上去。
  - 外觀零件的詞彙：軌跡、投射物、法術命中、光輝、飛行方式、屬性的完整清單。
  - 軌跡 `shield`、`vampire` 從出手者身上出發；光輝 `sanctuary` 的法術從施放者身上出發。
  - 舞台震動：`meteor` 命中也震；`grasp` 第三擊震 1.75 倍。
  - 輔助外觀可以有自己的動作。
  - 施法光環：`grasp` 有暗屬性光環；隕石、聖域、羽翼、巨掌用該技能自己的開場圖形取代光環；有動作的輔助技只留地面柔光。
  - 部分物理軌跡在命中前先起手（衝刺、瞄準、巨掌升起），命中效果仍在命中那一刻才出現；`grasp` 的手掌畫在後層、手指畫在前層。
  - 連擊跳字：依命中時間排序、命中前一個推擠時長開始推；多行時暴擊字縮小、放不下時整欄縮小。
- 行為變更（要改程式）：
  - 怪物與寵物的吐息改從固定位置出發（身體中線前方 30、畫出高度的 0.6），所有戰鬥圖一致；拿掉通用怪物圖 json 手寫的 `breathPoint` 與型別欄位。
- 結構性整理（行為不變）：
  - 跳字的排序與每個目標的最大推擠行數搬進 `src/game`，畫面只套用（規格原本就要求在 `src/game` 算）。

## Non-Goals (optional)

- 不調特效的外觀、顏色（含雷屬性改成藍紫）、解析度上限與效能做法：使用者看過，照合併的版本。
- 不改 Storybook 技能圖鑑的分組。
- 不改後端、技能配置與傷害計算。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `adventure-screen`: 怪物出手動作、外觀零件詞彙、外觀的起點與震動、輔助外觀的動作、施法光環、連擊跳字的排序與縮放；吐息起點改成固定位置

## Impact

- Affected specs: `adventure-screen`
- Affected code:
  - Modified: frontend/src/game/skillEffects.ts, frontend/src/game/skillEffects.test.ts, frontend/src/game/battleSprites.ts, frontend/src/game/damagePushes.ts, frontend/src/render/skillEffects/support.ts, frontend/src/ui/adventure/AdventureStage.tsx, frontend/src/assets/adventure/generic-monster-battle-sprite.json
  - New: (none)
  - Removed: (none)
