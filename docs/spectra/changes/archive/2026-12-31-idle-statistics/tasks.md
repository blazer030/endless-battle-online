## 1. 線上統計與查看介面

- [x] 1.1 先寫「只用實際扣血與完整週期換算四項指標」失敗測試，再實作純統計模型（Weighted online rates），用遊戲內的完整週期估計每小時收益，跑 idleStatistics.test.ts 驗證寵物、過量傷害、住宿、逃跑、超時與丟棄未完場次。
- [x] 1.2 [after: 1.1] 先寫「戰鬥播完才顯示本次線上統計」失敗測試，再接入冒險頁（Online adventure session），只處理已播放的場上事件、戰報旁統計鈕和可關閉的四項數字面板，跑 AdventureStatistics.test.tsx 驗證混合回應、換圖、返回、重進與選中分頁。
- [x] 1.3 [after: 1.2] 先寫「歸零後從下一場完整戰鬥重算」失敗測試，再接上手動歸零（Statistics panel and reset），跑 AdventureStatistics.test.tsx 驗證數字立即清空、戰鬥和戰報不受影響。

## 2. 驗收

- [x] 2.1 [after: 1.3] 執行 ./scripts/check.sh，確認 exit code 0。
