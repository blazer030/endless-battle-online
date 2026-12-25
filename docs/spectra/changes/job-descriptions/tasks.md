## 1. 介紹文字

- [ ] 1.1 先改 `frontend/src/game/jobTexts.test.ts`（照「測試只守規格要的事」）讓它因舊文字而失敗，再把 `jobTexts.ts` 十四個職業的 `description` 換成「介紹用成品的全文」的表（逐字比對 `skilldata.py` 的 `JOB_TEXT`）；英文名不動。規格：「The job pages and the skill pages name the hexer」「The job pages and the skill pages name 元素劍士」的文字表、「job-16 is 吟遊詩人 and teaches three skills」的介紹不含舞者

- [ ] 1.2 [after: 1.1] 建角介紹冊：把技能區往下移到稿的位置（照「建角介紹冊的技能區往下移」與 Design Source 的表；先在 `frontend/src/ui/create/` 找到對應稿上 `.cr-skw` 的樣式），四個一階職業的介紹、成長、補正互不重疊；樣式不寫測試

## 2. 驗證

- [ ] 2.1 [after: 1.2] 實機 390×780 與 390×624：每個用到介紹的畫面（用 grep `jobTexts` 找）各看最長的一筆（樂手、馴獸師、咒術師），文字完整、不溢出、不蓋到其他元素；有問題回報主 session
- [ ] 2.2 [after: 2.1] `./scripts/check.sh` 通過
