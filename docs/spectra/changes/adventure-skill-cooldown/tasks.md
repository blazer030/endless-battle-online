## 1. 後端：事件帶冷卻

- [ ] 1.1 回合事件帶 `skillCooldowns`（規格 battle-turn-flow「Battle events report the player's skill cooldowns」；design.md「資料由後端帶，前端不算規則」「剩餘回合的定義」）。一次一個失敗測試：`A_cooldown_counts_down_over_the_rounds`（例子表五列）、`Several_skills_on_cooldown`、`A_shortened_cooldown_shows_in_the_next_round`；回合事件仍是該回合第一個事件、時間不變有斷言。測試用測試內建立的技能，不讀正式內容。
- [ ] 1.2 [after: 1.1] 主角新發動的技能事件帶 `slot` 與 `cooldownRounds`，其他技能事件是 null（同一條規格的第二段與情境「Events that are not a new activation by the player」）。
- [ ] 1.3 [after: 1.2] API 回應帶出新欄位（`BattleEventResponses.cs`，小駝峰、完整字詞），`dotnet build` 重新產生 OpenAPI，`pnpm generate:api` 重新產生 `schema.ts`；已存的舊事件沒有新欄位時讀得回來（`skillCooldowns` 空、`slot` 與 `cooldownRounds` null），有一條測試。

## 2. 前端：印章顯示冷卻

- [ ] 2.1 [after: 1.3] 事件轉換與 `src/game` 的播放狀態存每個欄位的冷卻（剩餘、總共），照規格 adventure-screen「Seals show the cooldown of their skill」更新：技能事件、回合事件、遭遇開始與戰鬥結束清空（design.md「清空的時機」）。純 TS 測試：`A cast puts its seal on cooldown`、`Round events drive the numbers`、`A round event replaces what a cast showed`、`Cooldowns are cleared between battles`、`Events without cooldown data`。`src/game` 不算冷卻規則。
- [ ] 2.2 [after: 2.1] 技能印章畫出冷卻：數字、無障礙名稱（`破滅一擊，冷卻 3 回合`）、冷卻結束亮一下一次、清空不亮（同一條規格；規格「Skill rail」拿掉不顯示冷卻數字的句子）。畫面測試驗數字、名稱與亮一下的類別；遮罩、灰階、漸層照 design.md「Design Source」做，變亮的比例照 design.md「進度（順時針變亮）」，樣式不寫測試。顏色進 `theme.css` 變數、0.35 秒進 `timings.ts`。

## 3. 收尾

- [ ] 3.1 [after: 2.2] 實機確認（design.md Implementation Contract「驗收」的實機項目），截圖：高 624 與 780、冷卻中、歸零亮一下、放招發光與遮罩疊在一起；回報沒驗到的項目。
- [ ] 3.2 [after: 3.1] `./scripts/check.sh` exit code 0。
