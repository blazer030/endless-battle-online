## 1. 取得奧義後重讀技能總覽

- [x] 1.1 先寫畫面層的失敗測試（需求「Mastery skills in the skill slot sheet and the skill rail」，情境 A mastery skill gained while watching can be slotted at once）：在 `AdventureScreen` 的測試裡，`getSkills` 第一次回沒有奧義的總覽、第二次回含 `mastery: true` 的 不屈；播放一個帶 `masterySkillName: "不屈"` 的 `levelUp` 事件後，點被動欄位的印章，選單的戰士那一組最後一個是 不屈 並標「奧義」。這條測試此時要失敗（選單沒有 不屈）；先不改實作。
- [x] 1.2 再寫最小重現的失敗測試：一個純函式（放 `frontend/src/game/`，例如判斷一批播放項目有沒有取得奧義），對「升級組裡有事件帶 `masterySkillName`」回 true、「升級組都沒有」與「沒有升級組」回 false；奧義在升級組的第一個事件、後面事件是 null 的情況也要是 true（照 API 的實際形狀）。此時失敗（函式還不存在或回 false）。 [after: 1.1]
- [x] 1.3 讓 1.1 與 1.2 一起轉綠：冒險畫面在播放到取得奧義的升級組時重讀技能總覽並換掉手上的那份；畫面卸載後才回來的結果不套用。驗證：1.1、1.2 通過，`cd frontend && pnpm check` 通過；把重讀的呼叫拿掉時 1.1 失敗。 [after: 1.2]
- [x] 1.4 離線結算的路徑（情境 A mastery skill gained while away）：畫面測試——進場的結算回報 `levelUp.masterySkillName` 是 不屈，而掛載時的 `getSkills` 先回了沒有奧義的總覽；關掉離開期間與升級彈窗後打開選單看得到 不屈。再一條：留存的離線結算（`keptOffline`）帶奧義時同樣重讀。先看到失敗再實作。 [after: 1.3]
- [x] 1.5 選單開著與重讀失敗（情境 The sheet is open when the mastery skill arrives、The second read fails、An ordinary level-up reads nothing）：畫面測試三條——選單開著時重讀成功，不用關掉重開就列出 不屈；重讀被拒絕時沒有錯誤訊息、印章與候選清單不變；一般升級（`masterySkillName` 都是 null）播放後 `getSkills` 的呼叫次數仍是 1。 [after: 1.4]

## 2. 驗證

- [ ] 2.1 `./scripts/check.sh` exit code 0（機器負載低時跑）。 [after: 1.5]
- [ ] 2.2 實機確認（需求「Mastery skills in the skill slot sheet and the skill rail」）：本機測試角色調到現職差一次升級練滿，進冒險頁等升級，戰報出現「習得奧義」後不離開畫面，點被動欄位印章，選單裡有該奧義，選它之後印章有金環；390×624 與 390×780 各截圖。 [after: 2.1]
