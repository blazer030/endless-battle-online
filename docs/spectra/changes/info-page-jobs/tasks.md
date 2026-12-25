## 1. 公開職業 API

- [ ] 1.1 `GET /api/public/jobs` 補欄位（TDD，用測試內容）：職業的 `damage`、`combatWeights`、`criticalDamage`、`proficiencyLevelCosts`、`proficiencyLevelBonuses`、`masterySkill`，技能的 `slotType`、`icon` 與每級資訊列，照規格「Public job list with skills」與「公開職業 API 補欄位，不另開端點」；資訊列重用登入後職業選項已有的整理（`SkillSummary`），不另寫一份。計算留在 Application／Domain，endpoint 只轉型別。重新產生 OpenAPI 與 `schema.ts`；量一次正式內容的回應大小寫在回報裡

## 2. 路由與外框

- [ ] 2.1 `App.tsx` 最外層依路徑分流：`/info` 開頭畫資訊頁，不建立遊戲 phase、不請求角色、不建 Pixi（TDD：`App.test.tsx` 驗沒有需要登入的請求），照「用網址路徑分頁，不引入路由套件」，規格「The information page is public and addressed by its path」。網址解析與產生寫成 `src/game` 的純函式（`/info`、`/info/jobs`、`?view=growth`、`/info/jobs/<id>`、未知路徑），先寫測試
- [ ] 2.2 [after: 2.1] 外框：頁首（站名、回遊戲、分頁只有職業）、可捲動的文件版面、768 換版，照「資訊頁不進舞台」「顏色沿用 theme.css」「其他分頁先不出現」與 Design Source；規格「The information page has one header and responsive width」「The information page is laid out outside the stage」。樣式不寫測試

## 3. 職業分頁

- [ ] 3.1 [after: 1.1] 公開職業的 client 與 Converter（DTO→VO），以及 `src/game` 的資料整理（TDD，假資料）：依階級分組、條件文字、成長格（`3～5`／單一數字）、能力計算各列（係數 1 寫 `× 1`、沒權重不出列、能力順序力量智力敏捷精神）、可轉職／轉職自、熟練度各級與累計；能力標籤沿用 mixed-job-stats 的函式（照「文字與能力標籤沿用遊戲現有的」）。例子用規格「Job list of the information page」「Job detail of the information page」的表
- [ ] 3.2 [after: 2.2, 3.1] 職業列表：階級分區的卡片、簡介｜每級成長切換（`?view=growth`）、手機成長表橫向捲動與固定職業名、讀取中與讀取失敗＋重試；規格「Job list of the information page」
- [ ] 3.3 [after: 3.2] 職業詳細：橫幅與立繪（男女切換，照「立繪與背景用內容圖」）、轉職、每級成長、能力計算、職業補正、熟練度、技能與奧義（重用 `SkillInformation`、`SkillLevelSlider`，起始 Lv 1）、找不到職業；規格「Job detail of the information page」
- [ ] 3.4 [after: 2.1] 標題畫面的「遊戲資訊」吊牌，照 Design Source 的表與 `patch-title.py`；規格「The title screen links to the information page」（TDD：點了換到 `/info/jobs`、讀角色時不出現）

## 4. 驗證

- [ ] 4.1 [after: 3.3, 3.4] 實機 1280 與 390（另抽 360、768）：列表、每級成長、劍士／戰士／元素劍士（女）詳細對照稿；沒有整頁橫向捲動；直接開 `/info/jobs/job-10`、重新整理、上一頁都正確；未登入開 `/info` 沒有 401；從標題吊牌進出；`/` 的遊戲畫面不受影響
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` 通過
