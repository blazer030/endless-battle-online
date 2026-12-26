每一項都是結構性變更（只動測試，產品行為不變），各自單獨 commit、訊息標明 `🧪 test`；改之前與改之後 `dotnet test` 都要綠。共同的完成條件：該項列出的檔案裡，`grep -n 'BackendDirectory, "content"'` 沒有結果（另有說明的除外），而且原本的斷言數字沒有變——只換資料來源。若某條測試拿掉正式內容後就沒有東西可驗（它本來就只是在釘內容），不要硬湊：刪掉並在 commit 訊息說明，同一條規則若沒有其他假資料測試就先補一條。遇到無法判斷屬於「驗規則」還是「釘內容」的測試，停下來回報主 session。

## 1. Domain

- [x] 1.1 `Domain/CharacterFactoryTests` 的 `Create_StartsWithTheJobsStartingHealthAndMana` 與 `Domain/Progression/LevelUpTests` 的 `LevelUp_OneLevelAsAWarrior` 改用測試自己建的職業（帶規格範例的起始值與成長範圍），斷言不變；驗證：`dotnet test --filter-class "*CharacterFactoryTests"`、`--filter-class "*LevelUpTests"` 全綠，兩檔不再載入 `backend/content`
- [x] 1.2 `Domain/Jobs/JobDamageDominantAttackKindTests.DominantAttackKind_OfTheOfficialJobs` 刪除（它釘 14 個職業與六個魔法職業的名稱）；同檔的 Theory 已用自建的 `JobDamage` 驗 `DominantAttackKind`，確認仍綠

## 2. Application

- [x] 2.1 `Application/SkillSummaryTests` 裡用 `RealSkills`／`RealLevel`／`RealRows` 的測試改成在測試裡建出同樣零件的技能等級（用現有的 `Level(...)` 輔助），預期的文字列不變；驗證：`--filter-class "*SkillSummaryTests"` 全綠、檔內沒有 `RealSkills`
- [x] 2.2 `Application/SkillServiceTests` 的 `RealContent`／`RealService` 與七條各自載入正式內容的測試（含 `A_learned_skill_of_the_original_game_stays_in_the_overview_and_can_be_equipped`）改用 `TestContent` 或 `CustomContent` 做的內容，保留每條在驗的規則（學習條件、費用、目前職業不教的已學技能仍可裝）；驗證：`--filter-class "*SkillServiceTests"` 全綠
- [x] 2.3 `Application/JobServiceTests` 用 `FormalContent` 的七處改用假職業（需要的進階條件、熟練度門檻由測試內容提供），拒絕原因的斷言不變；驗證：`--filter-class "*JobServiceTests"` 全綠
- [x] 2.4 `Application/BalanceReportServiceTests` 三條 `ReferenceCharacter_*` 改用 `TestContent` 的職業與地點再用 `with` 調成範例需要的值；`MissionServiceTests.Records_of_removed_missions_are_ignored`、`MercenaryServiceTests.Hire_FGradeFromTheRealCatalogue`、`HonourServiceTests` 的 `RealService` 相關測試改用假內容（已移除的任務＝內容裡沒有那個編號；傭兵與兌換用測試內容裡帶同樣價格與場數的一筆）；驗證：這四個測試類別全綠

## 3. Api

- [x] 3.1 `Api/InventoryEndpointsTests.Obtained_ListsEachDrawnItemInOrder` 與 `Api/HonourResponseTests` 改用假內容裡的道具與兌換（帶斷言需要的分類、孔數、精鍊上限、加成、需求）；驗證：兩個測試類別全綠
- [x] 3.2 `Api/PublicEndpointsTests` 八條把 `Content:Directory` 指到正式內容的測試改用 `TestContent`（缺的進階職業、兩個前一階條件、技能說明補進 `TestContent` 或用 `CustomContent`），仍驗同樣的回應形狀（起始值、成長、教學順序、前置技能、兩個條件都列出），不再斷言正式的職業名與技能名；驗證：`--filter-class "*PublicEndpointsTests"` 全綠
- [x] 3.3 `Api/JobEndpointsTests` 的 `WithOfficialContent` 一組（元素劍士、咒術師的轉職條件）改用假職業表達「需要兩個一階職業」等條件；`Api/SkillEndpointsTests.A_character_who_learned_the_old_poison_loses_it` 改用測試內容：存檔裡有一招內容已沒有的技能，套用同一支 migration 的做法若離不開 `skill-434` 這個編號，就讓測試內容「沒有 skill-434」即可，不需要整份正式內容；驗證：兩個測試類別全綠
- [x] 3.4 `Api/EconomyEndpointsTests.ShopGoods_OfficialShopsSellNoEggsOrCaptureItems` 刪除（它在釘正式內容的結構）。先查內容載入器有沒有「商店商品不能是 PetEgg 或 Capture」的檢查：有就確認已有假資料測試（沒有就補一條「這樣的商店會被拒絕」）；載入器沒有這條檢查就只刪測試，並在回報裡列出，由主 session 決定要不要加進載入器（那是規則變動，不在這次）
- [x] 3.5 `Api/Admin` 的 `AdminContentUpdateTests`、`AdminSkillTests`、`AdminWorldTests`、`AdminMonsterTests`、`AdminItemTests`、`AdminJobTests` 改用 `TestContent` 當 `AdminContentDirectories` 的正式內容來源；斷言裡用到的正式編號、名稱、數值改成測試內容的；驗證：`dotnet test --filter-namespace "*Api.Admin"` 全綠，這六檔沒有 `BackendDirectory, "content"`

## 4. Infrastructure

- [x] 4.1 `Infrastructure/OfficialContentSnapshotTests` 整檔刪除（釘筆數與個別數值）；刪之前確認它涵蓋的「鍵名／列舉值讀得進來」已由 `JsonGameContentTests` 用 `TestContent` 的測試涵蓋，缺的補一條假資料測試
- [x] 4.2 `Infrastructure/RemovedPlaceAndItemFieldsTests.OfficialKeys_StayAsPlainItems` 刪除；`Infrastructure/JsonGameContentTests` 用 `ShippedContentDirectory` 的 17 處逐條處理：只留一條「正式內容通過載入器」（`JsonGameContent.Load` 不丟例外，不斷言任何編號、筆數、名稱、數值），其餘在驗載入器行為的改用假資料（正確的讀得對、錯的會報錯並帶訊息），純釘內容的刪除；驗證：`--filter-class "*JsonGameContentTests"` 全綠，檔內讀正式內容的只剩那一條
- [x] 4.3 `Infrastructure/CodecRoundTrip` 的讀寫往返與 `ContentFileFormatterTests` 的格式檢查改成只跑 `TestContent`（解析器與格式器的正確性用假資料保證）；若 `TestContent` 缺了正式內容才有的寫法而讓往返測試失去涵蓋，把那種寫法補進 `TestContent`，並在回報列出補了哪些

## 5. 收尾

- [x] 5.1 `grep -rn 'BackendDirectory, "content"' backend/EndlessBattle.Tests --include='*.cs'` 的結果只剩 `Content/` 資料夾（另一個變更處理）與 4.2 留下的那一條載入檢查；把清單貼在回報裡
- [x] 5.2 查證 `tools/content-sheet/src/cli.test.ts`、`admin/src` 的測試、`frontend/src/ui/companions/HallPage.test.tsx`、`frontend/src/game/jobTexts.test.ts` 有沒有讀或手抄正式內容，只回報、不修改
- [x] 5.3 `./scripts/check.sh` exit code 0
