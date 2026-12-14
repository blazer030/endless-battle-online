## Why

寵物改版的前兩個變更（`pet-region-eggs` 來源、`pet-battle-revamp` 戰鬥）做完之後，一隻寵物能養的只剩親密度：同一種怪養出來都一樣，孵出來的等級也永遠不變，這個變更補上養成：果實的額外加成、個性、升級，並把獸欄放大到 10 隻。

## What Changes

- 四種果實各自累計一項額外加成，每項最多 +10%：活力→物理傷害、香氣→魔法傷害、甜味→最大 HP、野性→登場率（加的是百分點）。初級每顆 +0.1%、中級 +0.2%（Claude 擬的，使用者 2026-12-14：「可以先這樣」）。親密度滿了之後繼續餵仍有意義。
- 四種個性保留，改成各對應上面一項 +10%：積極→物理傷害、冷酷→魔法傷害、鐵壁→最大 HP、危急→登場率。
- 寵物會升級，但戰鬥不給寵物經驗：升級靠把另一隻寵物餵給牠（使用者 2026-12-14：「戰鬥不算，餵其他的寵物才可以提升經驗值，剛好也可以處理抽到不要的寵物」）。被餵掉的寵物消失、不可復原，值＝100 × 牠的等級 × 稀有度倍率（Common 1、Uncommon 2、Rare 4、Legendary 10）；升下一級需要 100 × 目前等級，多的留著、可以一次連升。公式與數字是 Claude 擬的示意值。等級提高後，戰鬥能力照 `MonsterLevel.AtLevel` 重算。
- 等級上限只有怪物等級上限 200，不看主人的等級（使用者 2026-12-14：「可以慢慢練到200，不用做什麼額外的潛力系統」）。練過頭的寵物由 `pet-battle-revamp` 的「太強叫不出來」擋住。
- 新端點 `POST /api/pets/absorb`（吃的寵物與被餵掉的寵物），新錯誤代碼 `SAME_PET`、`PET_CARRIED`。
- `GET /api/pets` 多回等級、經驗、下一級所需、被餵掉時值多少與果實加成。
- 獸欄上限 3 → 10。
- 同伴頁獸欄改版：放得下 10 隻、顯示新的養成數值、多一個「餵寵物」的操作。**版面依賴 EBO-design 出稿**，出稿後用 `/spectra-ingest` 補進來才做畫面任務。
- 裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）裡沿用 WOG 的寵物養成規則（果實直接加攻、魔、防、精神；能力不得超過主人；最多 3 隻）由這一系列變更取代；其中「果實加能力」「不得超過主人」由 `pet-battle-revamp` 拿掉，這個變更取代的是「最多 3 隻」並新增上面的養成。

## 前置與封存順序

這個變更以 `pet-region-eggs` 與 `pet-battle-revamp` 都已實作並封存為前提，三個的封存順序固定是 `pet-region-eggs` → `pet-battle-revamp` → `pet-raising`。規格差異裡凡是 MODIFIED 的需求，寫的都是三個變更都套用之後的最終全文；封存前要拿當時的主規格重新比對一次（見 tasks 第 1 項）。

## Capabilities

### New Capabilities

- `pet-growth`: 寵物的等級與經驗（餵其他寵物升級），果實加成與個性在戰鬥數值上的作用。

### Modified Capabilities

- `pets`: 寵物清單多回養成欄位與上限 10；新增把一隻寵物餵給另一隻的動作；果實選單改成累計加成；餵食的規則改成累計加成。
- `companions-screen`: 獸欄顯示 10 隻與新的養成數值；果實槽顯示新的效果；新增餵寵物的操作。

## Impact

- Domain：`backend/EndlessBattle.Domain/Pets`（`Pet`、`PetCare`、`PetRules`，新增成長的規則）、`backend/EndlessBattle.Domain/Battle`（果實與個性加成進入寵物的戰鬥數值）
- Application：`backend/EndlessBattle.Application/Pets`
- Infrastructure：`backend/EndlessBattle.Infrastructure/Persistence`（寵物的讀寫；model 由 scaffold 產生）
- Api：`backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs`、`backend/openapi`
- Tests：`backend/EndlessBattle.Tests`
- db：`backend/db/ddl` 新增一支 migration（`character_pets` 加欄位）
- frontend：`frontend/src/game/pets.ts`、`frontend/src/game/companions.ts`、`frontend/src/ui/companions`、`frontend/src/api`
- content：不動；admin：不動
