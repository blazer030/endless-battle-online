## 1. 內容

- [x] 1.1 改 `backend/content/jobs.json`：job-11 的 `proficiencyRequirements` 在 job-6 Lv 3 之後加 job-9 Lv 3；job-13 在 job-7 Lv 3 之後加 job-9 Lv 3；job-15 在 job-8 Lv 3 之後加 job-6 Lv 3（照「第二個前置也是熟練度 Lv 3」與「新增的那一筆排在原有那一筆之後」）；`parentId` 不動。完成後 `GET /api/jobs`（或職業清單 API）回的這三個職業各有兩筆條件、順序如上，符合規格「job-11 is 騎士 and teaches three skills」「job-13 is 祈禱師 and teaches three skills」「job-15 is 格鬥家 and teaches three skills」
- [ ] 1.2 [after: 1.1] 跑後端全部測試；有測試因為這三筆內容而失敗就回報主 session（測試不該讀正式內容驗規則），不要改成新數字了事。規格「Job change conditions」「Job list」的例子（照「規格的例子改用劍士」）若有對應測試用到騎士單一前置的假資料，不用改——假資料與正式內容無關
- [ ] 1.3 [after: 1.1] 跑一次平衡報告，比對這三個職業與其下游的數字有沒有因條件改變而不同，把結果寫在回報裡

## 2. 前一階職業

- [x] 2.1 [after: 1.1] 先寫失敗測試（`frontend/src/game/jobPages.test.ts`，用假資料）：父職業 A、條件要求 A 與 B 的職業，詳情的前一階職業是 A、B 兩列；條件只有 A 的仍是一列；條件裡有不存在的職業 id 時略過。再改 `jobPages.ts` 與 `JobDetail.tsx`（照「前一階職業由父職業加上條件裡的職業組成」，規格「Job detail」）；另補一條測試：一階職業的進階路線同時列出父職業是它與條件提到它的職業、各一次（現有行為，沒有測試才補）

## 3. 驗證

- [x] 3.1 [after: 2.1] 實機：只有術士熟練度 Lv 3 的角色看祈禱師——職業清單標 `條件未達`、職業詳情的轉職條件列出術士 ✓ 與樂手 ✕、轉職鈕停用；樂手的進階路線出現騎士與祈禱師、戰士的進階路線出現格鬥家，四個一階職業的進階路線各四個；騎士詳情的前一階職業是戰士、樂手兩列，點了各自開到那個職業
- [ ] 3.2 [after: 1.2, 1.3, 3.1] `./scripts/check.sh` 通過；這個變更要在 character-journal-slide 之前封存（照「跟 character-journal-slide 的順序」），實作 character-journal-slide 時以它差異規格裡同步過的「Job detail」為準
