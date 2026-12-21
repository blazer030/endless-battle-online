## 1. 資料表

- [x] 1.1 新增 migration `V<目前最大號加一>__add_pet_growth_columns.sql`（放 `backend/db/ddl`；2026-12-21 最大號是 `V000000040`，動工時以 `ls backend/db/ddl backend/db/dml` 為準）：`character_pets` 加 `experience`、`fruit_physical_damage`、`fruit_magic_damage`、`fruit_health_points`、`fruit_entry`，型別與預設值照 design.md「資料表加欄位，不動現有資料以外的東西」。只用 `ALTER TABLE … ADD COLUMN`。驗證：`./scripts/check-sql.sh` 通過，`docker compose up -d` 後 flyway 套用成功。
- [x] 1.2 [after: 1.1] 跑 `./scripts/scaffold-db.sh` 重新產生 model（產生檔不手改），Domain 的 `Pet` 加上經驗與四項果實點數，寵物的 Repository 讀寫這些欄位。先寫失敗測試 `PetRepositoryTests.Saves_and_loads_growth_values`（Testcontainers）：存一隻經驗 300、四項點數各不同的寵物，讀回來每個值都相同。

## 2. 果實加成與個性（Domain）

- [x] 2.1 [after: 1.2] 果實改成累計加成：先寫 `PetCareTests.Feeding_adds_the_fruits_points_to_its_own_bonus`（中級活力 30 → 32，其他三項不變），再寫 `Feeding_never_raises_a_bonus_above_100_points`（99 → 100）、`Feeding_is_accepted_when_only_one_part_can_rise`（親密 100＋甜味 10；親密 60＋野性 100 兩列）；`PetCare.Foods` 每顆帶加成種類（`PhysicalDamage`／`MagicDamage`／`HealthPoints`／`Entry`）、點數與親密度。對應規格 `pet-growth`「Fruits accumulate four bonuses」與 `pets`「Fruit menu」「Feeding a pet」的情境與例表（逐列）。對應 design「果實加成用「點」累計，一點是 0.1%，每項上限 100 點」。
- [x] 2.2 [after: 2.1] 兩部分都滿時拒絕：`ErrorCodes` 的同伴區加 `NothingToGain`（`NOTHING_TO_GAIN`），`PetCare.CanFeed` 的順序改成 `TOO_SOON` → `NOTHING_TO_GAIN` → `FULL` → `NOT_ENOUGH_MONEY`。先寫 `PetCareTests.Feeding_is_refused_when_neither_part_can_rise`，再把既有的拒絕測試改成逐列對規格 `pets`「Feeding a pet」的「refusals」表（含「飽腹 100 且兩部分都滿 → NOTHING_TO_GAIN」「另一種果實還能加 → FULL」兩列）。對應 design「加成與親密都滿的果實不能餵」。
- [x] 2.3 [after: 2.1] 個性給固定 100 點：先寫 `PetBonusesTests.Personality_adds_100_points_to_its_bonus`（四種個性逐一、與果實點數相加可到 200），提供「一隻寵物四項加成總點數」的單一入口。對應 `pet-growth`「Personality gives one fixed bonus」與 design「個性是固定 100 點，疊在果實之上」。
- [x] 2.4 [after: 2.3] 加成進入寵物的能力：在 `PetAbilities`（親密度比例之後）把 HP、物理傷害、魔法傷害各乘 (1000＋總點數)÷1000、四捨五入。先寫失敗測試 `PetAbilitiesTests.Growth_bonuses_are_applied_after_the_intimacy_ratio`，用規格 `pet-combat`「A pet's abilities come from its species, level and intimacy」新情境的數字（3000／200／150 → 3600／210／150，護甲、四項能力與戰鬥值不變）。再寫一條證明強度係數比較用的是加成後的物理與魔法傷害。對應規格 `pet-growth`「Bonuses change the pet's battle values」與 design「加成怎麼進戰鬥」。
- [x] 2.5 [after: 2.3] 登場加成進入登場率：`PetEntryChance` 的基底改成 20＋2×⌊親密÷10⌋＋登場總點數×0.1，再乘強度係數、再加技能的登場率點數。先寫 `PetEntryChanceTests` 逐列對規格 `pet-combat`「The pet's entry is rolled once a round until it enters」的「entry bonus points」表（五列，含係數 0.5 → 22%、係數 0 → 0%）；既有的登場率測試（含馴獸師默契的技能點數）不改預期值就要通過。對應 design「加成怎麼進戰鬥」。

## 3. 等級與經驗（Domain）

- [x] 3.1 [after: 1.2] 經驗與升級：依序一次一條——`Gaining_a_level_keeps_the_remainder`（Lv 2、150＋100 → Lv 3、50）、`Several_levels_from_one_gain`（Lv 1、0＋1000 → Lv 5、0）、`Reaching_level_200_discards_the_rest`（Lv 199、0＋50000 → Lv 200、0）；所需經驗 `100 × 等級`，有一條測試逐列對規格的「experience needed」表；上限用 `MonsterLevel.MaximumLevel`，不另外寫 200。對應規格 `pet-growth`「Pet levels and the experience they need」與 design「等級上限只有 200，不看主人的等級」。
- [x] 3.2 [after: 3.1] 被餵掉的寵物值多少：先寫 `PetGrowthTests.Worth_is_100_times_level_times_the_rarity_multiplier`，逐列對規格「worth of an absorbed pet」表（稀有度取物種的有效 `rarity`）。對應 design「升級靠餵其他寵物，戰鬥不給經驗」。
- [x] 3.3 [after: 3.2] 餵寵物的規則（Domain，沒有亂數）：先寫 `Absorbing_gives_the_worth_and_removes_the_other_pet`，再依序 `…_is_refused_for_the_same_pet`（`SAME_PET`）、`…_is_refused_when_the_absorbed_pet_is_carried`（`PET_CARRIED`）、`…_is_refused_at_level_200`（`MAX_LEVEL`）、`A_carried_pet_may_absorb`、`A_pet_may_pass_its_owner`；被餵掉那隻的經驗、加成、親密度不帶過來各有斷言。`ErrorCodes` 的同伴區加 `SamePet`、`PetCarried`。對應規格「A pet gains experience only by absorbing another pet」「Absorbing a pet is refused in four cases」。
- [x] 3.4 [after: 3.3] 戰鬥不改寵物的等級與經驗：寫 `AdventureSimulatorTests.A_won_fight_leaves_the_carried_pets_level_and_experience`（Lv 3、50 打贏後不變）。對應情境「Fights give a pet no experience」。

## 4. API

- [x] 4.1 [after: 2.5, 3.2] `GET /api/pets` 多回養成欄位與完整能力：先寫 API 測試 `PetEndpointsTests.Listing_carries_growth_values`（用規格 `pet-growth`「Pet listing carries growth values」情境「Growth values of a pet」的數字：下一級所需 800、最高等級 200、被餵掉的值 1600、魔法傷害加成 140／果實 40）、`Next_level_experience_is_0_at_level_200`，與 `Listing_carries_strength_intelligence_and_battle_ratings`（規格 `pets`「Strength and battle ratings are listed」：力量、智力與八個戰鬥值，取寵物進戰鬥時的值）；果實選單每顆多 `bonus` 與 `points`。數值由 Domain 算，端點只轉型；`activationPercent` 上限改 60。對應 design「寵物清單一次回齊同伴頁要的東西」。
- [x] 4.2 [after: 3.3, 4.1] `POST /api/pets/absorb`（`petId`、`absorbedPetId`）：`PetService` 在同一次儲存裡刪掉被餵掉的寵物並寫回吃的那隻；先寫 API 測試 `Absorbing_returns_the_updated_listing`（清單少一隻、等級與經驗照規格例子），再逐列對規格「refusals」表（拒絕後兩隻都不變），另一條 `PetServiceTests` 用 Testcontainers 證明資料庫裡被餵掉的那一列不見、吃的那一列更新。`dotnet build` 產生 OpenAPI 後跑 `cd frontend && pnpm generate:api`，`schema.ts` 不手改。驗證：`./scripts/check.sh` 的 API 文件與型別檢查通過。對應 design「餵寵物是新端點 `POST /api/pets/absorb`」。
- [ ] 4.3 [after: 4.2] 前端 `frontend/src/api` 的寵物轉換補上新欄位（養成、力量、智力、八個戰鬥值、果實的 `bonus` 與 `points`）與 absorb 呼叫（DTO→VO），`frontend/src/game/pets.ts` 加「吃掉某隻之後的等級與經驗」純函式：先寫測試對規格的例子（Lv 1、0 吃值 1000 → Lv 5、0；Lv 199 吃 50000 → Lv 200、0）。

## 5. 獸欄畫面（照 design.md「Design Source」的稿）

- [ ] 5.1 [after: 4.3] 獸欄上限改成 10、柵欄改成一排十格橫向捲動：後端先寫 `PetRulesTests`／`PetServiceTests` 的 `The_tenth_pet_is_kept_and_the_eleventh_is_refused`（`PetRules.MaxPets` 10）；前端先寫 `StablePage.test.tsx` 的 `shows all seven pets and three empty stalls`、`shows each pet's level on its stall`，再照稿實作柵欄列（滑鼠拖拉捲動、拖拉不算點選；樣式與拖拉手感不寫測試，實機確認）。木台上緣改用獸欄自己的公式，先寫 `frontend/src/game/companions.ts` 純函式的測試逐列對規格「stable counter top」表。對應 `pets`「Pet listing」、`companions-screen`「Stable」「Companions layout follows the stage height」與 design「獸欄上限 10 跟著畫面一起上」。
- [ ] 5.2 [after: 5.1] 選中寵物的資料區：`frontend/src/game/companions.ts` 先寫純函式的測試——經驗條（300／800 → 37.5%、`300 / 800`；Lv 200 → 滿、`MAX`）、登場率條（44 → 44%、`44.0%`）、個性對應的加成文字（四列對規格「personality bonus」表）；再寫 `StablePage.test.tsx` 的 `shows strength and battle ratings from the listing`、`shows no satiety`，照稿排「能力」「戰鬥數值」兩段。動作列固定在木台最下面：攜帶／放回獸欄、餵果實、餵寵物、放生（放生確認照舊在這一列換成確定放生｜取消）。樣式不寫測試，做完在瀏覽器逐項對稿截圖。對應 `companions-screen`「Stable」「Pet actions」。
- [ ] 5.3 [after: 5.2] 餵果實頁：先寫 `StablePage.test.tsx`——`opens the fruit page and returns`、`floats the bonus and intimacy gained`、`leaves out a part that is already full`、`disables a fruit when neither part can rise`、`a full pet is told so and nothing is sent`（飽腹 100 按果實：不送請求、米菈說「小風肚子圓滾滾的，晚點再餵吧。」）、`marks the price when the money is short`；`frontend/src/game/companions.ts` 的 `FULL` 台詞改成帶名字的新句子、補 `NOTHING_TO_GAIN`（走「pet action failed otherwise」那句即可，畫面上那顆本來就停用）。對應 `companions-screen`「Feeding from the fruit trough」「Keepers speak feedback and errors」與 design「吃飽了由米菈說，不停用果實」。
- [ ] 5.4 [after: 5.2] 餵寵物：先寫 `StablePage.test.tsx`——`lists the other pets with their worth and leaves out the selected pet`、`disables the carried pet as a candidate`、`disables feeding a pet when nothing can be fed`（Lv 200；只有一隻；另一隻是攜帶中的）、`previews the level after feeding and sends nothing before confirming`、`removes the fed pet after confirming`（飄 `Lv 13` 或 `經驗 +500`、米菈的兩句台詞）；確認彈窗照稿（正式紙 A＋紅蠟封「！」），不加說明句。拒絕（`SAME_PET`、`PET_CARRIED`、`MAX_LEVEL`）走「pet action failed otherwise」那句。對應 `companions-screen`「Feeding a pet to the selected pet」。
- [ ] 5.5 [after: 5.1, 5.2, 5.3, 5.4] 實機確認：啟動 API 與前端，在 390×624、390×780 看獸欄十格與橫向捲動（含滑鼠拖拉）、選取、資料區兩段、動作列不用捲、餵果實（飄字、滿的部分變暗、兩部分都滿停用、吃飽時米菈說話）、餵寵物（清單、預覽、確認、那隻消失、等級更新）；每一項截圖並逐格記錄實際出現的元素，沒有整頁捲動、沒有頁面錯誤。

## 6. 收尾

- [ ] 6.1 [after: 4.3, 5.5] `./scripts/check.sh` exit code 0。
