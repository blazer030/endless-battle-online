## Why

「戰鬥畫面更新」分五段（使用者 2026-12-23 同意），前三段已封存，這是第四段：任務掛牌。

現在冒險中只有在任務達成那一刻跳一條紅緞帶「任務達成」，其他時候看不到手邊委託的進度，要回城到任務板才知道。使用者 2026-12-13：「有完成任務的提示，我覺得不需要用鍛帶，可以考慮用一個任務的區塊可以下拉看目前進度之類的」，看過稿後：「可以掛牌，不過展開的時候箭頭和框之間有隔線，這個要處理一下就好」（稿已處理）。

## What Changes

- 冒險頁右上角（齒輪下方）多一塊任務掛牌：每張手邊委託一條細條，照進度填色；可以回報的變金色並蓋勾章。沒有手邊委託時不出現。
- 點掛牌往下展開清單：每張委託的標題、進度數字、第一項目標（其餘寫「＋N 項」）、進度條；可以回報的蓋「達成」，要交付的蓋「可交」；每日任務標題前有紅點。再點一次收合。
- 打倒任務目標時掛牌彈一下、旁邊飄「+1」；委託變成可以回報時閃金框。
- **拿掉紅緞帶「任務達成」**。解放任務擊殺打滿時不另做提示（使用者 2026-12-27：「不另做提示」），照舊看地點列的解放提示與戰報；解放任務不進掛牌（使用者 2026-12-23）。
- 後端：冒險的結算回應（`/api/adventure/advance`、`/api/adventure/offline`，以及帶著結算的其他回應）多一份手邊委託的現況，因為現在只有擊殺進度增加時才有事件，只交道具或擊殺已滿的委託在冒險中完全看不到。

## Non-Goals

- 不在冒險頁回報、放棄或接任務；掛牌只顯示，點清單的列沒有動作。
- 解放任務不進掛牌，也不新增它的提示。
- 戰報的任務文字、離開期間彈窗的「任務」段不變。
- 任務板頁（`missions-screen`）與 `/api/missions` 不變。
- 技能特效外觀是第五段，另一個變更。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `missions`: 冒險的結算回應帶手邊委託的現況。
- `adventure-screen`: 新增任務掛牌；戰鬥演出拿掉任務達成的紅緞帶。
- `monster-encounters`: NPC 遭遇的條文不再提任務達成的牌子。

## Impact

- Affected specs: `missions`、`adventure-screen`、`monster-encounters`
- Affected code:
  - Modified:
    - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
    - backend/EndlessBattle.Api/Endpoints/Contracts.cs
    - backend/EndlessBattle.Application/DependencyInjection.cs
    - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
    - backend/openapi/EndlessBattle.Api.json
    - frontend/src/api/schema.ts
    - frontend/src/api/client.ts
    - frontend/src/game/stageModel.ts
    - frontend/src/game/missions.ts
    - frontend/src/motion/timings.ts
    - frontend/src/ui/adventure/AdventureStage.tsx
    - frontend/src/ui/adventure/AdventureStage.css
    - frontend/src/ui/adventure/useStageMarks.ts
    - frontend/src/ui/theme.css
  - New:
    - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
    - frontend/src/game/missionPlaque.ts
    - frontend/src/ui/adventure/MissionPlaque.tsx
    - frontend/src/ui/adventure/MissionPlaque.css
  - Removed: (none)
