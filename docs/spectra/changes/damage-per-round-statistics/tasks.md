## 1. 每回合傷害

- [ ] 1.1 `IdleStatistics` 的傷害指標改成每回合傷害（`IdleRates.damagePerRound`），依設計「掛機統計用每回合傷害，不用每秒傷害」與「開打的那一回合就算一回合」，實作規格「Weighted online rates」。照 TDD 在 `frontend/src/game/idleStatistics.test.ts` 一次一條：先寫兩回合 80＋200 傷害得到 140 的失敗測試（規格例子「Overkill and interval」），再寫倒下後剩下的幾下照算得到 600、長短兩場合計得到 150；既有測試的資料補上 `round` 事件並改成新的期望值，寵物、持續傷害、反射要算，怪物自耗與打主角的不算，沒有回合時是 0。每小時經驗、金錢與勝率的期望值不變。`record` 不再收怪物 HP，`AdventureScreen` 的呼叫跟著改。這一項完成時面板的讀取也要改到新欄位，型別檢查才會通過。驗證：`cd frontend && pnpm vitest run src/game/idleStatistics.test.ts` 全過，而且 `pnpm typecheck` 沒有錯誤。
- [ ] 1.2 掛機統計面板第一列顯示「每回合傷害」，數字是整數加千分位，依設計「顯示整數」，實作規格「Statistics panel and reset」；面板上不再出現「DPS」。先在 `frontend/src/ui/adventure/AdventureStatistics.test.tsx` 寫列名是「每回合傷害」、數值是整數的失敗測試，再改 `AdventureStatistics.tsx`；既有的歸零、換地圖、離開重進測試改成新的期望值後照樣通過。驗證：`cd frontend && pnpm vitest run src/ui/adventure/AdventureStatistics.test.tsx` 全過。 [after: 1.1]

## 2. 完成檢查

- [ ] 2.1 `./scripts/check.sh` exit code 0。 [after: 1.2]
