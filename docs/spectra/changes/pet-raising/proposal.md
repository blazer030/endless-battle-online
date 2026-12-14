## Why

寵物改版的前兩個變更（`pet-region-eggs` 來源、`pet-battle-revamp` 戰鬥）做完之後，一隻寵物能養的只剩親密度：同一種怪養出來都一樣，孵出來的等級也永遠不變，多出來的蛋沒有用途。這個變更補上養成：果實的額外加成、個性、等級與潛力，並把獸欄放大到 10 隻。

## What Changes

- 四種果實各自累計一項額外加成，每項最多 +10%：活力→物理傷害、香氣→魔法傷害、甜味→最大 HP、野性→登場率（加的是百分點）。初級每顆 +0.1%、中級 +0.2%（Claude 擬的示意值）。親密度滿了之後繼續餵仍有意義。
- 四種個性保留，改成各對應上面一項 +10%：積極→物理傷害、冷酷→魔法傷害、鐵壁→最大 HP、危急→登場率。
- 寵物會升級：帶著牠打贏的戰鬥，牠得到跟主角同量的經驗，升級所需的經驗用主角的同一條曲線（`ExperienceCurve`）。等級提高後，戰鬥能力照 `MonsterLevel.AtLevel` 重算。
- 等級上限三道取最小：主人的等級、孵出時的等級＋潛力、怪物等級上限 200。
- 潛力（Claude 擬的做法，待使用者確認）：每隻寵物一個數值，孵出時依稀有度擲；餵「牠出身地點的蛋」可以提高，每顆 +1，最高 50。
- 新端點 `POST /api/pets/cultivate`（餵蛋培育潛力）；`GET /api/pets` 多回等級、經驗、潛力、果實加成、背包裡的蛋。
- 寵物升級出一筆戰鬥事件，戰報多一行；沒有播放的戰鬥（補算、離線）在報告裡帶寵物升了幾級。離線摘要彈窗怎麼顯示等 EBO-design 出稿。
- 獸欄上限 3 → 10。
- 同伴頁獸欄改版：放得下 10 隻、顯示新的養成數值、餵蛋的操作。**版面依賴 EBO-design 出稿**，出稿後用 `/spectra-ingest` 補進來才做畫面任務。
- 裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）裡沿用 WOG 的寵物養成規則（果實直接加攻、魔、防、精神；能力不得超過主人；最多 3 隻）由這一系列變更取代；其中「果實加能力」「不得超過主人」由 `pet-battle-revamp` 拿掉，這個變更取代的是「最多 3 隻」並新增上面的養成。

## 前置與封存順序

這個變更以 `pet-region-eggs` 與 `pet-battle-revamp` 都已實作並封存為前提，三個的封存順序固定是 `pet-region-eggs` → `pet-battle-revamp` → `pet-raising`。規格差異裡凡是 MODIFIED 的需求，寫的都是三個變更都套用之後的最終全文；封存前要拿當時的主規格重新比對一次（見 tasks 第 1 項）。

## Capabilities

### New Capabilities

- `pet-growth`: 寵物的等級、經驗、潛力與培育，果實加成與個性在戰鬥數值上的作用，寵物升級事件。

### Modified Capabilities

- `pets`: 寵物清單多回養成欄位與上限 10；果實選單改成累計加成；餵食的規則改成累計加成。
- `companions-screen`: 獸欄顯示 10 隻與新的養成數值；果實槽顯示新的效果；新增餵蛋培育。
- `adventure-screen`: 戰報多一種寵物升級的訊息。

## Impact

- Domain：`backend/EndlessBattle.Domain/Pets`（`Pet`、`PetCare`、`PetRules`，新增成長與潛力的規則）、`backend/EndlessBattle.Domain/Adventure`（勝場給寵物經驗）、`backend/EndlessBattle.Domain/Battle`（寵物升級事件、果實與個性加成進入寵物的戰鬥數值）、`backend/EndlessBattle.Domain/ErrorCodes.cs`
- Application：`backend/EndlessBattle.Application/Pets`、`backend/EndlessBattle.Application/Adventure`
- Infrastructure：`backend/EndlessBattle.Infrastructure/Persistence`（寵物的讀寫；model 由 scaffold 產生）
- Api：`backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs`、戰鬥事件的回應型別、`backend/openapi`
- Tests：`backend/EndlessBattle.Tests`
- db：`backend/db/ddl` 新增一支 migration（`character_pets` 加欄位）
- frontend：`frontend/src/game/pets.ts`、`frontend/src/game/companions.ts`、`frontend/src/game/battleLog.ts`、`frontend/src/game/offlineSummary.ts`、`frontend/src/ui/companions`、`frontend/src/api`
- content：不動；admin：不動
