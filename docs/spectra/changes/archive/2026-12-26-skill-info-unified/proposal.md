## Why

同一招技能在角色頁、職業詳情、升級彈窗、冒險頁四處寫法不同：角色頁分左右兩欄、職業詳情每級擠成一串、冒險頁選技能時看不到效果與冷卻（2026-12-26 盤點的第 5、6、7 項）。使用者（2026-12-26）：「職業技能資訊塞的比較滿」。EBO-design 出了統一的稿，使用者 2026-12-26 在設計 session 認可（原話「可以」，主 session 已讀紀錄確認）。

## What Changes

- 四處改用同一個「技能資訊區塊」：第一行是機率／發動、消耗、冷卻，下面效果一條一行。
- 角色頁技能卡：拿掉左右兩欄，改成「Lv 3 → Lv 4」，會變的數字直接寫「156% → 164%」，新增的效果標「新」，下一級沒有的效果劃掉。「攻擊／輔助」併進標籤（「主動・攻擊」）。
- 職業詳情：每級一串改成一條可拖的等級條，只看選到的那一級，會多出新效果的等級在條上標出來。
- 升級／習得成功彈窗：同一個區塊，升級時與前一級比較。
- 冒險頁：選技能的卡片與技能列提示顯示學到那一級的效果、消耗、冷卻；卡片不再放介紹文；「卸下」移到名稱那一行右邊。
- API 的每級數值列：效果一條一筆（原本用「、」接成一串）、整招的時機（魔法命中後、普通攻擊命中後）獨立成一筆。**BREAKING**（只影響本專案前端與後台預覽）。
- 等級條與角色頁的等級菱形支援到 15 級（三階以後的職業會用到）；這次不新增任何技能內容。

## Non-Goals (optional)

（見 design.md）

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `skill-learning`: 每級數值列的組成（效果逐條、時機獨立）。
- `job-change`: 職業清單裡每級數值列的種類說明。
- `character-screen`: 新增「技能資訊區塊」；技能卡、升級彈窗、奧義卡、職業詳情的技能改用它。
- `adventure-screen`: 技能列提示與選技能卡片改用它。

## Impact

- Affected specs: `skill-learning`、`job-change`、`character-screen`、`adventure-screen`
- Affected code:
  - Modified:
    - backend/EndlessBattle.Application/Skills/SkillSummary.cs
    - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
    - backend/openapi/EndlessBattle.Api.json（產生）
    - backend/openapi/EndlessBattle.Api_admin.json（產生，若列舉有變）
    - frontend/src/api/schema.ts（產生）
    - admin/src/api/schema.ts（產生，若列舉有變）
    - frontend/src/api/skillData.ts
    - frontend/src/game/skills.ts
    - frontend/src/ui/character/SkillsPage.tsx
    - frontend/src/ui/character/LearnedPopup.tsx
    - frontend/src/ui/character/JobDetail.tsx
    - frontend/src/ui/character/CharacterScreen.css
    - frontend/src/ui/character/JobPages.css
    - frontend/src/ui/adventure/AdventureSkillSlot.tsx
    - frontend/src/ui/adventure/AdventureSkillSlot.css
    - frontend/src/ui/adventure/AdventureSkillRail.tsx
    - frontend/src/ui/theme.css
  - New:
    - frontend/src/game/skillInformation.ts
    - frontend/src/ui/skills/SkillInformation.tsx
    - frontend/src/ui/skills/SkillInformation.css
    - frontend/src/ui/skills/SkillLevelSlider.tsx
    - 對應的測試檔
  - Removed: (none)
