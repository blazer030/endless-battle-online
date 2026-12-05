## Why

冒險頁是最後一個還在舊外殼（375×667、分頁式）的畫面。其他八個設施都已經換成 390×624～780 的新比例畫面，只剩「出發」還會打開舊外殼。這個變更照設計稿 AdventureFit v80 把冒險頁換掉，舊外殼整個拿掉；做完之後初版的畫面就全部到位，接下來可以開始調細節。

前置：`adventure-screen-api`（離線結算的 offline 端點、世界清單的怪物、遭遇事件的怪物等級與寵物代擋量）要先完成。

## What Changes

- 城門口「出發」改成從羅盤圓形展開新的冒險頁；左上「城鎮」收回。舊外殼（`AdventureScreen`、底部「冒險／技能」分頁、`WorldPanel`、`SettingsPanel`、`SkillsScreen`、Pixi 對戰舞台）整個移除。
- 畫面由上而下：地點條與設定齒輪、加成圖示列、舞台（主角左、怪物右）、狀態框（名字、職業、等級、金錢、HP／SP／EXP 三條、五格技能列）、戰報（全部／掉落／觸發三個分頁）。
- 戰鬥演出只做示意（使用者 2026-12-04 決定）：所有職業共用一張主角圖、所有怪物共用一張怪物圖，攻擊與被打只有位移、閃色與傷害數字；精靈圖動作之後另外處理。
- 進冒險頁與分頁回到前景時先打 `POST /api/adventure/offline`，離開 10 分鐘以上且有戰鬥才跳「離開期間」摘要彈窗；之後才開始每 10 秒輪詢 advance。
- 地圖改成整頁：大陸分頁、圖釘、地點面板（等級標籤或禁區通行狀態、小地區、會出現的怪物與常見／稀有、「前往」）。
- 冒險設定與技能欄位改成按了就存，沒有「儲存」鈕；等待與失敗用共用的墨點與失敗彈窗，失敗時數值退回。
- 稿子原本沒畫、程式有的狀態全部保留並照新稿呈現：讀取中、連線不穩、升級、倒下與自動住宿、逃跑、膠著、喝恢復道具、寵物出戰與退場、NPC、任務達成、捕捉、掉落、禁區通行倒數與到期。
- 這次不做（使用者 2026-12-05 決定）：技能冷卻數字、戰報的回合數、推薦等級的校正。
- 順手處理延後清單裡冒險頁的項目：移動前送出的輪詢回來時整包丟掉、移動後舞台清空、禁區通行文字搬進 `game/world.ts`、改設定前先把到目前為止的戰鬥播出來、逃跑戰報的角色名稱補測試；戰報兩處句子修正（「你攻擊 史萊姆」多的空白、「逃跑成功」補句號）。
- 沒有推翻裁定彙整的條目。

## Capabilities

### New Capabilities

- `adventure-screen`: 新比例的冒險頁——進出、離線結算與輪詢、舞台與各種戰鬥狀態的呈現、狀態框與技能列、戰報、地圖與移動、冒險設定、技能欄位、離開期間摘要、讀取與錯誤。

### Modified Capabilities

- `town-screen`: 「出發」打開冒險頁而不是舊外殼；舊外殼的條文移除；城鎮不送冒險請求的條文改成對應冒險頁。

## Impact

- Affected specs: `adventure-screen`（新增）、`town-screen`（修改）
- Affected code:
  - New:
    - frontend/src/ui/adventure/（冒險頁、舞台、狀態框、技能列、戰報、地圖、冒險設定、技能欄位、離開期間摘要與各自的測試）
    - frontend/src/game/adventureScreen.ts
    - frontend/src/game/adventureScreen.test.ts
    - frontend/src/game/offlineSummary.ts
    - frontend/src/game/offlineSummary.test.ts
    - frontend/src/assets/adventure/（示意主角圖、示意怪物圖與沿用自設計稿的冒險頁素材）
  - Modified:
    - frontend/src/ui/GameScreen.tsx
    - frontend/src/ui/GameScreen.test.tsx
    - frontend/src/ui/useAdventureLoop.ts
    - frontend/src/ui/useAdventureLoop.test.tsx
    - frontend/src/ui/town/TownBonuses.tsx
    - frontend/src/ui/stage/screenImages.ts
    - frontend/src/ui/theme.css
    - frontend/src/api/client.ts
    - frontend/src/api/adventureData.ts
    - frontend/src/api/adventureData.test.ts
    - frontend/src/api/worldData.ts
    - frontend/src/api/worldData.test.ts
    - frontend/src/game/battleEvents.ts
    - frontend/src/game/battlePlayback.ts
    - frontend/src/game/battleLog.ts
    - frontend/src/game/stageModel.ts
    - frontend/src/game/world.ts
    - frontend/src/game/settings.ts
    - frontend/src/game/skills.ts
    - frontend/src/game/town.ts
    - frontend/src/motion/timings.ts
    - docs/superpowers/specs/2026-10-23-deferred-backlog.md
    - CLAUDE.md
  - Removed:
    - frontend/src/ui/AdventureScreen.tsx
    - frontend/src/ui/AdventureScreen.css
    - frontend/src/ui/AdventureScreen.test.tsx
    - frontend/src/ui/WorldPanel.tsx
    - frontend/src/ui/WorldPanel.css
    - frontend/src/ui/WorldPanel.test.tsx
    - frontend/src/ui/SettingsPanel.tsx
    - frontend/src/ui/SettingsPanel.css
    - frontend/src/ui/SettingsPanel.test.tsx
    - frontend/src/ui/SkillsScreen.tsx
    - frontend/src/ui/SkillsScreen.css
    - frontend/src/ui/SkillsScreen.test.tsx
    - frontend/src/ui/BattleLog.tsx
    - frontend/src/ui/BattleLog.css
    - frontend/src/ui/BattleLog.test.tsx
    - frontend/src/ui/StageErrorBoundary.tsx
    - frontend/src/ui/StageErrorBoundary.test.tsx
    - frontend/src/render/PixiStage.tsx
    - frontend/src/render/StageRenderer.ts
    - frontend/src/render/effects.ts
    - frontend/src/render/effects.test.ts
    - frontend/src/render/stageLayout.ts
- 層與資料夾：只有 frontend（與兩份文件）。不碰 Domain、Application、Infrastructure、Api、content、db、admin；後端的改動都在 `adventure-screen-api`。
