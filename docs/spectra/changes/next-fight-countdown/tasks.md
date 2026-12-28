## 1. 倒數牌

- [ ] 1.1 場間顯示「下一場」倒數牌（battle-pacing「The adventure screen counts down to the next fight」；adventure-screen「Battle presentation」的 Between fights 列與「Marching between fights」改過的例子；design「樣子與位置照住宿牌」「主角起步才出現」「台上有 NPC 時不顯示」「最低停在 1」「不知道等多久就不顯示」）：`interval` 事件播出時牌子從等待秒數開始每秒減一、最低 1，下一場遭遇、NPC 或住宿播出時收起，住宿牌出現時不顯示；跟 `RestPlate` 共用倒數與樣式。完成時：新條文七個 Scenario 與 Marching between fights 改過的兩個例子有測試並通過。
- [ ] 1.2 [after: 1.1] 移動後與回到冒險頁時接著數（battle-pacing「A move keeps the wait in view」「The adventure screen resumes a wait it did not see begin」改過的句子；design「移動與回來時接著數」）：回報的等待是場間或沒有回報、且還有剩餘秒數時，顯示「下一場」牌從剩餘秒數數起；0 秒不顯示。完成時：兩條條文裡改過的五個 Scenario 有測試並通過。

## 2. 驗證

- [ ] 2.1 [after: 1.2] 實機確認並截圖（樣式不寫測試，在這裡看）：場間的倒數、下一隻怪進場時牌子已收起（逐格看有沒有重疊）、移動後接著數、回城鎮再進冒險頁接著數、住宿時只有住宿牌；舞台高 624 與 780 各看一次。截圖放共用筆記目錄。
- [ ] 2.2 [after: 2.1] `./scripts/check.sh` exit code 0。
