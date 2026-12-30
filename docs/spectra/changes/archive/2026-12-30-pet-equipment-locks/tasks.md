## 1. 個體資料

- [x] 1.1 先在隔離資料庫用 `PetAndEquipmentLocks_DefaultToFalse` 的 SQL 斷言確認原表缺欄。依 design「鎖跟著個體，直接設定目標狀態」新增下一號 Flyway migration，為 character_pets、character_inventory 各加 is_locked。以 docker compose up -d 套用，核對保留舊資料且新舊列都預設未鎖，執行 ./scripts/check-sql.sh。
- [x] 1.2 [after: 1.1] 先以 `LockMapping_ExposesBothColumns` 檢查模型缺少兩個對應，再執行 ./scripts/scaffold-db.sh。核對兩個產生的模型與欄位、預設值相符，後端 dotnet build -warnaserror 通過。只提交產生的結構變更，前後跑既有儲存測試。
- [x] 1.3 [after: 1.2] 先寫 `Protection_RoundTripsPerInstance`，再讓 Pet、InventoryEntry 和儲存層傳遞狀態。用 EndlessBattle.Tests 的 MySQL Testcontainers 測試從新查詢讀回同種寵物、同名裝備與穿戴欄，確認各自保留鎖，改名、培養、穿脫及強化後仍保留原值。對應 Protection survives normal use。

## 2. 先保護所有消耗途徑

- [x] 2.1 [after: 1.3] 先寫 `Absorb_LockedMaterialRefusesWholeBatch` 和 `Release_LockedPetStaysCarried`，再依 design「玩家決定的保護範圍」串起 PetGrowth、PetRules 和 PetService。以 Domain 與 EndlessBattle.Tests 的 Testcontainers API 測試覆蓋未持有、自己、攜帶中、鎖定及滿級的優先序，並驗證鎖定者可當受餵者。對應 Absorbing a pet is refused in four cases、Renaming and releasing pets。
- [x] 2.2 [after: 1.3] 先寫 `SellBatch_OneLockedItemKeepsMoneyAndRows`，再讓 Shop 的單賣和批次檢查拒絕鎖定裝備。以 Domain 和 EndlessBattle.Tests 的 Testcontainers API 測試驗證穿戴中優先、第一個錯誤、重複編號及混批回滾。對應 Selling an item、Selling several items at once。
- [x] 2.3 [after: 1.3] 先寫 `Delivery_SkipsLockedCopiesWithoutFreeingCapacity` 和 `Liberate_LockedLastCopyPreservesSettlement`。依 design「指名消耗與自動扣料分開處理」讓 Delivery 和地區解放只計可用列。以 EndlessBattle.Tests 的 Testcontainers API 測試核對同名扣除順序、世界清單、移動及結算的進度、交付失敗後的星數與物品。對應 The world reports the stars of each area、A liberation mission is completed on the map、Settlement and move responses report the stars of the current area。
- [x] 2.4 [after: 2.3] 先寫 `Complete_LockedCarriedPetDoesNotConsumeSiblingOrItems`，再讓任務板、一般及每日交付、結算摘要分辨 carried 和 locked，先在領域與應用層驗證，回應欄位與產生檔在 3.1 一起發布。用 EndlessBattle.Tests 的 Testcontainers API 測試驗證兩種任務對應的進度、未攜帶與鎖定的不同錯誤、報酬容量與拒絕後無變動。對應 Mission board lists available, active and completed missions、Completing a mission、A regular mission can ask for a pet、Adventure settlements carry the active missions。
- [x] 2.5 [after: 1.3] 先寫 `Synthesis_CanOnlySpendUnlockedCopies`，再統一合成的可用量、預扣空間與實際取料。Domain 與 EndlessBattle.Tests 的 Testcontainers API 測試驗證成功、失敗、複數次數不足、滿包時都不誤扣鎖定品，且仍能以它為強化目標。對應 Synthesizing from a recipe。

## 3. 開放設定與讀取

- [x] 3.1 [after: 2.1, 2.2, 2.4, 2.5] 先寫 `SetLock_RequiresOwnerAndExplicitState` 和 `ConcurrentLockAndSale_OnlyOneCommits`，再依 design「API、資料與失敗」提供兩個設定端點、完整清單與任務鎖定欄位，同步重新產生 OpenAPI 及前端 schema.ts。以 EndlessBattle.Tests 的 Testcontainers API 測試驗證跨帳號、缺參數、非裝備、穿戴中、重送及並行交易，連同前段的舊畫面餵食與出售驗證版本衝突不會重建或誤刪個體。對應 An owner sets an individual lock、Pet listing、Bag contents、Consumption and lock writes cannot race past one another。
- [x] 3.2 [after: 3.1] 先寫 `LockPayload_PreservesExplicitFalse` 和 `MissionPet_SeparatesCarriedFromLocked`。接上前端 client、清單與任務的解析和測試資料。跑 Vitest 的 API 測試及 pnpm typecheck，核對所有清單回應包含布林值，false 不會被省略，缺欄不得當作可消耗。

## 4. 玩家操作

- [x] 4.1 [after: 3.2] 先寫 `PetLock_KeepsDetailsAndPreventsRelease`，再串接獸欄清單、資訊頁與米菈。用 Vitest 驗證同種不同隻、禁止放生但可培養、等待中連按一次、失敗重讀與舊回應不覆蓋新值。對應 Pet list、Pet information、Companion actions use the shared waiting、Keepers speak results。
- [x] 4.2 [after: 4.1] 先寫 `SelectAll_StopsAtCapAcrossFilters` 和 `Feeding_RefreshPrunesNewlyLockedPets`。依 design「全選看整份篩選結果，實際餵食仍須確認」完成餵寵物選取及預覽。Vitest 驗證四種稀有度、隱藏選取、無候選、排序、滿級停選、全不選、取消、重讀及再次確認，僅確認後送一次。對應 Feeding pets to a pet。
- [x] 4.3 [after: 3.2] 先寫 `EquipmentLock_DistinctFromWearability` 和 `BatchSale_ReloadPrunesProtectedRows`。把鎖頭接到背包、身上及換裝清單，套用單賣、手選、全選、失敗重讀與數量重算。以 Vitest 驗證強化品仍須手選、鎖定品不可選、鎖定不影響換裝、清空即關閉確認，重讀失敗可重試。對應 Item card actions、Action results、Batch sale mode、Batch sale confirmation。
- [x] 4.4 [after: 3.2] 先寫 `MissionProgress_LockedPetIsNotReady` 和 `RecipeCount_ExcludesProtectedEquipment`，再讓任務卡、任務明細、莉瑟拒絕對話、冒險任務牌和鐵舖可用量反映伺服器資格。以 Vitest 驗證鎖定提示、進度、交付按鈕、配方清單與明細的數量及可做次數。對應 Missions in hand cards、Mission page、Accept, abandon and complete are answered by Lise、Mission plaque、Recipe lists、Recipe page。

## 5. 驗收與提交前檢查

- [ ] 5.1 [after: 4.2, 4.3, 4.4] 依 design「畫面與可及性」與「驗收」手動走訪手機直式長名、不同螢幕、鍵盤及讀屏操作。核對鎖頭不遮數字、已鎖與穿不上可區分、全選預覽含隱藏列。用兩個頁籤先開確認再從另一頁鎖定，驗證原頁不能誤刪，重新登入仍有鎖。記錄畫面與交易前後資料。核對上述失敗案例都已轉綠，確認主規格尚未直接改寫，執行 spectra validate pet-equipment-locks 及 ./scripts/check.sh，驗收條件為 ./scripts/check.sh exit code 0。
