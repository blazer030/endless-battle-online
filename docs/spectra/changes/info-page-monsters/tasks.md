## 1. 公開 API

- [ ] 1.1 （結構性，單獨 commit）把 `DropRoller.Roll` 裡算掉落分母的算式抽成 Domain 的公開函式（玩家自己的戰鬥：⌊稀有度 × 0.9⌋，傭兵的倍率參數照舊），`Roll` 改呼叫它；行為不變，前後跑全部後端測試證明（design.md「數字全部由後端算，前端只排版」「回應的形狀」的 `denominator`）。
- [ ] 1.2 [after: 1.1] `GET /api/public/info/monsters` 不用 token 回 `areas`、`places`、`monsters`（規格 public-game-data「Public monster data for the information page」；design.md「回應的形狀」）：只含公開大區（不公開的大區 id 集合是 Application 的常數，目前只有 `restricted`）、沒有遭遇列的怪物不列、地點的 `stars` 與 `drops`、怪物的 `subPlaces`（遭遇列合併）與 `drops`（分母用 1.1 的函式，小於 1 給 1）。資料整理寫在 Application，endpoint 只轉型別。一次一個失敗測試（`EndlessBattle.Tests`，用 `TestContent/` 或測試內建立的內容，不讀正式內容）：`Info_monsters_are_readable_without_a_token`、`Unpublished_areas_are_left_out`、`A_monster_met_nowhere_is_left_out`、`Encounter_rows_are_merged`、`A_monster_met_in_the_whole_place_names_no_sub_place`、`Drop_denominators`（例子表四列）、`Place_drops_are_listed_with_the_place`。
- [ ] 1.3 [after: 1.2] 同一個回應裡怪物的 `stars`：每個星數的等級範圍、最低級與最高級的十項能力（`MonsterLevel.AtLevel`）、經驗（`RewardFormulas.Experience`，含大區與星數倍率）、金錢（`RewardFormulas.Money`）、技能（等級照 `MonsterLevel` 的技能等級規則以最低等級算、`rows` 用 `SkillSummary.RowsOf`）。先寫 `Levels_and_numbers_per_star_level`（例子表兩列的數字）、`Skill_level_follows_the_monsters_level`，再實作；Application 不重寫任何公式。另寫 `Info_jobs_response_is_unchanged`（規格情境「The job data is unchanged」）。做完量正式內容下的回應大小並回報；超過 800 KB 就停下回報，不自行改形狀。
- [ ] 1.4 [after: 1.3] `dotnet build` 產生 OpenAPI、`pnpm generate:api` 產生 `frontend/src/api/schema.ts`（都不手改）；資訊頁怪物的 client 與 Converter（DTO→VO）用假資料先寫測試再實作。

## 2. 網址與分頁

- [ ] 2.1 `src/game/infoPath.ts` 的解析與產生擴充到怪物分頁，照 design.md「網址」的表（規格 info-page「The information page is public and addressed by its path」的兩張例子表）：預設的 `area`、`stars` 不寫進網址。先寫 Vitest（純函式：路徑與查詢字串 → 路由；路由 → 網址），職業的五列原有測試保持通過。
- [ ] 2.2 [after: 1.4, 2.1] 上方列出現第二個分頁「怪物」（規格 info-page「The information page has one header and responsive width」；design.md「讀取、失敗與分頁」）：切分頁加一筆瀏覽紀錄並關掉明細；每個分頁的資料第一次進去才請求、切回來不重抓；需要資料才能判斷的網址修正（不認得的 `area`、`stars`、怪物 id，以及直接開怪物網址時補上 `area`）在資料到了之後用 `replaceState` 做。先寫 Testing Library：`Moving between sections`、`A section's data is requested once`、`Monster addresses`（例子表七列）、`Changing the star level does not add history`。

## 3. 怪物分頁

- [ ] 3.1 [after: 1.4] `src/game` 的怪物資料整理（純 TS，假資料先寫測試）：依大區取地點區塊、搜尋跨大區比對名稱並去掉沒有怪物的地點、等級範圍文字（兩端相同只寫一個）、能力列的 `最低～最高` 與千分位、地點行（`subPlaces` 空與不空）、掉落合併排序與等級限制過濾、機率文字（design.md「機率的寫法」的表；規格「Writing a chance」例子表五列）。
- [ ] 3.2 [after: 2.2, 3.1] 怪物清單（規格 info-page「Monster list of the information page」；design.md「清單」與 Design Source 的數值表）：篩選面板（標題、搜尋框與清除鈕、大區、星數）、地點區塊（戰鬥背景標題列、名稱、等級、分區）、怪物卡片（圖、名稱、等級與屬性、稀有標記）、搜不到的面板、讀取中、讀取失敗＋重試；圖只透過 `contentAssets`（`monsters`、`battlefields`），缺圖用佔位圖；顏色只用色票的 Tailwind 類別。規格每個情境一條 Testing Library 測試，一次一個；樣式不寫測試。
- [ ] 3.3 [after: 3.2] 怪物明細視窗（規格 info-page「Monster detail window of the information page」；design.md「明細視窗」）：沿用 `InfoWindow`（寬 960、手機標題「怪物」）、上半部戰鬥背景與怪物圖固定、名稱與標籤與地點行、技能、能力（星數切換跟清單同一個選擇、會改網址）、掉落（道具圖用 `items`、這次不是按鈕）；開啟不動清單、關閉後焦點回到卡片。規格每個情境一條測試，一次一個。

## 4. 驗證

- [ ] 4.1 [after: 3.3] 實機對照稿（`.spectra/design-cache/info-page-monsters/InfoFit.dc.html` 與 `.design-work/shots/info-mons.png`、`info-detail.png`）並截圖，1280 與 390（另抽 360、768、844×390）：清單、換大區、5 星、搜尋「龍」、搜尋不到、普通怪與稀有怪的明細；直接開明細網址、重新整理、瀏覽器上一頁、✕、點視窗外都正確；沒有整頁橫向捲動；未登入沒有 401；職業分頁照常。抽一隻怪，把明細的數字跟後端對同一隻、同等級算出來的值對一次。回報沒驗到的項目、色票對照表上沒有而自行對應的色碼、正式內容下的回應大小。
- [ ] 4.2 [after: 4.1] `./scripts/check.sh` exit code 0。
