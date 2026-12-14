## 1. 前置對照（不寫程式）

- [ ] 1.1 確認 `pet-region-eggs` 與 `pet-battle-revamp` 都已封存：`spectra list` 沒有這兩個變更、`docs/spectra/changes/archive/` 有它們。還沒封存就停下回報，不動工。
- [ ] 1.2 拿當時的主規格對這個變更的規格差異：`pets` 的 `Pet listing`、`Fruit menu`、`Feeding a pet` 與 `companions-screen` 的 `Stable`、`Feeding from the fruit trough` 五條 MODIFIED 需求，逐條確認這裡寫的全文包含了主規格現在有的每一項（欄位、拒絕原因、量表），只多出這個變更要加的內容；另外確認 design.md「Context」列的假設（`Pet` 有 `Level`、沒有攻魔防精神；果實加親密度 1／2 且上限 100；登場率與太強的規則已存在；地區蛋道具怎麼指向地點；怪物有稀有度）。有任何出入就列出差異回報主對話，由主對話 `/spectra-ingest` 更新後再繼續。驗證：回報裡逐條寫「一致」或差異。

## 2. 資料表

- [ ] 2.1 [after: 1.2] 新增 migration `V<當時最大號加一>__add_pet_growth_columns.sql`（放 `backend/db/ddl`）：`character_pets` 加 `experience`、`hatch_level`、`potential`、`fruit_physical_damage`、`fruit_magic_damage`、`fruit_health_points`、`fruit_activation`，型別與預設值照 design.md；既有資料 `hatch_level = level`、`potential = 10`。只用 `ALTER TABLE … ADD COLUMN` 與 `UPDATE`。驗證：`./scripts/check-sql.sh` 通過，`docker compose up -d` 後 flyway 套用成功。 對應 design「資料表加欄位，不動現有資料以外的東西」。
- [ ] 2.2 [after: 2.1] 跑 `./scripts/scaffold-db.sh` 重新產生 model（產生檔不手改），Domain 的 `Pet` 加上經驗、孵出等級、潛力與四項果實點數，寵物的 Repository 讀寫這些欄位。先寫失敗測試 `PetRepositoryTests.Saves_and_loads_growth_values`（Testcontainers）：存一隻經驗 300、孵出等級 5、潛力 12、四項點數各不同的寵物，讀回來每個值都相同。

## 3. 果實加成與個性（Domain）

- [ ] 3.1 [after: 2.2] 果實改成累計加成：先寫 `PetCareTests.Feeding_adds_the_fruits_points_to_its_own_bonus`（中級活力 10 → 12，其他三項不變），再寫 `Feeding_never_raises_a_bonus_above_100_points`（99 → 100）與 `Feeding_is_accepted_when_the_bonus_or_intimacy_is_full`；`PetCare.Foods` 每顆帶加成種類、點數與親密度。對應規格 `pet-growth`「Fruits accumulate four bonuses」與 `pets`「Fruit menu」「Feeding a pet」的例表（逐列）。 對應 design「果實加成用「點」累計，一點是 0.1%，每項上限 100 點」。
- [ ] 3.2 [after: 3.1] 個性給固定 100 點：先寫 `PetBonusesTests.Personality_adds_100_points_to_its_bonus`（四種個性逐一、與果實點數相加可到 200），提供「一隻寵物四項加成總點數」的單一入口。對應「Personality gives one fixed bonus」。 對應 design「個性是固定 100 點，疊在果實之上」。
- [ ] 3.3 [after: 3.2] 加成進入寵物的戰鬥數值：先寫失敗測試 `Bonuses_scale_damage_and_health_and_add_activation_points`，用規格「Bonuses change the pet's battle values」兩個情境的數字（200／150／3000 → 210／150／3600；30% ＋ 危急 ＋ 40 點 → 44%），再在 `pet-battle-revamp` 建立寵物戰鬥數值的地方套用；另一條測試證明「太強的寵物」的比較用的是加成後的物理與魔法傷害。

## 4. 等級、經驗與潛力（Domain）

- [ ] 4.1 [after: 2.2] 等級上限：先寫 `PetGrowthTests.Level_cap_is_the_lowest_of_owner_level_hatch_plus_potential_and_200`，逐列用規格「A pet's level cap」的例表。 對應 design「等級上限是主人等級、孵出等級＋潛力、200 三者取最小（Claude 擬的，待使用者確認）」。
- [ ] 4.2 [after: 4.1] 經驗與升級：依序一次一條——`Gaining_a_level_keeps_the_remainder`（Lv 1、1000＋100 → Lv 2、14）、`Several_levels_from_one_gain`（4000 → Lv 3、730）、`A_pet_at_its_cap_gains_nothing`、`Reaching_the_cap_discards_the_rest`、`A_pet_hatched_above_its_owner_keeps_its_level`；所需經驗用 `ExperienceCurve.NextLevelExperienceFor`，並有一條測試逐列對規格的「experience needed」表。
- [ ] 4.3 [after: 4.1] 得到寵物時記下孵出等級並決定潛力：先寫 `Hatched_pet_rolls_potential_in_its_rarity_range`（四種稀有度各用固定亂數取到範圍兩端）與 `Mission_pet_has_potential_20_and_hatch_level_from_the_mission`；孵化與任務獎勵建立寵物的地方都經過同一個建立方法。對應「Potential is rolled when a pet is obtained」。 對應 design「潛力：孵出時依稀有度擲，餵出身地點的蛋 +1，最高 50（Claude 擬的，待使用者確認）」。
- [ ] 4.4 [after: 4.3] 餵蛋培育的規則：先寫 `Cultivating_with_an_egg_of_the_pets_place_raises_potential_by_one`，再逐列寫規格「Cultivating potential with an egg」拒絕例表（順序 `PET_UNKNOWN`、`ITEM_NOT_FOUND`、`POTENTIAL_FULL`、`EGG_MISMATCH`），以及 `A_pet_whose_species_is_met_nowhere_accepts_any_egg`；新代碼 `POTENTIAL_FULL`、`EGG_MISMATCH` 加進 `ErrorCodes`。出身地點用遭遇表查，不存欄位。

## 5. 冒險裡的寵物經驗與事件

- [ ] 5.1 [after: 4.2] 帶著的寵物在打贏的冒險戰鬥得到主角同量的經驗：先寫 `AdventureSimulatorTests.A_carried_pet_gains_the_characters_experience_on_a_win`，再寫 `…_even_when_it_did_not_appear`、`A_lost_fight_gives_the_pet_nothing`、`A_mercenary_fight_gives_the_pet_no_experience`；補算與離線的戰鬥各一條測試證明照算。 對應規格「A carried pet gains experience from won fights」。
- [ ] 5.2 [after: 5.1] 升級出事件：先寫 `A_pet_level_up_adds_one_event_after_the_reward`（Lv 1 → 3 只有一筆，帶名稱與前後等級）與 `No_pet_level_up_event_without_a_level_up`；沒有播放的戰鬥的報告帶寵物名稱與整份報告前後的等級（沒升就沒有），各一條測試。對應「A pet's level-up is reported as a battle event」。

## 6. API

- [ ] 6.1 [after: 3.2, 4.2] `GET /api/pets` 多回養成欄位與背包裡的地區蛋：先寫 API 測試 `PetEndpointsTests.Listing_carries_growth_values`（用規格「Growth values of a pet」的數字，含下一級所需 9024、等級上限 17、加成 140／40、培育地點 3）與 `Listing_carries_the_eggs_in_the_bag`；等級上限與點數由 Domain 算，端點只轉型。 對應規格「Pet listing carries growth values and eggs」與 design「寵物清單一次回齊同伴頁要的東西」。
- [ ] 6.2 [after: 4.4, 6.1] `POST /api/pets/cultivate`：先寫 API 測試 `Cultivating_consumes_one_egg_and_raises_potential`（Testcontainers：潛力 12 → 13、蛋 2 → 1，重新讀取仍是如此），再寫一條拒絕時什麼都沒變的測試（`EGG_MISMATCH`）。
- [ ] 6.3 [after: 5.2] 戰鬥事件的回應帶寵物升級事件，離線與補算的報告帶寵物的等級變化：各一條 API 測試；`dotnet build` 產生 OpenAPI 後跑 `cd frontend && pnpm generate:api`，`schema.ts` 不手改。驗證：`./scripts/check.sh` 的 API 文件與型別檢查通過。

## 7. 戰報（不依賴設計稿）

- [ ] 7.1 [after: 6.3] 戰報多一行寵物升級：先寫 `battleLog.test.ts` 的 `describes a pet level-up as one line under 升級`（`小風 升到 Lv 3！`，排在獎勵與主角升級之後），再實作；事件從 API 轉成 VO 的地方（`frontend/src/api`）補上轉換與測試。對應 `adventure-screen`「Battle log line for a pet's level-up」。

## 8. 同伴頁與離線摘要（依賴 EBO-design 出稿；稿出來並 `/spectra-ingest pet-raising` 之後才做）

- [ ] 8.1 [after: 6.2] 取得 EBO-design 的獸欄新稿（10 隻的排法、養成數值、果實效果的標法、餵蛋區、離線摘要的寵物項目），主對話 ingest 後 design.md 的 Design Source 有版本號、快取路徑與數值表。沒有稿就停在這裡，不猜版面。驗證：design.md 的 Design Source 不再寫「還沒有設計稿」。
- [ ] 8.2 [after: 8.1] 獸欄上限改成 10 並顯示全部寵物：先寫 `PetRulesTests`／`PetServiceTests` 的 `The_tenth_pet_is_kept_and_the_eleventh_is_refused`，前端先寫 `StablePage.test.tsx` 的 `shows all seven pets and three empty places`，再照稿實作。對應 `pets`「Pet listing」與 `companions-screen`「Stable」的「More than three pets」。 對應 design「獸欄上限 10 跟著畫面一起上」。
- [ ] 8.3 [after: 8.2] 選中的寵物顯示等級／上限、經驗條、潛力、四項加成百分比、個性與它的加成、三條量表的新滿格：`frontend/src/game/companions.ts` 先寫純函式的測試（規格「Growth values of the selected pet」「Bars for a pet」的數字），再照稿排版。樣式不寫測試，做完在瀏覽器逐項對稿截圖。
- [ ] 8.4 [after: 8.3] 果實槽顯示新的效果與餵食飄字（滿了的部分不飄）：先寫 `StablePage.test.tsx` 的 `floats the bonus and intimacy gained` 與 `leaves out a part that is already full`。
- [ ] 8.5 [after: 8.3] 餵蛋培育：先寫 `lists the eggs in the bag and cultivates the selected pet`（潛力 12 → 13、蛋 2 → 1）、`disables every egg when potential is full`、`disables an egg of another place`；拒絕時由飼育員說出（`errorText` 補 `POTENTIAL_FULL`、`EGG_MISMATCH` 的文字，用角色口吻）。等待與失敗走共用的管道（照 `companions-screen`「Companion actions use the shared waiting」）。 對應規格「Cultivating potential in the stable」。
- [ ] 8.6 [after: 8.1] 離線摘要顯示寵物升了幾級：照稿與 ingest 後補上的規格實作，先寫對應的元件測試。
- [ ] 8.7 [after: 8.2, 8.3, 8.4, 8.5, 8.6] 實機確認：啟動 API 與前端，在 390×780 看獸欄 10 隻、選取、餵果實的飄字、餵蛋後潛力與蛋數變化、帶寵物打到升級時戰報那一行；每一項截圖，沒有整頁捲動、沒有頁面錯誤。

## 9. 收尾

- [ ] 9.1 [after: 7.1, 8.7] `./scripts/check.sh` exit code 0。
