## Why

玩家比較練功地點或技能配置時，戰報只列出單場結果，很難判斷持續掛機的輸出與收益。需要在冒險頁隨時查看這次在線上打出的成績。

## What Changes

- 在冒險頁戰報旁加「統計」按鈕，開啟後仍可看戰鬥，顯示 DPS、每小時經驗、每小時金錢、勝率。
- 每次進入冒險頁開始新統計，手動歸零後重新累計，關閉面板或換地圖都保留本次成績。
- 沿用線上戰鬥播放事件，排除離線結算、略過的戰鬥與傭兵報告。

## Capabilities

### New Capabilities

- `idle-statistics`: 冒險頁線上掛機統計的範圍、計算方式、顯示與手動歸零。

### Modified Capabilities

無。

## Impact

- frontend 的 `frontend/src/game/` 負責統計計算，`frontend/src/ui/adventure/` 接入播放事件及操作介面，測試與程式放在同一目錄。
