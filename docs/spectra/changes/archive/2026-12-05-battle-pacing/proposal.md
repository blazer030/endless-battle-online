## Why

冒險頁照現在的時間播放，一場戰鬥一下就跑完：一回合固定 0.8 秒，喝補給、雙方技能都疊在回合開頭同一瞬間，第一下就打倒時怪物還沒出現就消失，場與場只隔 2 秒。使用者 2026-12-05 試玩後要求動作之間有停頓、場與場之間有間隔。

## What Changes

- **BREAKING**（結算速度）戰鬥內的時間改成累加：每個動作佔 0.5 秒，動作越多、這一回合越長，回合長度不再固定。推翻 v2 設計文件 §「推進 API」的「1 回合約 0.8 秒」與裁定彙整「逃跑……`EscapeEvent` 的時刻是該回合開頭，推進時間計入那一回合」中以固定回合長度計時的部份（逃跑仍在回合開頭判定，但改成佔一個動作的時間）。
- 遭遇後到第一個動作之間有 1 秒開場延遲，怪物先出現再開打。
- 場與場的間隔從 2 秒改成 5 秒；自動住宿的等待從 5 秒改成 10 秒、倒下後從 15 秒改成 20 秒。
- 冒險結算用每場實際經過的秒數推進時間（不再是回合數 × 0.8）。同樣的離開時間，場數、經驗與掉落會變少；使用者已接受，之後另外調經驗與掉落。
- 冒險頁以「一個動作」為長度的動畫（出手、被打、技能牌、印章發光等）從 0.8 秒改成 0.5 秒。
- 擲骰順序、勝負、傷害、掉落的算法都不變，只改事件的時間。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `battle-pacing`: 一場戰鬥裡每個事件的時間怎麼排（開場延遲、每個動作的長度、哪些事件算一個動作）、場與場的間隔，以及冒險頁照這個節奏播放

### Modified Capabilities

- `inn`: 「Automatic rest」的等待秒數從 5／15 改成 10／20
- `adventure-catch-up`: 「Only the last 30 seconds are reported as events」的情境裡，倒下後住宿的秒數從 15 改成 20
- `adventure-screen`: 「Settling on entry and polling」的輪詢從固定每 10 秒改成距離上一次請求滿 10 秒才送

## Impact

- Domain：backend/EndlessBattle.Domain/Battle/BattleTiming.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs、backend/EndlessBattle.Domain/Battle/BattleOutcome.cs、backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs（backend/EndlessBattle.Domain/Rest/Hotel.cs 只跟著常數變，不改程式）
- Tests：backend/EndlessBattle.Tests/Domain/Battle/ 的 WogBattle 系列測試、backend/EndlessBattle.Tests/Domain/Adventure/ 的結算測試、backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
- frontend：frontend/src/motion/timings.ts、frontend/src/ui/adventure/AdventureStage.tsx、frontend/src/ui/adventure/AdventureStage.css、frontend/src/ui/adventure/useStageMarks.ts 與對應測試
- 文件：docs/superpowers/specs/2026-10-22-wog-remake-rulings.md（逃跑計時那一條補註）
- 不碰：Application、Infrastructure、Api 的程式、資料庫、content、admin；API 的欄位不變，只有 `atSeconds` 的數值變
- 依賴：`adventure-screen` 變更封存之後才實作（前端要改的檔案是它新增的）
