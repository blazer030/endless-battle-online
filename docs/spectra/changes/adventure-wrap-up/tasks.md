## 1. 掉落提示在前端合併同種道具、主角影子跟著逃跑狀態

- [x] 1.1 （規格「Drops of one reward are shown without overlapping」）同一次獎勵的掉落依道具合併、數量相加，提示帶名稱、數量與序號；舞台上數量 1 只顯示名稱、大於 1 顯示「名稱 ×N」，被丟棄的不顯示。驗證：`stageModel` 的測試（鐵礦石、鐵礦石、毒蜂的針 → 「鐵礦石 ×2」「毒蜂的針」；單件；有丟棄的）與 `AdventureStage` 的測試（畫面文字）通過。
- [ ] 1.2 [after: 1.1] 各筆掉落提示的位置由序號決定，同時在畫面上的相鄰兩筆文字框不重疊，別筆消失時不跳位（不用 `nth-child`）。樣式不寫測試；驗證：實機在舞台 1.1 倍（視窗寬 430）下用假事件播三種道具的獎勵，逐格記錄每筆的 `getBoundingClientRect` 沒有交疊並截圖。
- [x] 1.3 （規格「The hero's shadow leaves with an escaping hero」）逃跑播出時主角影子帶逃跑狀態並淡出，下一場遭遇、住宿、NPC 時恢復。驗證：`AdventureStage` 的測試（逃跑後影子有逃跑狀態、之後的遭遇沒有）通過；淡出效果實機看。

## 2. 等待的原因存在角色上、offline 與 advance 的回應也回等待

- [x] 2.1 新增 migration `V000000026__add_character_adventure_wait.sql`（只加可為空的欄位，欄位以 `RestEvent`、`IntervalEvent` 與前端住宿牌實際用到的資料為準），套用後用 `./scripts/scaffold-db.sh` 重新產生 model，Domain 的角色帶「存下來的等待」。驗證：`./scripts/check-sql.sh` 通過、既有後端測試全綠。
- [x] 2.2 [after: 2.1] 結算推進 `LastSettledAt` 時一併存整段結算最後的等待（含不在回報事件裡的），沒有經過時間的結算不改；Domain 能把存下來的資料還原成等待事件，讀不出來時當成沒有。驗證：新增 Domain 與 `AdventureService` 的測試——倒下後住宿、戰鬥間隔、2 小時結算的最後等待不在回報事件裡、等待中再結算不改、空值還原成沒有。
- [x] 2.3 [after: 2.2] `POST /api/adventure/advance` 與 `POST /api/adventure/offline` 的回應帶 `waitSecondsLeft` 與 `waitEvent`（這次有就用這次的、沒有用存下來的、剩 0 秒為 null）；移動在這次沒有新等待時回存下來的等待。驗證：API 測試涵蓋規格 battle-pacing「The wait in progress is remembered and reported on every settlement」的六個情境；OpenAPI 文件與 `frontend/src/api/schema.ts` 重新產生。
- [x] 2.4 [after: 2.3] 冒險頁收到沒有事件、還有剩餘秒數的回應（進場、回到前景、輪詢）時顯示對應的牌並從剩餘秒數倒數、最低 1，倒下後住宿顯示倒下的主角，秒數走完立刻送 advance；有事件的回應照舊播放。驗證：`AdvanceVo` 轉換的測試、`useAdventureLoop`／`AdventureScreen` 的測試涵蓋規格「The adventure screen resumes a wait it did not see begin」的三個情境。

## 3. 使用道具的回應帶離開期間的報告，前端保留到進冒險頁

- [ ] 3.1 [after: 2.3] （規格「Using an item reports the adventure it settled」）使用前先結算的道具，`POST /api/inventory/use` 的回應 `offline` 帶跟 `POST /api/adventure/offline` 同一份計算、同一組 DTO 的報告與結算摘要；不先結算的道具為 null；角色狀態的結果與原本相同。驗證：新增測試（離開 2 小時喝密藥 → 7200 秒與場數；只給道具的箱子 → null；剛結算過 → 沒有戰鬥）通過，`item-use` 既有測試不改斷言照樣通過；OpenAPI 與 `schema.ts` 重新產生。
- [ ] 3.2 [after: 3.1] `src/game/` 有一個保存離開期間報告的純 TS 狀態：只收符合摘要條件的（沿用冒險頁現有的判斷函式），已有一份時只在新的離開時間較長才換，取出後清空。驗證：該模組的單元測試（符合才收、40 秒不收、較長才換、取出後清空）。
- [ ] 3.3 [after: 3.2, 2.4] 背包使用道具成功後把回應的報告交給保存狀態；冒險頁進場時先顯示保存的那份、這次進場的結算也符合時在關掉後接著顯示；顯示過就清掉；登出清掉；那段戰鬥不上舞台。驗證：`BagScreen` 與 `AdventureScreen`／`GameScreen` 的測試涵蓋規格「An offline report from using an item is shown on entering the adventure」的三個情境與登出。

## 4. 驗收

- [ ] 4.1 [after: 1.2, 1.3, 2.4, 3.3] 實機確認四個情境並截圖或記錄：三種道具的掉落不重疊（430 寬）；逃跑後沒有主角影子；倒下後回城鎮再進冒險頁，顯示倒下的主角與接續倒數的住宿牌；把測試角色的結算時間往前調 2 小時（或等同手法）後先在背包用密藥、再進冒險頁，跳出一次「離開期間」摘要。用完 `preview_stop`。
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` exit 0（背景跑、不同時開 api 預覽、後面不接其他指令）。
