## Why

寵物改版的前兩個變更（`pet-region-eggs` 來源、`pet-battle-revamp` 戰鬥）做完之後，一隻寵物能養的只剩親密度：同一種怪養出來都一樣，孵出來的等級也永遠不變，這個變更補上養成：果實的額外加成、個性、升級，並把獸欄放大到 10 隻。

## What Changes

- 四種果實各自累計一項額外加成，每項最多 +10%：活力→物理傷害、香氣→魔法傷害、甜味→最大 HP、野性→登場率（加的是百分點）。初級每顆 +0.1%、中級 +0.2%（Claude 擬的，使用者 2026-12-14：「可以先這樣」）。親密度滿了之後繼續餵仍有意義。
- 四種個性保留，改成各對應上面一項 +10%：積極→物理傷害、冷酷→魔法傷害、鐵壁→最大 HP、危急→登場率。
- 寵物會升級，但戰鬥不給寵物經驗：升級靠把另一隻寵物餵給牠（使用者 2026-12-14：「戰鬥不算，餵其他的寵物才可以提升經驗值，剛好也可以處理抽到不要的寵物」）。被餵掉的寵物消失、不可復原，值＝100 × 牠的等級 × 稀有度倍率（Common 1、Uncommon 2、Rare 4、Legendary 10）；升下一級需要 100 × 目前等級，多的留著、可以一次連升。公式與數字是 Claude 擬的示意值。等級提高後，戰鬥能力照 `MonsterLevel.AtLevel` 重算。
- 等級上限只有怪物等級上限 200，不看主人的等級（使用者 2026-12-14：「可以慢慢練到200，不用做什麼額外的潛力系統」）。練過頭的寵物由 `pet-battle-revamp` 的「太強叫不出來」擋住。
- 新端點 `POST /api/pets/absorb`（吃的寵物與被餵掉的寵物），新錯誤代碼 `SAME_PET`、`PET_CARRIED`。
- 某顆果實對應的加成與親密度都滿了就不能餵，新錯誤代碼 `NOTHING_TO_GAIN`；只滿其中一項仍可餵（使用者 2026-12-21）。
- `GET /api/pets` 多回經驗、下一級所需、被餵掉時值多少與果實加成，並補上力量、智力與八個戰鬥值（獸欄照角色頁分「能力」「戰鬥數值」兩段顯示）；登場率上限 40% → 60%（野性果實與危急個性各 +10 個百分點）。
- 獸欄上限 3 → 10。
- 同伴頁獸欄改版（稿已定，見 design.md「Design Source」）：柵欄改成一排十格橫向捲動；資料區顯示等級、經驗、親密、登場率與「能力」「戰鬥數值」兩段，不再顯示飽腹；動作列固定在最下面，多了「餵果實」（果實改成另一頁，一列一項加成）與「餵寵物」（清單＋確認彈窗）。吃飽時果實不停用，按了由米菈說一句。
- 裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）裡沿用 WOG 的寵物養成規則（果實直接加攻、魔、防、精神；能力不得超過主人；最多 3 隻）由這一系列變更取代；其中「果實加能力」「不得超過主人」由 `pet-battle-revamp` 拿掉，這個變更取代的是「最多 3 隻」並新增上面的養成。

## 前置

`pet-region-eggs`（2026-12-14）、`pet-battle-revamp`（2026-12-15）與 `tier-two-tamer`（2026-12-21）都已封存。規格差異裡的 MODIFIED 需求在 2026-12-21 以當時的主規格重寫過（馴獸師加的登場率點數、`PetEntry`、回場都保留）；動工前若主規格又有變動，用 `/spectra-ingest` 重新對齊。

## Capabilities

### New Capabilities

- `pet-growth`: 寵物的等級與經驗（餵其他寵物升級），果實加成與個性在戰鬥數值上的作用。

### Modified Capabilities

- `pets`: 寵物清單多回完整能力與上限 10；果實選單帶加成種類與點數；餵食累計加成，兩部分都滿時拒絕。
- `pet-combat`: 寵物的能力多一步果實與個性加成；登場率的基底加上登場加成。
- `missions`、`missions-screen`、`region-eggs`、`bag-screen`: 獸欄滿的例子從 3 隻改成 10 隻；任務板「獸欄滿了」的台詞不再寫數字。
- `companions-screen`: 獸欄十格橫向捲動與新的資料區、動作列；果實改成另一頁；新增餵寵物的操作；木台上緣的公式；米菈的新台詞。

## Impact

- Domain：`backend/EndlessBattle.Domain/Pets`（`Pet`、`PetCare`、`PetRules`，新增成長的規則）、`backend/EndlessBattle.Domain/Battle`（果實與個性加成進入寵物的戰鬥數值）
- Application：`backend/EndlessBattle.Application/Pets`
- Infrastructure：`backend/EndlessBattle.Infrastructure/Persistence`（寵物的讀寫；model 由 scaffold 產生）
- Api：`backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs`、`backend/openapi`
- Tests：`backend/EndlessBattle.Tests`
- db：`backend/db/ddl` 新增一支 migration（`character_pets` 加欄位）
- frontend：`frontend/src/game/pets.ts`、`frontend/src/game/companions.ts`、`frontend/src/ui/companions`（`StablePage.tsx`、`CompanionsScreen.css`）、`frontend/src/api`、`frontend/src/ui/theme.css`（稿用到的新色彩變數）
- content：不動；admin：不動
