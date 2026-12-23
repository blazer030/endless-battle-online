## 1. 工具量出每格的左伸與右伸（expand）

- [x] 1.1 `layOutSpriteSheet` 量出每格的 `[左伸, 右伸]`：先在 `tools/assets/src/spriteSheet.test.ts` 寫失敗測試「量出每格的左伸與右伸」（規格 Battle sprite sheets「Measured numbers」的五格：[20, 20]、[40, 30]、[25, 25]、[15, 10]、[45, 45]；另一條「整格透明是 [0, 0]、沒跨過中線是負數」），再實作；回傳的格子資料同時保留 `rightReach`（值不變）。驗證：`cd tools/assets && pnpm check` exit 0。
- [x] 1.2 [after: 1.1] `import` 與 `design --frames` 把 `frameReach` 寫進清單與通用圖 `.json`，`--dry-run` 印出 `frameReach`：先在 `cli.test.ts`、`design.test.ts` 各寫一條失敗測試（寫出的 `sprite` 有 `frameReach` 且長度等於 `frames`；職業圖 12 組），再實作；此階段仍寫 `rightReach`。驗證：`pnpm check` exit 0。
- [x] 1.3 [after: 1.1] 拒收條件改用每格右伸：測試「沒有任何一格的右伸大於 0 時拒收、清單不變」（含剛好等於 0 的邊界）先失敗再實作；`idleHeight` 的拒收不變。驗證：`pnpm check` exit 0。

## 2. 補量指令 remeasure

- [x] 2.1 `Storage` 能讀回 originals 的物件：先在 `r2Storage.test.ts` 與測試用的假 storage 寫失敗測試「讀回放進去的位元組、不存在時回報讀不到」，再加 `get`。結構上只是加介面方法，行為測試在 2.2。驗證：`pnpm check` exit 0。
- [x] 2.2 [after: 1.1, 2.1] （design「既有圖用補量指令，不重新匯入」）`remeasure <類別> <鍵>` 重量一筆、只改清單的 `sprite`：照規格 Re-measuring uploaded battle sprite sheets「One entry is re-measured」寫失敗測試（`frameReach` 五組、保留 `hover` 與 `idleHeight`、`file` 與 `original` 不變、沒有任何上傳），再實作；職業圖的 6×2 排版要能照 `columns` 切格。驗證：`pnpm check` exit 0。
- [x] 2.3 [after: 2.2] `remeasure <類別>` 處理整個類別、`--dry-run` 只印不寫：規格「A whole category」「Dry run」各一條失敗測試再實作。驗證：`pnpm check` exit 0。
- [x] 2.4 [after: 2.3] 拒絕的情況：規格「Refused re-measures」四列逐列一條測試（非戰鬥圖類別、鍵不存在、讀不到 original、尺寸不符），每條都斷言 exit 非 0、印出原因、清單內容與執行前相同（整批不寫）。驗證：`pnpm check` exit 0。

## 3. 前端接受新欄位（expand）

- [x] 3.1 [after: 1.2] `SpriteSheet` 型別與查找帶出 `frameReach`（結構性：加欄位，尚未使用；`rightReach` 保留）；`isCompleteSprite` 接受有 `frameReach` 的 `sprite`：先在 `frontend/src/render/contentAssets.test.ts` 寫失敗測試（規格 Content manifest「A sprite without per-frame reach is incomplete」前五列裡「合格」那一列，與 Battle sprite lookup 回傳 `frameReach`），再實作；此階段沒有 `frameReach` 的舊資料仍算完整，讓清單在補量前後都能過。驗證：`cd frontend && pnpm check` exit 0。

## 4. 補量既有的圖（migrate）

- [x] 4.1 [after: 2.4, 3.1] 清單 69 筆戰鬥圖都有 `frameReach`：跑 `pnpm cli remeasure monster-battle-sprites` 與 `pnpm cli remeasure job-battle-sprites`（需要 `.env.r2`；金鑰檔不印內容）。驗證：寫一次性的檢查（不 commit）確認每筆 `max(右伸)` 等於原本的 `rightReach`、`idleHeight` 不變，`git diff` 裡 `file` 與 `original` 沒有任何一筆改變；任何不一致就停下回報，不手改清單。
- [x] 4.2 [after: 1.2] 兩張通用戰鬥圖的 `.json` 有 `frameReach`（規格 Generic battle sprites）：用 `design adventure generic-monster-battle-sprite … --frames …` 與 `generic-job-battle-sprite … --frames … --drink …` 重新產生（來源條在 `.design-work/`）。驗證：`.json` 有 5 組與 12 組、其餘欄位不變，`.webp` 的 `git diff` 沒有變動或只有位元組相同的重寫；來源條找不到就停下回報，不手寫數字。
- [x] 4.3 [after: 4.1] 用清單實際數字核對設計：算出 43 隻怪物的站位 min(304, 386 − 0.5 × max(待機右伸, 施法右伸)) 與每格的左移量，確認只有 1033、1035、1043 不是 304，並把三隻的實際站位、1030 與 1033 倒下的左移量回報主 session（design.md 的 Open Questions）。驗證：回報裡有這五個數字與它們和 292／287／298／41／37 的差。

## 5. 站位與單格夾限（行為）

- [x] 5.1 [after: 4.1, 4.2] 主角站 104、怪物站 min(304, 386 − 0.5 × max(待機右伸, 施法右伸))、名牌左緣＝站位 − 74：把 `frontend/src/game/battleSprites.test.ts` 的站位例子改成規格 Large and hovering monsters keep clear of the edge and the name plate「Where a monster stands, where its plate sits and where its skill name goes」六列（design「怪物平常站位只看待機與施法兩格」）與 Battle sprites on the stage「Where a frame is drawn」兩列（先失敗），再改 `monsterPlacement` 與站位常數（design「清單欄位 frameReach：每格一組左伸與右伸」的右伸）；`heroSkillNameX` 這一步先改成固定 110（主角站位＋6）。驗證：`pnpm check` exit 0。
- [x] 5.2 [after: 5.1] 怪物每一格的中心不超過 386 − 0.5 × 那一格的右伸、影子中心＝min(站位, 同一個上限)：在 `battleSprites.test.ts` 照規格 Large and hovering monsters keep clear of the edge and the name plate「A frame too wide for the standing place moves left only while it is shown」九列寫失敗測試（design「太寬的格只在那一格往左移，算在 src/game」「影子的位置」）（格中心與影子中心），實作純函式；再在 `monsterPose.test.ts` 加「倒下格太寬時姿勢的 dx 是夾限後的值、待機時是 0」先失敗，讓 `monsterPose` 套用。驗證：`pnpm check` exit 0。
- [x] 5.3 [after: 5.2] 舞台上影子用算出來的位置、名牌留在平常站位：`AdventureStage` 把影子位置經 CSS 變數交給樣式（樣式與位置不寫測試）。驗證：`pnpm check` exit 0；畫面在第 8 組實機確認。
- [x] 5.4 [after: 5.1] 怪物撲擊的接觸點照新站位：`monsterPose.test.ts` 照規格 Monster poses「Where a lunge meets the hero」三列（−134、−122、−117）先失敗再讓它通過（接觸點公式不變，預期只需更新受站位影響的既有斷言；若既有測試寫死舊位移，一併改成新值）。驗證：`pnpm check` exit 0。
- [x] 5.5 [after: 5.1] 主角衝刺距離＝怪物站位 − 主角站位 − 92，偶數下多 8：`heroPose.test.ts` 照規格 Hero poses「How far the hero dashes」三列寫失敗測試，再讓 `heroPose` 收怪物站位（或中心距）並改 `reach`；呼叫端從怪物的格子資料算站位傳入。驗證：`pnpm check` exit 0。

## 6. 技能名、升級字、寵物位置

- [x] 6.1 [after: 5.1] 主角技能名中心 x 110；怪物技能名中心 x＝min(站位, 301〔四字〕／292〔五字以上〕)：`battleSprites.test.ts` 照規格 Skill names over the caster「Where the skill names are centred」八列寫失敗測試，再實作（字數用 `[...name].length`）；`monsterPlacement` 不再回傳跟怪物讓位的主角技能名位置，`AdventureStage` 改用新的值。驗證：`pnpm check` exit 0。
- [x] 6.2 [after: 5.1] 升級字中心在主角站位 − 28（x 76）、寵物剪影腳底中心 x 44、寵物名牌不動；喝藥綠字、施法光圈、床維持跟主角的相對位置（確認它們都用 `--adventure-hero-x`，寫死的才改）。樣式位置不寫測試；`AdventureStage.test.tsx` 若有斷言 x 52／124 的既有測試，改成規格 Battle presentation 的新數字。驗證：`pnpm check` exit 0；畫面在第 8 組實機確認。

## 7. 拿掉 rightReach（contract）

- [x] 7.1 [after: 5.5, 6.1] 工具不再寫 `rightReach`、`remeasure` 會移除它：先改 `spriteSheet.test.ts`、`cli.test.ts`、補量測試成「寫出的 `sprite` 沒有 `rightReach`」（先失敗），再實作；重跑兩個類別的 `remeasure` 與通用圖 `.json`，清單與 `.json` 不再有 `rightReach`。驗證：`grep -c rightReach frontend/src/assets/content-manifest.json frontend/src/assets/adventure/*.json` 都是 0。
- [x] 7.2 [after: 7.1] 前端的完整性檢查要求 `frameReach`、拒絕 `rightReach`：`contentAssets.test.ts` 照規格 Content manifest「A sprite without per-frame reach is incomplete」六列（先失敗），再改 `isCompleteSprite`；`SpriteSheet` 型別與查找拿掉 `rightReach`。驗證：`grep -rn rightReach frontend/src tools/assets/src` 沒有結果；`pnpm check`（frontend 與 tools/assets）exit 0。

## 8. 文件與驗收

- [x] 8.1 [after: 7.1] `docs/art/README.md` 的格子資料說明改成 `frameReach`（每格 `[左伸, 右伸]`、單位、用途）並加上 `remeasure` 指令；CLAUDE.md 的指令清單要加 `remeasure`，由主 session 改，dev 在回報裡提醒。驗證：內容審閱——README 沒有留下 `rightReach`，指令範例能照抄執行。
- [x] 8.2 [after: 7.2, 8.1, 5.3, 6.2] `./scripts/check.sh` exit code 0（背景執行時不接 `; echo`，以通知的 exit code 為準）。
- [x] 8.3 [after: 8.2] 主 session 實機確認（dev 不做）：舞台高 624 與 780；一般怪物、1033、1035、1043、1030 的待機、撲擊、受擊、倒下逐格截圖，確認沒有任何一格超出右緣、名牌不跟單格左移、影子位置自然；主角四字技能名在主角頭上；怪物四字與五字技能名不出右緣；升級字；帶寵物時剪影在主角後面（有寵物的帳號才看）。1035、1033、1030 的撲擊與倒下截圖傳給使用者與 EBO-design。驗證：截圖與逐格紀錄。

## 9. 審查後的修正（2026-12-23）

變更註記：7.2 的驗證「搜尋 `rightReach` 沒有結果」與規格（清單有這個欄位就不合格）矛盾，留在拒絕檢查與其測試、`remeasure` 測試舊資料裡的字樣是必要的；清單與通用圖的 `.json` 已沒有這個欄位。

- [x] 9.1 夾限算進姿勢的橫向放大（Requirement: Large and hovering monsters keep clear of the edge and the name plate；design「畫出來的格中心」一節 2026-12-23 的修改）：`clampMonsterFrame` 多收 `scaleX`，格中心 ≤ 386 − 0.5 × 右伸 × scaleX；影子照規格不變（只看右伸）。先寫失敗的 vitest（規格「A stretched pose and a stand-off stay inside the stage」三列的蓄力欄），再實作。驗證：測試通過，既有夾限九列仍綠。
- [x] 9.2 膠著時怪物的後退量由 `src/game` 算（同一 Requirement 的 stand-off 句）：後退＝min(12, max(0, 386 − 站位 − 0.5 × 待機格右伸))，畫面用算出來的值取代 CSS 固定的 12px；主角的 −10 不變。先寫失敗的 vitest（同一情境三列的後退欄），再實作。驗證：測試通過。
- [x] 9.3 通用戰鬥圖的格子資料有測試把關：`contentAssets.test.ts` 用與清單相同的完整性規則（`isCompleteSprite` 那一套）檢查兩張通用圖的 `.json`（含 `frameReach` 組數等於格數），並把 `contentAssets.ts` 裡說「由 validateManifest 檢查」的註解改成符合事實。驗證：把通用圖 `.json` 的 `frameReach` 暫時刪一組時這條測試會紅（驗完還原）。
- [x] 9.4 小修：`frontend/vite-plugins/slimContentManifest.test.ts` 的測試資料改用 `frameReach`；`AdventureStage.css` 寵物註解的「x 52」改成 44；`remeasure` 讀取或解圖失敗的訊息帶上是哪一筆（先寫失敗測試：`get` 丟例外時清單不變、訊息含鍵）。驗證：`pnpm check`（frontend、tools/assets）exit 0。
- [x] 9.5 [after: 9.1, 9.2, 9.3, 9.4] `./scripts/check.sh` exit code 0。

