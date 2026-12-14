## 1. 前置對照（不寫程式）

- [ ] 1.1 確認 `pet-region-eggs` 與 `pet-battle-revamp` 都已封存：`spectra list` 沒有這兩個變更、`docs/spectra/changes/archive/` 有它們。還沒封存就停下回報，不動工。
- [ ] 1.2 拿當時的主規格對這個變更的規格差異：`pets` 的 `Pet listing`、`Fruit menu`、`Feeding a pet` 與 `companions-screen` 的 `Stable`、`Feeding from the fruit trough` 五條 MODIFIED 需求，逐條確認這裡寫的全文包含了主規格現在有的每一項（欄位、拒絕原因、量表），只多出這個變更要加的內容；另外確認 design.md「Context」列的假設（`Pet` 有 `Level`、沒有攻魔防精神；果實加親密度 1／2 且上限 100；登場率與太強的規則已存在）。有任何出入就列出差異回報主對話，由主對話 `/spectra-ingest` 更新後再繼續。驗證：回報裡逐條寫「一致」或差異。

## 2. 資料表

- [ ] 2.1 [after: 1.2] 新增 migration `V<當時最大號加一>__add_pet_growth_columns.sql`（放 `backend/db/ddl`）：`character_pets` 加 `experience`、`fruit_physical_damage`、`fruit_magic_damage`、`fruit_health_points`、`fruit_activation`，型別與預設值照 design.md。只用 `ALTER TABLE … ADD COLUMN`。驗證：`./scripts/check-sql.sh` 通過，`docker compose up -d` 後 flyway 套用成功。 對應 design「資料表加欄位，不動現有資料以外的東西」。
- [ ] 2.2 [after: 2.1] 跑 `./scripts/scaffold-db.sh` 重新產生 model（產生檔不手改），Domain 的 `Pet` 加上經驗與四項果實點數，寵物的 Repository 讀寫這些欄位。先寫失敗測試 `PetRepositoryTests.Saves_and_loads_growth_values`（Testcontainers）：存一隻經驗 300、四項點數各不同的寵物，讀回來每個值都相同。

## 3. 果實加成與個性（Domain）

- [ ] 3.1 [after: 2.2] 果實改成累計加成：先寫 `PetCareTests.Feeding_adds_the_fruits_points_to_its_own_bonus`（中級活力 10 → 12，其他三項不變），再寫 `Feeding_never_raises_a_bonus_above_100_points`（99 → 100）與 `Feeding_is_accepted_when_the_bonus_or_intimacy_is_full`；`PetCare.Foods` 每顆帶加成種類、點數與親密度。對應規格 `pet-growth`「Fruits accumulate four bonuses」與 `pets`「Fruit menu」「Feeding a pet」的例表（逐列）。 對應 design「果實加成用「點」累計，一點是 0.1%，每項上限 100 點」。
- [ ] 3.2 [after: 3.1] 個性給固定 100 點：先寫 `PetBonusesTests.Personality_adds_100_points_to_its_bonus`（四種個性逐一、與果實點數相加可到 200），提供「一隻寵物四項加成總點數」的單一入口。對應「Personality gives one fixed bonus」。 對應 design「個性是固定 100 點，疊在果實之上」。
- [ ] 3.3 [after: 3.2] 加成進入寵物的戰鬥數值：先寫失敗測試 `Bonuses_scale_damage_and_health_and_add_activation_points`，用規格「Bonuses change the pet's battle values」兩個情境的數字（200／150／3000 → 210／150／3600；30% ＋ 危急 ＋ 40 點 → 44%），再在 `pet-battle-revamp` 建立寵物戰鬥數值的地方套用；另一條測試證明「太強的寵物」的比較用的是加成後的物理與魔法傷害。

## 4. 等級與經驗（Domain）

- [ ] 4.1 [after: 2.2] 經驗與升級：依序一次一條——`Gaining_a_level_keeps_the_remainder`（Lv 2、150＋100 → Lv 3、50）、`Several_levels_from_one_gain`（Lv 1、0＋1000 → Lv 5、0）、`Reaching_level_200_discards_the_rest`（Lv 199、0＋50000 → Lv 200、0）；所需經驗 `100 × 等級`，有一條測試逐列對規格的「experience needed」表；上限用 `MonsterLevel.MaximumLevel`，不另外寫 200。對應規格「Pet levels and the experience they need」。 對應 design「等級上限只有 200，不看主人的等級」。
- [ ] 4.2 [after: 4.1] 被餵掉的寵物值多少：先寫 `PetGrowthTests.Worth_is_100_times_level_times_the_rarity_multiplier`，逐列對規格「worth of an absorbed pet」表（稀有度取物種的有效 `rarity`）。對應 design「升級靠餵其他寵物，戰鬥不給經驗」。
- [ ] 4.3 [after: 4.2] 餵寵物的規則（Domain，沒有亂數）：先寫 `Absorbing_gives_the_worth_and_removes_the_other_pet`，再依序 `…_is_refused_for_the_same_pet`（`SAME_PET`）、`…_is_refused_when_the_absorbed_pet_is_carried`（`PET_CARRIED`）、`…_is_refused_at_level_200`（`MAX_LEVEL`）、`A_carried_pet_may_absorb`、`A_pet_may_pass_its_owner`；被餵掉那隻的經驗、加成、親密度不帶過來各有斷言。`ErrorCodes` 的同伴區加 `SamePet`、`PetCarried`。對應規格「A pet gains experience only by absorbing another pet」「Absorbing a pet is refused in four cases」。
- [ ] 4.4 [after: 4.3] 戰鬥不改寵物的等級與經驗：寫 `AdventureSimulatorTests.A_won_fight_leaves_the_carried_pets_level_and_experience`（Lv 3、50 打贏後不變）。對應情境「Fights give a pet no experience」。

## 5. API

- [ ] 5.1 [after: 3.2, 4.2] `GET /api/pets` 多回養成欄位：先寫 API 測試 `PetEndpointsTests.Listing_carries_growth_values`（用規格「Growth values of a pet」的數字：下一級所需 800、最高等級 200、被餵掉的值 1600、加成 140／40）與 `Next_level_experience_is_0_at_level_200`；數值由 Domain 算，端點只轉型。對應規格「Pet listing carries growth values」與 design「寵物清單一次回齊同伴頁要的東西」。
- [ ] 5.2 [after: 4.3, 5.1] `POST /api/pets/absorb`（`petId`、`absorbedPetId`）：`PetService` 在同一次儲存裡刪掉被餵掉的寵物並寫回吃的那隻；先寫 API 測試 `Absorbing_returns_the_updated_listing`（清單少一隻、等級與經驗照規格例子），再逐列對規格「refusals」表（拒絕後兩隻都不變），另一條 `PetServiceTests` 用 Testcontainers 證明資料庫裡被餵掉的那一列不見、吃的那一列更新。`dotnet build` 產生 OpenAPI 後跑 `cd frontend && pnpm generate:api`，`schema.ts` 不手改。驗證：`./scripts/check.sh` 的 API 文件與型別檢查通過。對應 design「餵寵物是新端點 `POST /api/pets/absorb`」。
- [ ] 5.3 [after: 5.2] 前端 `frontend/src/api` 的寵物轉換補上新欄位與 absorb 呼叫（DTO→VO），`frontend/src/game/pets.ts` 加「吃掉某隻之後的等級與經驗」純函式：先寫測試對規格的例子（Lv 1、0 吃值 1000 → Lv 5、0；Lv 199 吃 50000 → Lv 200、0），`errorText` 補 `SAME_PET`、`PET_CARRIED` 的文字。這一項不依賴設計稿。

## 6. 同伴頁（依賴 EBO-design 出稿；稿出來並 `/spectra-ingest pet-raising` 之後才做）

- [ ] 6.1 [after: 5.3] 取得 EBO-design 的獸欄新稿（10 隻的排法、養成數值、果實效果的標法、餵寵物的操作與確認彈窗），主對話 ingest 後 design.md 的 Design Source 有版本號、快取路徑與數值表。沒有稿就停在這裡，不猜版面。驗證：design.md 的 Design Source 不再寫「還沒有設計稿」。
- [ ] 6.2 [after: 6.1] 獸欄上限改成 10 並顯示全部寵物：先寫 `PetRulesTests`／`PetServiceTests` 的 `The_tenth_pet_is_kept_and_the_eleventh_is_refused`，前端先寫 `StablePage.test.tsx` 的 `shows all seven pets and three empty places`，再照稿實作。對應 `pets`「Pet listing」與 `companions-screen`「Stable」的「More than three pets」。 對應 design「獸欄上限 10 跟著畫面一起上」。
- [ ] 6.3 [after: 6.2] 選中的寵物顯示等級、經驗條、四項加成百分比、個性與它的加成、三條量表的新滿格：`frontend/src/game/companions.ts` 先寫純函式的測試（規格「Growth values of the selected pet」「Bars for a pet」的數字），再照稿排版。樣式不寫測試，做完在瀏覽器逐項對稿截圖。
- [ ] 6.4 [after: 6.3] 果實槽顯示新的效果與餵食飄字（滿了的部分不飄）：先寫 `StablePage.test.tsx` 的 `floats the bonus and intimacy gained` 與 `leaves out a part that is already full`。
- [ ] 6.5 [after: 6.3] 餵寵物的操作：照稿與 ingest 後的規格實作；先寫 `StablePage.test.tsx` 的 `previews the level after feeding and sends nothing before confirming`、`disables the carried pet as a candidate`、`removes the fed pet after confirming`，確認彈窗照專案的彈窗紙慣例、不加說明句。對應 `companions-screen`「Feeding a pet to the selected pet」。
- [ ] 6.6 [after: 6.2, 6.3, 6.4, 6.5] 實機確認：啟動 API 與前端，在 390×780 看獸欄 10 隻、選取、餵果實的飄字、餵寵物（預覽、確認、那隻消失、等級更新）；每一項截圖，沒有整頁捲動、沒有頁面錯誤。

## 7. 收尾

- [ ] 7.1 [after: 5.3, 6.6] `./scripts/check.sh` exit code 0。
