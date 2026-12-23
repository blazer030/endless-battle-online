## Why

冒險頁的舞台現在只在戰鬥當下有動作：兩場之間主角站著不動，中間掛一塊「下一場 N」的倒數牌，背景是一張不會動的圖，住宿與倒下只有一塊牌子。使用者 2026-12-13 定了「等那 5 秒就是在移動找怪的感覺」「行進中不用顯示倒數牌」，2026-12-23 說「先把戰鬥畫面做完再處理後面好了」；這是戰鬥畫面五段裡的第二段，第三段（寵物離場接在起步之前）要等這段先做。

## What Changes

- **場間改成行進**：怪物被打倒、膠著、逃跑之後，主角原地踏步、背景往後捲，一直走到下一個遭遇播出才停；進冒險頁或換地點後還沒遇到怪時也在走。
- **背景拆成三層視差**：遠山、中景、地面各自照倍率捲動、左右相接；中央平原用自己的三層，其餘 20 個地點共用通用三層。舞台不再顯示 `battlefields` 的單張水彩背景。
- **BREAKING（規格）拿掉「下一場」倒數牌**：場間、移動後、回到冒險頁時都不再顯示；住宿牌的倒數照舊。等待結束就要求下一批事件的規則不變。
- **下一隻怪物從右邊滑進來**：收到遭遇才進場，0.5 秒衝過站位 10px、0.7 秒退回站定，帶一前一後的傾斜（使用者 2026-12-24 選「快速滑進來」，看過小樣後選丙案；不改後端）。常數放 `frontend/src/motion/timings.ts`。
- **住宿改成一張床**：自動住宿與倒下後的住宿都把主角換成共用的床，上面飄 ZZZ；住宿牌的字與倒數不變。
- **逃跑後鏡頭追過去**：主角跑出左邊後背景往回捲，主角從左邊滑回原位、轉身再往前走。
- **膠著後照常行進**：墨章收掉後怪物淡出，主角起步。
- **前端的場間常數改掉**：`FightIntervalMilliseconds`（2 秒）目前只拿來當膠著墨章與逃跑動畫的長度，跟後端的 5 秒場間無關；改成各自的動畫常數，行進的長短一律以事件為準。

沒有推翻裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）的條目；被取代的是 `battle-pacing` 規格的倒數牌，以及 `adventure-screen` 規格裡逃跑、膠著、住宿與背景的呈現。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `adventure-screen`：舞台背景改成三層視差；新增行進、怪物進場、床與 ZZZ；逃跑、膠著、倒下與住宿的呈現與主角的格改寫。
- `battle-pacing`：拿掉「下一場」倒數牌；移動後與回到冒險頁時的等待只在住宿時顯示牌子。

## Impact

- frontend：`frontend/src/game/`（新增行進的純計算；`stageModel.ts`、`heroPose.ts`、`monsterPose.ts`）、`frontend/src/ui/adventure/`（`AdventureStage.tsx`、`AdventureStage.css`、`AdventureScreen.tsx`、`useStageMarks.ts`）、`frontend/src/render/`（三層背景的查找）、`frontend/src/motion/timings.ts`、`frontend/src/assets/adventure/`（七張新的設計素材）。
- docs：`docs/art/README.md`（`adventure/` 素材表）。
- 不碰：Domain、Application、Infrastructure、Api、Tests、content、db、admin；API 與 OpenAPI 不變。
