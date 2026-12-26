## 1. 公開 API

- [x] 1.1 `GET /api/public/info/jobs` 不用 token 回每個職業的基本資料、傷害設定、戰鬥數值權重、暴擊傷害、熟練度各級需求與獎勵（規格 public-game-data「Public job data for the information page」）。先寫失敗測試（`EndlessBattle.Tests/Api`，用 `TestContent/`）：`Info_jobs_are_readable_without_a_token`、`A_job_carries_what_the_page_computes_from`、`Requirements_carry_the_job_name`，再在 Application 加資訊頁職業資料的整理、endpoint 只轉型別（design.md「專屬的公開 API，不擴充 `/api/public/jobs`」）。
- [x] 1.2 [after: 1.1] 同一個回應的 `skills`：職業教的技能照技能頁順序、奧義排最後且 `mastery` 為 true，每級有 `money` 與 `rows`（重用 `SkillSummary.RowsOf`，跟登入後技能頁同一份）。先寫 `Skills_end_with_the_mastery_skill`、`Skill_levels_carry_the_cost_and_the_information_rows`（rows 與技能頁服務對同一招同一級的結果相等）、`The_creation_job_list_is_unchanged`（`/api/public/jobs` 的欄位集合不變），再實作。`dotnet build` 產生 OpenAPI、`cd frontend && pnpm generate:api`；用正式內容量一次回應大小寫在回報裡，超過 500 KB 先回報。

## 2. 路由與外框

- [ ] 2.1 `/info` 底下的網址解析與產生是 `src/game` 的純函式，照 design.md「用網址路徑分頁，不引入路由套件」的表（規格 info-page「The information page is public and addressed by its path」的例子表）。先寫 Vitest：五個網址各解析成什麼、未知路徑與 `/info` 回 `/info/jobs`、產生網址時保留 `?view=growth`，再實作。
- [ ] 2.2 [after: 2.1] `App.tsx` 依路徑分流：`/info` 開頭畫資訊頁，不建立遊戲 phase、不請求角色、不輪詢、不建 Pixi；其他路徑照舊（design.md「資訊頁不進舞台」）。先寫 `App.test.tsx`：開 `/info` 沒有任何需要登入的請求、畫面有「職業」分頁；開 `/` 仍是標題畫面，再實作。
- [ ] 2.3 [after: 2.2] 外框照 design.md 的 Design Source：底圖（白天城鎮全景、模糊、固定）、不透明的上方列（站名、分頁只有職業——design.md「其他分頁先不出現」、「進入遊戲」連到 `/`）、768 換版、手機分頁自己一列；顏色照「顏色用共用色票，樣式用 Tailwind」的表（規格 info-page「The information page has one header and responsive width」、screen-layout「The information page is laid out outside the stage」）。先寫一條測試：資訊頁沒有渲染 `StageFrame`、「進入遊戲」的連結是 `/`；樣式不寫測試，做完用 1280 與 390 對照稿截圖。

## 3. 職業分頁

- [ ] 3.1 [after: 1.2] 資訊頁職業的 client 與 Converter（DTO→VO），以及 `src/game` 的資料整理，都用假資料先寫測試：依階級分組、條件文字（例子表四列）、成長格（`3～5`／單一數字）、主要能力（用 `jobPages.ts` 現有的能力標籤算法，抽成可共用的函式——這一步若要搬動現有函式，單獨以結構性變更 commit、前後測試全綠）、能力計算各列（例子表、係數 1 寫 `× 1`、沒權重不出列、傷害下限與暴擊傷害的寫法）、可轉職／轉職自與其順序、熟練度五格與累計（規格例子的數字）、技能的標籤（奧義／被動／role 列的文字）與每級的數值列、費用列（習得費用／升級費用／奧義寫「習得 熟練度 Lv 5」）。
- [ ] 3.2 [after: 2.3, 3.1] 職業清單（規格 info-page「Job list of the information page」）：階級分區的卡片、簡介｜每級成長切換（`?view=growth`）、男女切換（只在簡介出現、跟明細共用）、成長表（手機左右捲、職業名固定）、讀取中、讀取失敗＋重試；立繪與背景照 design.md「立繪與背景用內容圖，立繪照身體中心對齊」的位移表，圖走 `contentAssets`；讀取狀態照「讀取中與讀取失敗」。先寫測試：兩階的假資料分成兩區、切到每級成長後網址與表格內容、選女之後卡片用女性立繪的鍵、請求失敗顯示「讀取失敗」且按「重試」會再請求一次；再實作。
- [ ] 3.3 [after: 3.2] 職業明細視窗（規格 info-page「Job detail window of the information page」，design.md「明細是蓋在清單上的視窗」）：電腦是視窗（✕、點視窗外關閉）、手機整頁＋標題列；清單隱藏不捲、關閉回到原捲動位置；從明細換職業有 ‹、退回後從最上面開始；上半部固定、下面捲動；內容七段照規格順序；技能等級用資訊頁自己的滑桿（照 design.md，不用 kit 的 `Slider`）、各招等級互不影響。視窗元件寫成之後能裝怪物、道具的內容（寬度由外面給）。先寫測試：開關後網址與清單還在、戰士→騎士→樂手→‹→‹ 的順序與 ‹ 何時出現、拉某一招到 Lv 6 後顯示的列與費用、奧義沒有滑桿並顯示「習得 熟練度 Lv 5」、直接開 `/info/jobs/job-999` 變成 `/info/jobs`；再實作。

## 4. 驗證

- [ ] 4.1 [after: 3.3] 實機對照稿並截圖，1280 與 390（另抽 360、768）：清單、每級成長、劍士／戰士／元素劍士（女）明細；沒有整頁橫向捲動；直接開 `/info/jobs/job-10`、重新整理、瀏覽器上一頁、‹、✕、點視窗外都正確；未登入開 `/info` 沒有 401、沒有建立 canvas；`/` 的遊戲畫面照常。回報沒驗到的項目（真手機的手感一定驗不到）。
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
