## Why

元素劍士（`job-18`）要戰士 Lv 3 與術士 Lv 3 才能轉職，但職業資料的「前一階職業」只能填一個（戰士），而職業詳細頁的「進階路線」只列出前一階填自己的職業。結果從戰士看得到元素劍士、從術士看不到，玩術士的人不會知道有這條路。使用者 2026-12-21 決定：「可以先讓術士看的到，條件的多樣性是之後的事」。

## What Changes

- 一階職業詳細頁的「進階路線」改成列出：前一階是這個職業的職業，加上熟練度條件裡有這個職業的職業；同一個職業只列一次，順序照職業列表原本的順序。
- 術士的進階路線因此多一列元素劍士；戰士的不變。之後的雙前置職業自動適用。
- 只改遊戲前端推導路線的地方（`jobDetail`）；後端、API、內容檔、後台都不動。

## Non-Goals

- 不改職業資料結構：前一階職業仍只有一個，元素劍士詳細頁的「前一階職業」仍只顯示戰士，立繪與印章仍沿用戰士那一線。
- 不改轉職條件的檢查與顯示。
- 不把轉職條件改成帶種類的條件清單（擊敗怪物、持有道具、完成任務、「或」的分組）；使用者說是之後的事，到時進階路線的規則一起重看。
- 二階以上職業的詳細頁仍不顯示進階路線（現況只有一階顯示）。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `character-screen`: 「Job detail」的進階路線改成也列出熟練度條件裡有這個職業的職業。
- `tier-two-elemental-swordsman`: 「The job pages and the skill pages name 元素劍士」的情境改成戰士與術士的進階路線都有元素劍士。

## Impact

- Affected specs: character-screen、tier-two-elemental-swordsman
- Affected code:
  - Modified: frontend/src/game/jobPages.ts、frontend/src/game/jobPages.test.ts、frontend/src/ui/character/CharacterScreen.test.tsx
  - New: （無）
  - Removed: （無）
