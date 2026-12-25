## 1. 能力標籤

- [ ] 1.1 先寫失敗測試（`frontend/src/game/jobPages.test.ts`，假資料）：條件要求兩個一階職業的職業，可轉職時標籤是自己的主能力加另一個職業的主能力；單線職業一個；只要求一個複合職業的上階職業沿用兩個；主能力相同不重複；最多兩個；條件指到不存在的職業或互相指向時不出錯。再改 `jobPages.ts`（照「能力標籤由主能力與熟練度條件推出來」，規格「Job list」）；`條件未達` 的列仍顯示未達成的條件，不變

## 2. 內容

- [ ] 2.1 改之前先跑一次平衡報告，存下騎士、祈禱師、馴獸師的數字
- [ ] 2.2 [after: 2.1] 改 `backend/content/jobs.json`：三個職業的 `growth` 照「成長合計維持 8」與規格「Jobs define the main stat and the HP and SP growth」的表；job-17 的 `damage.weights` 改成 spirit 0.9、agility 0.8，`bonuses` 的 Strength +10% 改成 Agility +10%（照「馴獸師的傷害改看精神與敏捷」，規格「Jobs define how damage is built」「job-17 is 馴獸師 and teaches three skills」）
- [ ] 2.3 [after: 2.2] 跑後端全部測試；因正式內容數字而失敗的測試回報主 session，不要只改數字了事
- [ ] 2.4 [after: 2.2] 再跑平衡報告，把三個職業改前改後的對照寫在回報裡

## 3. 驗證

- [ ] 3.1 [after: 1.1, 2.2] 實機：職業清單 Class II 的騎士、祈禱師、格鬥家、馴獸師、元素劍士、咒術師各兩個標籤且內容如 proposal，劍士等單線一個；條件未達的列仍顯示條件；390 寬標籤不換行、不擠到熟練度條
- [ ] 3.2 [after: 2.3, 2.4, 3.1] `./scripts/check.sh` 通過；這個變更在 mixed-job-requirements 封存之後才封存（照「排在 mixed-job-requirements 之後」）
