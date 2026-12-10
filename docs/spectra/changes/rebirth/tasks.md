## 1. 資料表與角色欄位

- [x] 1.1 `characters` 多出七個欄位（`growth_strength`、`growth_intelligence`、`growth_agility`、`growth_spirit`、`growth_max_hp`、`growth_max_sp`、`rebirth_count`，都 `INT NOT NULL DEFAULT 0`），現有角色照「Existing characters get an estimated round growth」的式子填好（設計的「現有角色的本輪成長用一次性換算」）。做法：先對過 scaffold model 裡能力與上限的現有欄位名，再寫 `backend/db/ddl/V000000033__add_character_rebirth_growth.sql`（只用 `ADD COLUMN`）與 `backend/db/dml/V000000034__fill_character_rebirth_growth.sql`（`UPDATE`）→ `docker compose up -d` → `./scripts/scaffold-db.sh`。驗證：`./scripts/check-sql.sh` 通過；在本機資料庫對一個現有角色查這七欄，符合規格的換算例子表。
- [x] 1.2 [after: 1.1] Domain 的 `Character` 帶「本輪成長」六個數字與轉生次數（設計的「另外記「本輪成長」六個數字，不從現有能力回推」「轉生次數存在角色上」），新角色都是 0；repository 讀寫這七欄。先寫失敗測試 `CharacterRepositoryTests.RoundGrowthAndRebirthCount_RoundTrip`（Testcontainers：存一個帶非零成長與次數的角色再讀回，七個值相同），再寫對應。這一項純加欄位、行為不變，其他測試維持全綠。

## 2. 升級累加本輪成長

- [x] 2.1 [after: 1.2] 「Level-ups accumulate the round growth」：每升一級把擲出的四項成長與 HP／SP 上限成長同時加進本輪成長，一次升多級都算；喝能力藥水不動本輪成長。先寫失敗測試 `LevelUpTests.Apply_AddsRolledGrowthToRoundGrowth`、`LevelUpTests.Apply_TwoLevelsAccumulateBoth`，再改 `LevelUp.Apply`；另寫 `ConsumableUseTests.StatPotion_LeavesRoundGrowth`（預期直接通過，確認藥水那條路沒被動到）。

## 3. 轉生規則（Domain）

- [x] 3.1 「Retain percent follows level tiers」與「Rebirth requires level 100」的判定：最低等級 100、三級階梯放在 Domain 一處常數（設計的「保留比例與門檻是 Domain 常數」）。先寫失敗測試 `RebirthRulesTests.RetainPercent_ByLevel`（規格的等級表七列）與 `RebirthRulesTests.Available_FromLevel100`，再實作。
- [x] 3.2 [after: 3.1, 1.2] 「Rebirth keeps a share of the round growth」：六項各自算出保留量（整數算、無條件進位）與轉生後的值，預覽與執行共用這一段。先寫失敗測試 `RebirthRulesTests.Retained_RoundsUp`（進位表七列）、`RebirthRulesTests.Preview_Level180Warrior`（六列例子）、`RebirthRulesTests.Preview_BelowLevel100_RetainsNothing`，再實作。
- [x] 3.3 [after: 3.2] 「Rebirth resets level and experience and refills HP and SP」與「Rebirth changes nothing else」：轉生後等級 1、經驗 0、下一級經驗同新角色、本輪成長歸零、次數 +1，其餘角色欄位不變；HP 補到新上限（含仍生效裝備的加成）、SP 補到新基礎上限（設計的「HP、SP 補滿到轉生後的上限」）；Domain 的轉生本身不碰結算時間與地點。先寫失敗測試 `RebirthTests.Apply_ResetsLevelAndExperience`、`RebirthTests.Apply_ClearsRoundGrowthAndCounts`、`RebirthTests.Apply_SecondRoundKeepsEarlierRetainedInFull`、`RebirthTests.Apply_PotionStatsKeptInFull`、`RebirthTests.Apply_RefillsHealthWithActiveEquipmentOnly`、`RebirthTests.Apply_LeavesJobMoneyAndPlace`、`RebirthTests.Apply_BelowLevel100_Throws`（原因 `LEVEL_TOO_LOW`），一次一條讓它轉綠。

## 4. 服務與 API

- [x] 4.1 [after: 3.3] 「Rebirth preview endpoint」：`GET /api/rebirth` 回等級、門檻、是否可轉、比例、三級階梯與六項的現在／成長／保留／轉生後，不改角色（設計的「預覽與執行各一支 API，執行時後端重算」）。先寫失敗的 Testcontainers API 測試 `RebirthEndpointsTests.Preview_EligibleCharacter`、`RebirthEndpointsTests.Preview_BelowLevel100`、`RebirthEndpointsTests.Preview_RequiresAuthorization`，再寫 Application 的轉生服務與 `RebirthEndpoints`；端點只呼叫服務、不做計算。
- [x] 4.2 [after: 4.1] 「Rebirth endpoint」：`POST /api/rebirth` 成功時回角色、比例與六項保留量並寫入資料庫；Lv 99 回 409 `LEVEL_TOO_LOW`；熟練度、技能、背包、裝備都不變，失效的裝備照現有欄位回報。先寫失敗的 API 測試 `RebirthEndpointsTests.Rebirth_StoresLevelOneCharacter`、`RebirthEndpointsTests.Rebirth_ResponseListsRetainedAmounts`、`RebirthEndpointsTests.Rebirth_BelowLevel100_Conflict`、`RebirthEndpointsTests.Rebirth_PreviewMatchesResult`、`RebirthEndpointsTests.Rebirth_KeepsProficiencySkillsAndBag`、`RebirthEndpointsTests.Rebirth_EquipmentStaysOnButInactive`、`RebirthEndpointsTests.Rebirth_ThenLevelUp_GrowthIsThatLevelOnly`，再實作。
- [x] 4.3 [after: 4.2] 「Rebirth settles the adventure first」（設計的「轉生前先結算冒險，地點不搬」）：`POST /api/rebirth` 先用現有的 `AdventureService.SettleAsync` 結算，再對結算後的角色判定等級並轉生，回應帶 `offline`；結算後不到 Lv 100 時回 `LEVEL_TOO_LOW` 但結算照樣存下；還沒送過第一次冒險請求的角色不結算。先寫失敗的 API 測試（用可控時鐘，比照道具使用先結算的測試）`RebirthEndpointsTests.Rebirth_SettlesElapsedTimeAsOldCharacter`、`RebirthEndpointsTests.Rebirth_SettlementLevelsCountForRetainPercent`、`RebirthEndpointsTests.Rebirth_KeepsSettlementRewards`、`RebirthEndpointsTests.Rebirth_ResponseCarriesOfflineReport`、`RebirthEndpointsTests.Rebirth_NothingToSettle`、`RebirthEndpointsTests.Rebirth_Rejected_StillStoresSettlement`、`RebirthEndpointsTests.Preview_DoesNotSettle`，再實作。
- [x] 4.4 [after: 4.3] OpenAPI `v1` 含兩支端點、欄位是完整的小駝峰名稱，`frontend/src/api/schema.ts` 與文件同步。做法：`dotnet build` 重產 `backend/openapi/EndlessBattle.Api.json`，`cd frontend && pnpm generate:api`。驗證：`./scripts/check.sh` 裡的 API 文件與型別檢查通過；`schema.ts` 有 `RebirthPreviewResponse` 與 `RebirthResponse`。

## 5. 前端資料與模型

- [x] 5.1 [after: 4.4] 前端取得預覽與送出轉生：`src/api` 加轉換（DTO→VO，比照其他 `*Data.ts`），回應的角色寫回 `src/game` 的角色。先寫失敗測試 `rebirthData.test.ts`（預覽與結果各一條，欄位對應正確），再實作。
- [x] 5.2 [after: 5.1] `src/game` 的轉生模型（純 TS）：「Retain percent scale」的標記位置與要強調的門檻（規格表五列）、「Ability rows show now and after rebirth」的六列文字（千分位）、「Below level 100 the oath shows progress to level 100」的進度、完成彈窗的六個「+量」。先寫失敗測試 `rebirth.test.ts`（每張表一條），再實作。
- [x] 5.3 [after: 5.2] 轉生後會新失效的裝備清單（設計的「確認彈窗每次都出，會失效的裝備由前端算」）：用預覽的轉生後四項能力當角色自己的能力，沿用 `src/game` 現有的裝備生效判定，照 武器、頭部、身體、手部、腳部、飾品 排；已經失效的不列。先寫失敗測試 `rebirth.test.ts` 的 `lists equipment that turns inactive after rebirth`、`skips equipment that is already inactive`，再實作。

## 6. 神殿畫面

- [x] 6.1 [after: 5.2] 「Enter and leave the temple from the guild square」：公會前多一張「神殿／轉生」紙籤，按了進神殿並請求預覽；神殿左上「‹ 公會前」回到公會前；其他段落時紙籤不能按。**要等 `town-new-panorama` 變更做完才能開始**（舊全景上沒有神殿）。名牌用城鎮現有的名牌元件，位置照那個變更的名牌表加一筆：圖釘 (1242, 417)、寬 104、屬於公會前（624 高時 left 254、top 344；780 高時 left 233、top 430）。先寫失敗測試 `town.test.ts` 的 `temple sign position`（上面兩組數字）、`TownScreen.test.tsx` 的 `opens the temple from the guild square` 與 `TempleScreen.test.tsx` 的 `back returns to the guild square`，再實作。
- [x] 6.2 [after: 6.1] 「Temple layout follows the stage height」「Oath heading and signature row」「Retain percent scale」「Ability rows show now and after rebirth」「Below level 100 the oath shows progress to level 100」：神殿畫面照 Design Source 表與快取板子排出未達與可轉生兩種狀態；素材（聖堂內景、祭司立繪、星紋誓約紙 `rb-paper-9`、朱印、羽毛筆）用 `tools/assets` 的 `design` 指令放進 `frontend/src/assets/`；用到的新顏色加進 `theme.css` 變數、新時長加進 `timings.ts`。先寫失敗測試 `TempleScreen.test.tsx`：`shows job, level and oath-taker`、`eligible character sees six ability rows`、`below level 100 sees progress and a disabled button`，再實作。版面與樣式不寫測試，用實機確認（見 7.2）。
- [x] 6.3 [after: 6.2] 「Kept items note opens from the info button」：按 info 出現「全部保留」紙條與三行，再按收起，進畫面時是收起的。先寫失敗測試 `TempleScreen.test.tsx` 的 `info button toggles the kept items note`，再實作。
- [x] 6.4 [after: 6.2, 5.3] 「Rebirth is confirmed before it is sent」：按轉生一定先出確認彈窗（正式紙 A、「轉生後回到 Lv 1，」「無法復原。」、有的話列出會失效的裝備、取消／轉生），開著時台詞泡泡藏起來；取消不送請求，確認只送一次。先寫失敗測試 `TempleScreen.test.tsx`：`asks before sending`、`lists equipment that turns inactive`、`cancel sends nothing`，再實作。
- [x] 6.5 [after: 6.4] 「Completion popup」「Priestess lines」與「The offline report of a rebirth is kept for the adventure screen」：回應帶的離線報告交給現有的 `KeptOfflineReport`（拿掉 `levelUp` 再存），神殿不跳離線摘要也不跳升級彈窗；成功後出證書紙的「轉生完成」彈窗（Lv 1、保留 %、六項 +量），按確定後誓約書變成 Lv 1 的未達樣子、祭司換成完成那句並留到離開；未達、可轉生各說各的台詞。先寫失敗測試 `TempleScreen.test.tsx`：`shows the completion popup from the response`、`after confirming shows level 1 and the completion line`、`line follows eligibility`、`keeps the offline report without its level-up`，再實作。
- [x] 6.6 [after: 6.5] 「Temple load and send failures」：預覽讀取失敗出共用的頁內讀取失敗彈窗（關閉回公會前、再試一次重讀）；送出中按鈕顯示等待墨點、重複確認只送一次；送出失敗不跳彈窗、祭司說失敗那句（錯誤色）、數字不動。先寫失敗測試 `TempleScreen.test.tsx`：`load failure offers retry`、`failed rebirth keeps the numbers and speaks the failure line`、`second confirm while sending is ignored`，再實作。

## 7. 收尾

- [x] 7.1 [after: 6.6] 規格的每個情境都有測試或有記錄的排除理由（排除的只有樣式類：「Oath paper shows no seams」與版面位置）。驗證：對照兩份規格的情境清單與測試名稱，列在回報裡。
- [x] 7.2 [after: 6.6] 實機確認並把結果寫在這份 tasks 的最後：本機用 Lv 100 以上與以下的測試角色，在舞台高 780 與 624 各走一次 未達→可轉生→info 紙條→確認（含會失效的裝備）→完成→Lv 1；逐格截圖與快取板子對照；「Oath paper shows no seams」用頁面放大 1.5、1.8、2.0 倍截整張誓約紙，內部沒有貫穿線、邊緣沒有重複色塊；送出失敗用攔截請求的方式看祭司台詞。
- [x] 7.3 [after: 7.1, 7.2] `./scripts/check.sh` exit code 0（背景跑時不接 `; echo`，以 exit code 判斷）。

## 8. 轉生會結束正在進行的住宿（2026-12-10 追加）

- [x] 8.1 「Rebirth ends a rest in progress」（Domain）：`Rebirth.Apply` 多收這次結算的時刻；結算後存的等待是住宿、且 `LastSettledAt` 晚於該時刻時，轉生後 `LastSettledAt` 等於該時刻、`SavedWait` 是 `SavedWait.None`；間隔、已等完的住宿不動；金錢不變。同時改掉 `Rebirth.Apply` 上「不碰結算時間」的註解。一次一個失敗測試（放在現有的 Domain 轉生測試類別）：`rebirth ends a defeated rest`、`rebirth ends a rest while alive`、`rebirth keeps an interval`、`rebirth leaves a finished rest`、`rebirth does not refund the rest fee`，再實作。
- [x] 8.2 [after: 8.1] 「Rebirth endpoint」的等待欄位（Application＋Api）：`RebirthService.RebirthAsync` 把結算時刻（`AdvanceResult.SettledAt`）交給 Domain；回應 `offline` 的 `waitSecondsLeft`、`waitEvent` 照轉生後的角色算（結束住宿時是 0 與 null），事件清單與離開期間報告照結算原樣。Lv 不足被拒時等待不動。Testcontainers 的 API 測試先失敗再實作：`rebirth during a defeated rest reports no wait`（回應 `offline.waitSecondsLeft` 0、沒有 `waitEvent`；重新讀角色沒有存的等待；接著送 `POST /api/adventure/advance` 的回應不再回報那段住宿）、`rejected rebirth keeps the rest`。回應形狀不變，OpenAPI 與 `schema.ts` 重新產生後不該有差異；有差異要回報。
- [x] 8.3 [after: 8.2] 前端：神殿把轉生回應的 `offline` 交給 `onAdventureSettled`，之後進冒險頁會顯示保留的離開期間摘要。讀保留報告與冒險頁進場的流程，確認轉生結束住宿後進冒險頁不會用舊的等待畫出住宿牌子；需要改才改，要改就先在對應的 `src/game` 或畫面測試寫失敗測試。回報讀到的流程與結論（改了什麼或為什麼不用改）。
- [x] 8.4 [after: 8.3] `./scripts/check.sh` exit code 0（背景跑時不接 `; echo`，以 exit code 判斷）。
- [x] 8.5 [after: 8.4] 實機確認（主 session）：本機測試角色戰敗進住宿等待時轉生，完成後進冒險頁，沒有戰敗休息的牌子、直接開下一場；結果補在這份 tasks 最後。

## 實機確認結果（2026-12-10，本機 dev server，Browser 面板在背景、動畫用 `getAnimations().finish()` 跳過）

測試角色：本機既有的 Lv 1 戰士，用 SQL 暫時改成規格的「Lv 180 戰士、5%」數字（力量 498／本輪 448 …），再裝上陶瓷劍（力量 127）與龍頭盔（力量 131）；看完照原值改回、拿掉兩件裝備。

- 舞台高 780：
  - 實量：祭司 171×374 於 (−6, 30)、誓約書 370×552 於 (10, 218)、台詞泡泡 218×104 於 (162, 40)、朱印 70×70 於 (282, 680)（旋轉後外框 77×77 於 (279, 677)，同設計表）。
  - 未達（Lv 1）：「—」、刻度不填色、「Lv 1 / 100」＋進度條、朱印灰階停用、祭司說未達那句。
  - 可轉生：5%、Lv100 門檻紅粗、菱形標記在 20%、六列數字同規格例子、朱印紅色。
  - info 紙條：在保留列下方、寬 212、三行；info 鈕實心；再按收起。
  - 確認：正式紙 A、紅「！」、兩行紅字、「以下裝備會失效」＋陶瓷劍（武器）→龍頭盔（頭部），台詞泡泡藏起來；彈窗 326×316 於 (32, 232)。
  - 送出失敗（攔 `fetch` 讓 `POST /api/rebirth` 失敗）：沒有彈窗、祭司說「祈禱被打斷了……稍後再來一次吧。」、顏色 rgb(154, 36, 22)（`--feedback-failure-text`）、數字不變、朱印可再按。
  - 完成：證書紙「轉生完成／Reborn」、Lv 1、保留 5%、六項 +23／+5／+9／+9／+448／+27；彈窗 326×274 於 (32, 253)。按確定後誓約書變成 Lv 1 的未達樣子、朱印停用、祭司說完成那句。
  - 資料庫：Lv 1、經驗 0、力量 73、智力 27、敏捷 35、精神 44、HP／SP 上限 1,138／695 且補滿、本輪成長歸零、轉生次數＋1；兩件裝備還穿著。
- 舞台高 624：誓約書 370×458 於 (10, 156)、祭司 142×312、朱印外框 (279, 521)；中段六列超出時在紙內捲動（scrollHeight 353／可見 272），整頁不捲；確認彈窗 top 154（設計 158）、完成彈窗 top 175；完成後同 780。
- 「Oath paper shows no seams」：舞台放大 1.5、1.8、2.0 倍（視窗 585×1170、702×1404、780×1560，DPR 2）截整張誓約紙，內部沒有貫穿線、邊緣沒有重複色塊。對照：1.8 倍時暫時拿掉紙色底，四條九宮格細縫就出現，放回後消失。
- 與設計不同處：
  - 確認與完成彈窗寬 326、左右 32（設計板 334、28）：用的是共用 `Popup` 的寬度。
  - 確認彈窗的裝備列沿用共用確認的 44px 列高（含道具圖），所以比設計板高 8px。
- 沒看到的：
  - 跟快取板子逐格並排比對：只比了實量數字與截圖，沒有把板子開起來並排。
  - 讀取失敗彈窗：只有單元測試，沒有在瀏覽器看。
  - 轉生後進冒險頁的離開期間摘要：測試角色的 `last_settled_at` 設成現在，沒有可結算的時間；只有單元測試與既有的 `KeptOfflineReport` 測試。

## 第 8 組實機確認結果（2026-12-10，主 session，本機 dev server，舞台高 780）

測試角色：本機自己註冊的「看圖用」（戰士），用 SQL 設成 Lv 180、HP 1、本輪成長力量 200／HP 上限 3,000、存的等待是戰敗住宿、`last_settled_at` 設在 10 分鐘後；看完沒有改回（現在是轉生後的 Lv 1、轉生次數 1）。

- 轉生前進冒險頁：角色倒地、牌子「倒下了 581／休息後回到 香茅綠地」。
- 神殿：誓約書 5%、力量 215 → 25、HP 3,350 → 500；按朱印出確認彈窗、按「轉生」後出完成彈窗「轉生完成／Reborn、Lv 1、保留 5%、力量 +10、HP +150」。
- 轉生後回城鎮再進冒險頁：沒有住宿牌子，直接遭遇毒蠍並打完，接著是「下一場」倒數；紀錄有一行離開期間摘要（轉生後走回城門口那段時間的 3 場）。
- 資料庫：Lv 1、轉生次數 1、存的等待變成場次間隔（轉生後新打的那幾場留下的）。
- 沒看到的：活著的住宿、間隔、被拒絕的轉生三種情況只有自動測試；舞台高 624 沒看（這次沒有版面變動）。
