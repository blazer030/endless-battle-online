## Why

遊戲裡的職業介紹（`frontend/src/game/jobTexts.ts`）還是各職業變更當時寫的短句；機制成品「EBO 遊戲機制」的職業頁後來寫了新的介紹。使用者 2026-12-26：「職業的描述也沒有更新，應該要用成品上的」。

## What Changes

- 十四個已開放職業（job-6～job-19）的介紹換成機制成品職業頁的「介紹」那一段（來源 `.design-work/work/mechanics/skilldata.py` 的 `JOB_TEXT`，每筆的第二項），全文見 design.md。英文名不變。
- 成品的「一句話」與「定位」這次不放進遊戲。
- 規格裡寫死舊介紹或限定「一句」的三處跟著改；格鬥家的同類條文在變更 mixed-job-requirements 一併放寬（同一條需求，避免兩個變更互蓋）。

## Non-Goals

- 不改技能說明、不改英文名、不加新欄位。
- 三階以上的介紹成品已有，但遊戲還沒有那些職業，不放。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `tier-two-hexer-skills`: 咒術師的介紹文字。
- `tier-two-elemental-swordsman`: 元素劍士的介紹文字。
- `tier-two-bard-skills`: 吟遊詩人的介紹不再限定一句。

## Impact

- Affected specs: tier-two-hexer-skills, tier-two-elemental-swordsman, tier-two-bard-skills
- Affected code:
  - frontend/src/game/jobTexts.ts
  - frontend/src/game/jobTexts.test.ts
  - 只動 frontend；後端與內容檔不動
