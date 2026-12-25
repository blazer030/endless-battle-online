## 1. 介紹文字

- [ ] 1.1 先改 `frontend/src/game/jobTexts.test.ts`（照「測試只守規格要的事」）讓它因舊文字而失敗，再把 `jobTexts.ts` 十四個職業的 `description` 換成「介紹用成品的全文」的表（逐字比對 `skilldata.py` 的 `JOB_TEXT`）；英文名不動。規格：「The job pages and the skill pages name the hexer」「The job pages and the skill pages name 元素劍士」的文字表、「job-16 is 吟遊詩人 and teaches three skills」的介紹不含舞者

## 2. 驗證

- [ ] 2.1 [after: 1.1] 實機 390×780 與 390×624：每個用到介紹的畫面（用 grep `jobTexts` 找）各看最長的一筆（樂手、馴獸師、咒術師），文字完整、不溢出、不蓋到其他元素；有問題回報主 session
- [ ] 2.2 [after: 2.1] `./scripts/check.sh` 通過
