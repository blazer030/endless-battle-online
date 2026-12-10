## 1. 資料表與角色欄位

- [ ] 1.1 `characters` 多出七個欄位（`growth_strength`、`growth_intelligence`、`growth_agility`、`growth_spirit`、`growth_max_hp`、`growth_max_sp`、`rebirth_count`，都 `INT NOT NULL DEFAULT 0`），現有角色照「Existing characters get an estimated round growth」的式子填好（設計的「現有角色的本輪成長用一次性換算」）。做法：先對過 scaffold model 裡能力與上限的現有欄位名，再寫 `backend/db/ddl/V000000033__add_character_rebirth_growth.sql`（只用 `ADD COLUMN`）與 `backend/db/dml/V000000034__fill_character_rebirth_growth.sql`（`UPDATE`）→ `docker compose up -d` → `./scripts/scaffold-db.sh`。驗證：`./scripts/check-sql.sh` 通過；在本機資料庫對一個現有角色查這七欄，符合規格的換算例子表。
- [ ] 1.2 [after: 1.1] Domain 的 `Character` 帶「本輪成長」六個數字與轉生次數（設計的「另外記「本輪成長」六個數字，不從現有能力回推」「轉生次數存在角色上」），新角色都是 0；repository 讀寫這七欄。先寫失敗測試 `CharacterRepositoryTests.RoundGrowthAndRebirthCount_RoundTrip`（Testcontainers：存一個帶非零成長與次數的角色再讀回，七個值相同），再寫對應。這一項純加欄位、行為不變，其他測試維持全綠。

## 2. 升級累加本輪成長

- [ ] 2.1 [after: 1.2] 「Level-ups accumulate the round growth」：每升一級把擲出的四項成長與 HP／SP 上限成長同時加進本輪成長，一次升多級都算；喝能力藥水不動本輪成長。先寫失敗測試 `LevelUpTests.Apply_AddsRolledGrowthToRoundGrowth`、`LevelUpTests.Apply_TwoLevelsAccumulateBoth`，再改 `LevelUp.Apply`；另寫 `ConsumableUseTests.StatPotion_LeavesRoundGrowth`（預期直接通過，確認藥水那條路沒被動到）。

## 3. 轉生規則（Domain）

- [ ] 3.1 「Retain percent follows level tiers」與「Rebirth requires level 100」的判定：最低等級 100、三級階梯放在 Domain 一處常數（設計的「保留比例與門檻是 Domain 常數」）。先寫失敗測試 `RebirthRulesTests.RetainPercent_ByLevel`（規格的等級表七列）與 `RebirthRulesTests.Available_FromLevel100`，再實作。
- [ ] 3.2 [after: 3.1, 1.2] 「Rebirth keeps a share of the round growth」：六項各自算出保留量（整數算、無條件進位）與轉生後的值，預覽與執行共用這一段。先寫失敗測試 `RebirthRulesTests.Retained_RoundsUp`（進位表七列）、`RebirthRulesTests.Preview_Level180Warrior`（六列例子）、`RebirthRulesTests.Preview_BelowLevel100_RetainsNothing`，再實作。
- [ ] 3.3 [after: 3.2] 「Rebirth resets level and experience and refills HP and SP」與「Rebirth changes nothing else」：轉生後等級 1、經驗 0、下一級經驗同新角色、本輪成長歸零、次數 +1，其餘角色欄位不變；HP 補到新上限（含仍生效裝備的加成）、SP 補到新基礎上限（設計的「HP、SP 補滿到轉生後的上限」「轉生不先結算冒險，也不搬地點」）。先寫失敗測試 `RebirthTests.Apply_ResetsLevelAndExperience`、`RebirthTests.Apply_ClearsRoundGrowthAndCounts`、`RebirthTests.Apply_SecondRoundKeepsEarlierRetainedInFull`、`RebirthTests.Apply_PotionStatsKeptInFull`、`RebirthTests.Apply_RefillsHealthWithActiveEquipmentOnly`、`RebirthTests.Apply_LeavesJobMoneyPlaceAndSettledTime`、`RebirthTests.Apply_BelowLevel100_Throws`（原因 `LEVEL_TOO_LOW`），一次一條讓它轉綠。

## 4. 服務與 API

- [ ] 4.1 [after: 3.3] 「Rebirth preview endpoint」：`GET /api/rebirth` 回等級、門檻、是否可轉、比例、三級階梯與六項的現在／成長／保留／轉生後，不改角色（設計的「預覽與執行各一支 API，執行時後端重算」）。先寫失敗的 Testcontainers API 測試 `RebirthEndpointsTests.Preview_EligibleCharacter`、`RebirthEndpointsTests.Preview_BelowLevel100`、`RebirthEndpointsTests.Preview_RequiresAuthorization`，再寫 Application 的轉生服務與 `RebirthEndpoints`；端點只呼叫服務、不做計算。
- [ ] 4.2 [after: 4.1] 「Rebirth endpoint」：`POST /api/rebirth` 成功時回角色、比例與六項保留量並寫入資料庫；Lv 99 回 409 `LEVEL_TOO_LOW`；熟練度、技能、背包、裝備都不變，失效的裝備照現有欄位回報。先寫失敗的 API 測試 `RebirthEndpointsTests.Rebirth_StoresLevelOneCharacter`、`RebirthEndpointsTests.Rebirth_ResponseListsRetainedAmounts`、`RebirthEndpointsTests.Rebirth_BelowLevel100_Conflict`、`RebirthEndpointsTests.Rebirth_PreviewMatchesResult`、`RebirthEndpointsTests.Rebirth_KeepsProficiencySkillsAndBag`、`RebirthEndpointsTests.Rebirth_EquipmentStaysOnButInactive`、`RebirthEndpointsTests.Rebirth_ThenLevelUp_GrowthIsThatLevelOnly`，再實作。
- [ ] 4.3 [after: 4.2] OpenAPI `v1` 含兩支端點、欄位是完整的小駝峰名稱，`frontend/src/api/schema.ts` 與文件同步。做法：`dotnet build` 重產 `backend/openapi/EndlessBattle.Api.json`，`cd frontend && pnpm generate:api`。驗證：`./scripts/check.sh` 裡的 API 文件與型別檢查通過；`schema.ts` 有 `RebirthPreviewResponse` 與 `RebirthResponse`。

## 5. 前端資料與模型

- [ ] 5.1 [after: 4.3] 前端取得預覽與送出轉生：`src/api` 加轉換（DTO→VO，比照其他 `*Data.ts`），回應的角色寫回 `src/game` 的角色。先寫失敗測試 `rebirthData.test.ts`（預覽與結果各一條，欄位對應正確），再實作。
- [ ] 5.2 [after: 5.1] `src/game` 的轉生模型（純 TS）：「Retain percent scale」的標記位置與要強調的門檻（規格表五列）、「Ability rows show now and after rebirth」的六列文字（千分位）、「Below level 100 the oath shows progress to level 100」的進度、完成彈窗的六個「+量」。先寫失敗測試 `rebirth.test.ts`（每張表一條），再實作。
- [ ] 5.3 [after: 5.2] 轉生後會新失效的裝備清單（設計的「確認彈窗每次都出，會失效的裝備由前端算」）：用預覽的轉生後四項能力當角色自己的能力，沿用 `src/game` 現有的裝備生效判定，照 武器、頭部、身體、手部、腳部、飾品 排；已經失效的不列。先寫失敗測試 `rebirth.test.ts` 的 `lists equipment that turns inactive after rebirth`、`skips equipment that is already inactive`，再實作。

## 6. 神殿畫面

- [ ] 6.1 [after: 5.2] 「Enter and leave the temple from the guild square」：公會前多一張「神殿／轉生」紙籤，按了進神殿並請求預覽；神殿左上「‹ 公會前」回到公會前；其他段落時紙籤不能按。紙籤位置先用快取板子 `.spectra/design-cache/rebirth/RebirthFit.dc.html` 第一格的示意座標（第 7 組換全景時再移）。先寫失敗測試 `TownScreen.test.tsx` 的 `opens the temple from the guild square` 與 `TempleScreen.test.tsx` 的 `back returns to the guild square`，再實作。
- [ ] 6.2 [after: 6.1] 「Temple layout follows the stage height」「Oath heading and signature row」「Retain percent scale」「Ability rows show now and after rebirth」「Below level 100 the oath shows progress to level 100」：神殿畫面照 Design Source 表與快取板子排出未達與可轉生兩種狀態；素材（聖堂內景、祭司立繪、星紋誓約紙 `rb-paper-9`、朱印、羽毛筆）用 `tools/assets` 的 `design` 指令放進 `frontend/src/assets/`；用到的新顏色加進 `theme.css` 變數、新時長加進 `timings.ts`。先寫失敗測試 `TempleScreen.test.tsx`：`shows job, level and oath-taker`、`eligible character sees six ability rows`、`below level 100 sees progress and a disabled button`，再實作。版面與樣式不寫測試，用實機確認（見 8.2）。
- [ ] 6.3 [after: 6.2] 「Kept items note opens from the info button」：按 info 出現「全部保留」紙條與三行，再按收起，進畫面時是收起的。先寫失敗測試 `TempleScreen.test.tsx` 的 `info button toggles the kept items note`，再實作。
- [ ] 6.4 [after: 6.2, 5.3] 「Rebirth is confirmed before it is sent」：按轉生一定先出確認彈窗（正式紙 A、「轉生後回到 Lv 1，」「無法復原。」、有的話列出會失效的裝備、取消／轉生），開著時台詞泡泡藏起來；取消不送請求，確認只送一次。先寫失敗測試 `TempleScreen.test.tsx`：`asks before sending`、`lists equipment that turns inactive`、`cancel sends nothing`，再實作。
- [ ] 6.5 [after: 6.4] 「Completion popup」與「Priestess lines」：成功後出證書紙的「轉生完成」彈窗（Lv 1、保留 %、六項 +量），按確定後誓約書變成 Lv 1 的未達樣子、祭司換成完成那句並留到離開；未達、可轉生各說各的台詞。先寫失敗測試 `TempleScreen.test.tsx`：`shows the completion popup from the response`、`after confirming shows level 1 and the completion line`、`line follows eligibility`，再實作。
- [ ] 6.6 [after: 6.5] 「Temple load and send failures」：預覽讀取失敗出共用的頁內讀取失敗彈窗（關閉回公會前、再試一次重讀）；送出中按鈕顯示等待墨點、重複確認只送一次；送出失敗不跳彈窗、祭司說失敗那句（錯誤色）、數字不動。先寫失敗測試 `TempleScreen.test.tsx`：`load failure offers retry`、`failed rebirth keeps the numbers and speaks the failure line`、`second confirm while sending is ignored`，再實作。

## 7. 城鎮換新全景（等設計數值，之前不能開始）

- [ ] 7.1 [after: 6.1] 城鎮改用新的三段全景（四個時段）、各段停點與所有紙籤位置照 EBO-design 的數值表，神殿紙籤移到定稿位置，鐵舖的入口移到市集。**這一項要先用 `/spectra-ingest` 把數值表補進 design 的 Design Source 與 `town-screen` 的差異規格，並在這裡改寫成具體的測試與驗證後才能動工**；數值沒到之前不要猜。驗證（ingest 後細化）：`town.test.ts` 的停點例子表照新數值、`TownScreen.test.tsx` 各設施在正確的段落可以進入、780 與 624 實機截圖與板子對照。

## 8. 收尾

- [ ] 8.1 [after: 6.6] 規格的每個情境都有測試或有記錄的排除理由（排除的只有樣式類：「Oath paper shows no seams」與版面位置）。驗證：對照兩份規格的情境清單與測試名稱，列在回報裡。
- [ ] 8.2 [after: 6.6] 實機確認並把結果寫在這份 tasks 的最後：本機用 Lv 100 以上與以下的測試角色，在舞台高 780 與 624 各走一次 未達→可轉生→info 紙條→確認（含會失效的裝備）→完成→Lv 1；逐格截圖與快取板子對照；「Oath paper shows no seams」用頁面放大 1.5、1.8、2.0 倍截整張誓約紙，內部沒有貫穿線、邊緣沒有重複色塊；送出失敗用攔截請求的方式看祭司台詞。
- [ ] 8.3 [after: 8.1, 8.2] `./scripts/check.sh` exit code 0（背景跑時不接 `; echo`，以 exit code 判斷）。
