## 1. 進階路線的推導

- [ ] 1.1 進階路線也列熟練度條件裡有這個職業的職業（character-screen「Job detail」的情境「A job reached from two first-tier jobs is on both routes」）：先在 `frontend/src/game/jobPages.test.ts` 的 `jobDetail` 加一條會紅的測試——職業清單裡有一個前一階是戰士、熟練度條件含術士的二階職業時，術士詳細的 `path.rows` 在前一階是術士的職業之後多這一列，戰士詳細的這個職業只出現一次；再改 `frontend/src/game/jobPages.ts` 的 `jobDetail`，一階職業的 `rows` 取「前一階是它，或 `proficiencyRequirements` 裡有它」的職業，順序照傳入的職業清單。既有測試「目前職業：…進階路線列出劍士與騎士」不改期望值仍綠。
- [ ] 1.2 [after: 1.1] 畫面測試跟著規格（tier-two-elemental-swordsman「The job pages and the skill pages name 元素劍士」的情境「元素劍士 is on the advancement routes of 戰士 and 術士」）：`frontend/src/ui/character/CharacterScreen.test.tsx` 裡斷言「術士的進階路線沒有元素劍士」的那條測試改成戰士與術士各有一列元素劍士、元素劍士詳細的「前一階職業」仍是戰士；先改測試看它紅（若 1.1 已讓它綠，照實回報）。

## 2. 收尾

- [ ] 2.1 [after: 1.2] 實機確認並跑檢查：啟動 api 與 web，用一階職業的角色開術士詳細，進階路線有元素劍士一列、點進去是元素劍士詳細；戰士詳細的元素劍士只有一列。`./scripts/check.sh` exit code 0 後 commit（行為性，一個 commit；後端、OpenAPI、`schema.ts` 不應有變動，有的話停下回報）。
