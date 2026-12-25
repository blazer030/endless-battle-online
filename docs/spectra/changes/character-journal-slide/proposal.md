## Why

角色頁上半部（桌子、立繪、登記證）固定佔掉約 300px，手帳在 624 高的畫面只剩 272px 可以看內容，展開一張技能卡連「升級」鈕都在畫面外（2026-12-26 盤點第 8 項，使用者同意先處理嚴重項目）。EBO-design 出了稿，使用者 2026-12-26 在設計 session 認可（原話「可以」，主 session 已讀紀錄確認）。

## What Changes

- 手帳可以往上滑、蓋到立繪與登記證前面：桌子、立繪、登記證不動；往上滑先抬手帳，到頂才捲內容；往下滑先把內容捲回頂，手帳再落回桌上。624 高時可看的內容從 272px 變 576px。
- 展開技能卡時手帳自己往上滑到看得到「升級／學習」。
- 錢袋從桌緣木條拿掉，只放在技能頁職業列上面、靠右；能力頁不顯示。
- 技能頁的職業選單改成浮在技能清單上面（不再把清單往下推），上面一排 I～V 階分頁、下面兩欄職業，點外面關閉。
- 職業詳情「轉職」鈕下面直接列出沒達成的條件，取代「還有 N 項條件未達成」。

## Non-Goals (optional)

（見 design.md）

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `character-screen`: 新增手帳往上滑；錢袋、技能頁職業選單、版面、職業詳情的轉職鈕說明跟著改。

## Impact

- Affected specs: `character-screen`
- Affected code:
  - Modified:
    - frontend/src/ui/character/CharacterScreen.tsx
    - frontend/src/ui/character/CharacterScreen.css
    - frontend/src/ui/character/SkillsPage.tsx
    - frontend/src/ui/character/AbilitiesPage.tsx
    - frontend/src/ui/character/JobDetail.tsx
    - frontend/src/ui/character/JobPages.css
    - frontend/src/game/characterScreen.ts
    - frontend/src/motion/timings.ts
  - New:
    - frontend/src/game/journalSlide.ts
    - 對應的測試檔
  - Removed: (none)
- 不碰後端、API、內容檔；沒有新圖。
