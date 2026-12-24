## 1. 素材與查找（expand）

- [x] 1.1 七張設計素材進 `frontend/src/assets/adventure/`（design「三層背景是設計素材，放 frontend/src/assets/adventure」）：載入 `ebo-assets` skill，用 `pnpm cli design adventure <名稱> <來源圖>` 轉出 `march-generic-far|mid|ground`、`march-central-plain-far|mid|ground`、`rest-bed`（來源檔見 design 的 Design Source 素材表），並在 `docs/art/README.md` 的 `adventure/` 表補上七列。驗證：七個 `.webp` 存在、每張不超過 `design` 指令的上限（指令 exit 0）、`content-manifest.json` 的 `git diff` 為空。 同一項接著做查找：先在 `frontend/src/render/` 寫失敗測試「地點 1 用中央平原三層、地點 2 與 21 用通用三層」（規格 The stage background is three layers that scroll with the march「Which layers a place uses」），再實作 `marchLayers(placeId)`；驗證：`cd frontend && pnpm check` exit 0。

## 2. 行進的純計算（expand）

- [x] 2.1 `frontend/src/game/march.ts` 算出打倒後到遭遇的速度與距離（規格 Marching between fights「From a defeated monster to the next encounter」；design「行進的速度與距離是事件與時間的純函式，放 src/game」）：先寫失敗測試「打倒後 1300 毫秒起步、500 毫秒加速到 64」（表的前五列），讓它通過；再一條「遭遇播出後 500 毫秒減速到停」（後四列）。常數放 `frontend/src/motion/timings.ts`。驗證：`pnpm check` exit 0。
- [x] 2.2 [after: 2.1] 行進走到實際收到遭遇為止、剛進舞台就等速走、住宿取消起步、膠著後 1400 毫秒起步（design「走到實際收到遭遇為止，不照場間秒數排」「住宿結束與剛進頁面」）：照規格 Marching between fights 的「The next encounter arrives late」「A stage with nothing played yet」「A rest cancels the start」「After a timeout」「The hero stands still after a rest」各寫一條失敗測試再實作，一次一條。驗證：`pnpm check` exit 0。
- [x] 2.3 [after: 2.2] 逃跑時速度為負、往回 230.4px 再起步（規格 The view follows an escaping hero「The background during an escape」）：照表寫失敗測試（九列）再實作逃跑的關鍵格；逃跑後已播 `rest` 時不起步（design「逃跑後接住宿時，先演完跑回來再上床」）另寫一條。驗證：`pnpm check` exit 0。
- [x] 2.4 [after: 2.1] 三層位移與行走起伏的純函式：`layerShift` 照規格 The stage background is three layers that scroll with the march「How far each layer has shifted」四列寫失敗測試（含距離為負的一列）再實作；`walkPose` 一條測試「速度 0 時起伏與前傾都是 0、等速時起伏不超過 4、前傾不超過 0.08」。驗證：`pnpm check` exit 0。

## 3. 主角與怪物的姿勢

- [x] 3.1 [after: 2.3] 主角行進時顯示行走格、逃跑照新的時間軸（規格 Hero poses 的 Marching 與 Escape 兩列；The view follows an escaping hero「Where the hero is during an escape」；The hero's shadow leaves with an escaping hero）：在 `heroPose.test.ts` 照「Where the hero is during an escape」六列寫失敗測試（位移、格、朝向），再一條「速度不為 0 時是行走格」，再一條影子「1500 毫秒不顯示、2300 毫秒回到站位」；實作後移除逃跑對 `--adventure-fight-interval-duration` 的依賴。驗證：`pnpm check` exit 0。
- [x] 3.2 [after: 2.1] 怪物收到遭遇後從右緣外衝進來、衝過站位 10px 再退回（規格 The next monster slides in from the right；design「下一隻怪物收到遭遇才進場：衝過頭再退回（丙案）」「進場期間不套「各格不超出 386」的夾限」「每一個播出的遭遇都演進場」）：在 `monsterPose.test.ts` 照「Where the monster is during its entrance」八列寫失敗測試（位移誤差 0.01、傾斜誤差 0.0001），先只做位移讓位移欄通過，再一條測試做傾斜；再照「Another standing place and reach」三列、「Two fights from one response」各一條；再一條「進場的 0.7 秒內位移不被單格夾限改掉、0.7 秒起照舊夾限」。常數放 `timings.ts`（名稱見 design 的 Implementation Contract）。驗證：`pnpm check` exit 0。

## 4. 舞台狀態：床與倒數牌

- [x] 4.1 `stageModel` 有床的狀態（規格 A resting hero is shown as a bed；design「床取代主角與影子，何時換由 src/game 決定」）：在 `stageModel.test.ts`／`heroPose.test.ts` 照五個 scenario 各寫一條失敗測試（自動住宿從事件起、倒下後 1825 毫秒、逃跑後 2600 毫秒、回到住宿中的舞台立刻、遭遇後收掉），一次一條實作；Hero poses「Defeat then rest」的既有斷言改成「倒下格到床出現為止」。驗證：`pnpm check` exit 0。
- [x] 4.2 [after: 4.1] 場間、移動後與回到冒險頁時不再有「下一場」的狀態（規格 The next fight is requested when the wait ends, without a countdown plate；A move keeps the wait in view；The adventure screen resumes a wait it did not see begin；design「倒數牌整個拿掉，等待只剩住宿牌」）：把 `stageModel.test.ts`、`battlePlayback.test.ts`、`AdventureStage.test.tsx`、`AdventureScreen.test.tsx` 裡斷言「下一場」牌的測試改成斷言沒有牌子、住宿時有住宿牌與床（先改測試看它失敗），再讓 `interval` 事件與 `stageAfterMove` 不再設 `nextFight`；「等待結束立刻要求下一批」的既有測試不得改斷言、必須照舊通過。驗證：`pnpm check` exit 0。

## 5. 舞台畫面（migrate）

- [x] 5.1 [after: 1.1, 2.4, 4.2] 舞台畫三層背景並跟著行進捲動、不再取 `battlefields`（規格 The stage background is three layers that scroll with the march；Battle presentation 第一句；design「冒險頁不再顯示 battlefields 單張背景」）：在 `AdventureScreen.test.tsx` 寫失敗測試「地點 1 的舞台有中央平原三層、沒有要求 battlefields 圖」，再實作三層（同一縮放 地面線 ÷ 742、遠山與中景上抬、位移寫 CSS 變數）。位置與捲動的樣子不寫測試。驗證：`pnpm check` exit 0。
- [x] 5.2 [after: 3.1, 3.2, 5.1] 舞台接上行進、怪物進場、膠著與逃跑的新時間（規格 Battle presentation 的 Escape、Timeout、Between fights 三列；Marching between fights）：`useStageMarks`／`AdventureStage` 每播一批事件更新 march 與姿勢，主角起伏與前傾、怪物與名牌和影子的進場位移、怪物的進場傾斜（以腳底為軸，名牌不傾斜）、膠著墨章 1400 毫秒後怪物淡出、逃跑的煙塵三團與怪物隨地面退出。先在 `AdventureStage.test.tsx` 寫失敗測試「膠著事件後 1400 毫秒墨章收掉」再實作，其餘畫面留到實機確認。驗證：`pnpm check` exit 0。
- [x] 5.3 [after: 4.1, 5.2] 住宿時舞台顯示床與 ZZZ、不顯示主角與影子（規格 A resting hero is shown as a bed；Battle presentation 的兩列住宿）：在 `AdventureStage.test.tsx` 寫失敗測試「住宿中有床、沒有主角圖」再實作；床的位置（縮放 0.44、anchor、x 80）、350 毫秒淡入淡出、ZZZ（left 64、地面線上 96、Cinzel 15／19／23、每輪 1800 毫秒）照 design 的 Design Source，顏色只用 `theme.css` 變數，不寫樣式測試。驗證：`pnpm check` exit 0。

## 6. 收尾（contract）

- [x] 6.1 [after: 5.3] 結構性清理，單獨以結構性變更 commit（design「前端的 FightIntervalMilliseconds 拿掉，後端的 5 秒不動」「expand → migrate → contract」）：刪除已沒有引用的 `NextFightPlate`、`StageNextFight`、`FightIntervalMilliseconds`、`NextFightFadeInMilliseconds`、`.adventure-next-fight*` 與 `--adventure-fight-interval-duration`、舞台上的 `battlefields` 取用；NPC 播出後主角停到下一個事件（design「NPC 維持停著到下一個遭遇」）已由 2.1 的減速規則涵蓋，這裡用 `rg` 確認沒有殘留引用。驗證：刪除前後 `pnpm check` 都 exit 0、`rg "FightIntervalMilliseconds|next-fight|nextFight" frontend/src` 沒有結果、後端沒有任何檔案變動。
- [x] 6.2 [after: 6.1] `./scripts/check.sh` exit code 0（前景執行，以 exit code 判斷）。
- [x] 6.3 [after: 6.2] 主 session 實機確認（不是 dev 的工作）：624 與 780 兩種高度，逐格看並截圖——打倒→起步→行進→遭遇減速→怪物滑入→開打、膠著、逃跑（含逃跑後住宿）、倒下→床、自動住宿→住宿結束、NPC、換地點後行進、三層接縫與 624 高時地面層底緣；記錄每格實際出現的元素。驗證：回報裡有各情境的截圖，以及 1001 與 1035 進場時量到的三個時間點（0.5 秒衝過站位約 10px、0.7 秒站定、1.0 秒前靜止）。

## 完成註記（主 session，2026-12-24）

- 4.1：床的時機測試實際寫在 `frontend/src/game/restBed.test.ts`（`restBed.ts` 計算），不在任務列的兩個測試檔。
- 6.1：驗證句的 `rg nextFightAt` 仍會命中，那是傭兵的欄位，與場間倒數無關。
- 6.3：在 Edge（舞台高 780）逐格取樣確認行進、減速、怪物進場、膠著、膠著接住宿、逃跑、逃跑接住宿、倒下換床、寵物與怪物演完致命一擊才離場；624 高度只在瀏覽器窗格看靜態版面。NPC 遭遇、換地點、怪物圖首次載入過慢時的進場沒有實機看（換地點有自動測試）。
- 審查後追加的行為（規格已同步）：膠著或逃跑後接住宿時床與住宿牌延後出現、戰鬥結束收掉寵物、寵物與怪物演完最後一擊才離場、淡出的怪物對輔助技術隱藏、行走時身高起伏、四張背景換成接得起來的版本。
