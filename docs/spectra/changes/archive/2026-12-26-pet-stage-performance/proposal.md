## Why

冒險舞台上的寵物還是一張共用剪影：登場前什麼都不顯示、沒有登場動作、挨打時留在原地閃一下、名字和血條掛在一塊名牌上。主角與怪物在「戰鬥畫面更新」第一、二段已經換成各自的戰鬥圖並會照事件換姿勢，寵物是舞台上唯一還沒跟上的。這是五段裡的第三段（使用者 2026-12-26：「原來，那應該要先做這個」）。

## What Changes

- **寵物用自己怪物的戰鬥圖**：`monster-battle-sprites/<petMonsterId>` 左右翻轉朝右、照規則縮小；沒有專屬圖的用通用怪物圖。舞台不再用共用剪影。
- **腳邊只放血條**：不放名字（名字只在戰報）；血條固定在站位，依剩餘比例換三種顏色。現有的寵物名牌拿掉。
- **還沒登場時有虛線空位**：這一場帶了寵物、還沒登場時顯示；倒下後與兩場之間不顯示。
- **寵物的動作**：從上方落下登場、撲擊或施法、跳到主角前面擋怪物的攻擊、怪物一出手才登場時直接落在擋的位置、這回合不動時趴扁變灰、倒下淡出。
- **叫回**：被打倒後由主角技能叫回時，在站位的金色光柱裡長回來，不從上方落下。
- **每場結束就離開**：打贏後往左跳出畫面、剛好接上行進起步；逃跑、膠著立刻離開；主角倒下時原地淡出。
- **怪物撲向寵物**：撲擊停的位置改成對寵物擋的位置。

只動前端。後端的戰鬥事件與 API 都不變（主 session 讀 `WogBattle.cs` 確認登場、不動、倒下、叫回的事件與時間足以分辨每種演出）。

## Non-Goals

- 任務掛牌（第四段）、技能特效外觀（第五段）。
- 寵物的技能名不上舞台、中毒與沉默不另做標示：照現行，只寫戰報。
- 不新增或修改戰鬥事件、不改寵物的戰鬥規則。
- 同伴頁與其他頁面仍用共用剪影，這次只換舞台。
- 樣式（顏色、煙、光柱、汗滴、影子的外觀）只做畫面確認，不寫測試。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `adventure-screen`：寵物在舞台上的圖、站位、血條、空位、各種動作、叫回與離場；怪物撲向寵物的接觸點。

## Impact

- Affected specs：adventure-screen
- Affected code：
  - frontend/src/game/petPose.ts（新增）與測試
  - frontend/src/game/stageModel.ts
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - frontend/src/ui/adventure/useBattleSprite.ts
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/ui/theme.css
