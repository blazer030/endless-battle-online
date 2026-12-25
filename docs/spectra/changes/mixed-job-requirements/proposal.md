## Why

機制的職業路線表把騎士（戰士＋樂手）、祈禱師（術士＋樂手）、格鬥家（戰士＋盜賊）列為複合線，但內容裡這三個職業的轉職條件各只有一個職業的熟練度 Lv 3。當初各職業的變更刻意延後（「複合線一起做」），另外三個複合職業（元素劍士、咒術師、馴獸師）已經是兩個前置。使用者 2026-12-26 指出祈禱師應該是術士＋樂手，並要求其他職業一併檢查；畫面設計（職業清單、轉職條件、進階路線）也以複合線為準。

## What Changes

- `backend/content/jobs.json`：騎士（job-11）加「樂手 Lv 3」、祈禱師（job-13）加「樂手 Lv 3」、格鬥家（job-15）加「戰士 Lv 3」，都排在原有那一筆之後。`parentId` 不變。
- 其餘七個二階職業對照過路線表，條件已經相符，不動。
- 規格裡拿騎士當「只要一個前置」例子的地方改寫。
- 不改程式：`proficiencyRequirements` 本來就是清單，轉職檢查、職業清單、職業詳情的轉職條件與進階路線都已支援多筆。

## Non-Goals

- 不改 `parentId`（職業列表的上一階、進階路線的歸屬照舊：騎士在戰士下、祈禱師在術士下、格鬥家在盜賊下）。
- 已經轉成這三個職業的角色不受影響：條件只在轉職當下檢查，不回頭檢查現職。
- 不動三階以上的路線。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `tier-two-knight-skills`: 騎士的轉職條件改成戰士 Lv 3 與樂手 Lv 3。
- `tier-two-priest-skills`: 祈禱師的轉職條件改成術士 Lv 3 與樂手 Lv 3。
- `tier-two-fighter-skills`: 格鬥家的轉職條件改成盜賊 Lv 3 與戰士 Lv 3。
- `job-change`: 拒絕原因的例子不再用騎士當單一前置的職業。
- `character-screen`: 職業清單的例子改成騎士有兩個條件標籤。

## Impact

- Affected specs: tier-two-knight-skills, tier-two-priest-skills, tier-two-fighter-skills, job-change, character-screen
- Affected code:
  - backend/content/jobs.json
  - 內容層：只改內容檔，Domain、Application、Api、frontend 的程式不動
- 機制成品的職業路線表已經是複合線，不用更新。
