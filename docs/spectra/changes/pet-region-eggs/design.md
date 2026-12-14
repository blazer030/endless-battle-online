## Context

寵物改版拆成三個變更，三份提案要對得上：

1. `pet-region-eggs`（這份）：只換來源。寵物能力模型**暫時不變**，沿用現有 `PetCapture.NewPet` 的寫法（Attack／Magic／Defense 各 rand(1,10)×倍率、個性 rand(1,4)），現有寵物不清，獸欄上限維持 3。
2. `pet-battle-revamp`：寵物改成「物種＋等級＋親密度」，能力＝原怪物在該等級的能力×比例，新的一回合流程，清掉現有寵物，孵出的等級改看遭遇列的等級區間，任務送的寵物改成真正的等級。
3. `pet-raising`：果實加成、個性、等級提升與潛力、獸欄 10 隻、同伴頁改版。

使用者的原話（2026-12-14）：

- 「1，我覺得可以先不動，也還有地區怪物的重新規劃要做吧，現在我印象只做好第一大區」（寵物血量不加上限）
- 「2，可以先維持交指定種類」
- 「3，移掉那幾種補捉器，補給欄原本就還是能放藥水，所以影響不大，相關的任務也都先移除」
- 「4，可以看難度指定一個大概的等級就好」
- 「不過這樣說起來，培育也可以考慮增加潛力的培育，同一種怪可以提升等級」
- 「另外就是，地區寵物蛋能孵出的怪我也想做些限制，有些怪是遇的到但孵不出來的這種感覺／因為我想讓後面可能會有一些類似 npc 的角色，會有比較多技能，掉落物比較好」
- 「可以拆幾個變更，不過方案都先寫好」

先前已定（2026-12-12）：不再有捕捉，寵物只從地區蛋來；在哪個地區打就只掉那個地區的蛋，孵出來的也只會是那個地區的怪；越稀有越難孵到；勳章所的兌換先不要。

現況（2026-12-14 開檔確認）：

- 捕捉：`PetCapture.Roll` 在勝場、沒帶寵物、補給欄是捕捉道具時擲（1/40 損壞、12% 捕到），由 `AdventureSimulator` 在掉落之後呼叫；`AdventureCompanions.Capture`、`AdventureRun.Captured`、`AdvanceSummary` 的捕捉數、`CaptureEvent`、離線報告 `OfflineCapture`、API 的 `petsCaptured` 與 `captured`、前端的捕捉緞帶與戰報都跟著它。
- 道具：`ConsumableKind.Capture` 有三個（`item-258` 捕捉器、`item-1837` 強力捕捉器在 1 級商店；`item-2236` 魔法捕捉器由 `honour-135` 兌換）。`ConsumableKind.PetEgg` 只有 `pet-egg`（倍率 280，由 `honour-pet-egg` 兌換）。這四個道具沒有被任何掉落、配方、任務引用。
- 孵化：`ConsumableUse.Hatch` 從**所有** `MissionId` 為 null 的怪平均抽一隻，寵物已滿回 `PETS_FULL`、不擲骰、不扣蛋。
- 掉落：`DropRoller.Roll` 對每一項擲 rand(1, ⌊dropRarity×0.9⌋)，擲到 1 才掉；冒險把怪物掉落與地點掉落接在一起擲，傭兵也擲地點掉落（分母再乘傭兵係數）。`world.json` 21 個地點目前都沒有 `drops`。
- 怪物：458 隻，103 隻有 `missionId`（76 隻任務怪、27 隻 NPC）；其餘 355 隻裡 354 隻各在一個地點有遭遇列，`monster-192` 不死小白只在全域清單（`placeId` 0）。全部遭遇列都是 Lv1–1。
- 存檔：背包畫面與冒險都用 `IGameContent.GetItem`，道具不在內容裡會丟例外。先例 `V000000023__replace_bag_items_with_ticket.sql` 在移除道具時用 migration 處理存檔。補給欄的道具本身是 `character_inventory` 的一列，`character_equipment` 只存指向它的 `inventory_id`。沒有勳章兌換紀錄的資料表。
- 任務：29 個一般任務有 `deliverPet`、2 個每日任務（`mission-223`、`mission-225`）有 `dailyPets`（59 種與 66 種）。每日交寵物的報酬 `dailyRewards` 是五種勳章（`item-1304`～`item-1307`、`item-2222`），**沒有捕獸網**；整份 `missions.json` 也沒有任何任務拿捕捉器當獎勵。

## Goals / Non-Goals

**Goals:**

- 寵物只能從地區蛋與任務獎勵取得；捕捉不留任何程式、內容、事件或畫面。
- 怪物可以標稀有度與「遇得到但孵不出來」，這次只建欄位與預設值，不重標內容。
- 移除後舊存檔照樣能開背包、能冒險。

**Non-Goals:**

- 寵物的能力模型、戰鬥、餵食、獸欄上限（維持 3）、馴獸師技能、同伴頁改版：在 `pet-battle-revamp` 與 `pet-raising`。
- 平衡報告納入寵物；怪物與地區的重新規劃（遭遇等級、數值照舊）。
- 手動把任何怪標成 Rare、Legendary 或不可孵：等地區重新規劃時再標。
- 新的畫面或版面：這次沒有任何需要新版面的地方，不依賴 EBO-design。地區蛋的圖示用道具佔位圖，不排產圖。
- 勳章所提供任何取得寵物的兌換。
- `MonsterFrequency`（世界清單上的「常見／稀有」，由出現率推導）不改名、不併進稀有度；它描述多常遇到，稀有度描述多難孵到。
- `PetCapture`、`CapturedPet` 不改名：`pet-battle-revamp` 會整個換掉，這次只刪 `Roll`、`CaptureState`、`CaptureRoll`。

## Decisions

### 稀有度與可否孵化是怪物內容的可選欄位

`monsters.json` 多 `rarity` 與 `hatchable`，都可省略。省略時稀有度由 `encounterRate` 推（0 是 Common、其他 Uncommon），可孵與否由 `missionId` 推（有就不可孵）。有 `missionId` 的怪寫 `hatchable: true` 拒絕載入；寫 `false` 允許但多餘。Domain 的怪物定義帶有效值；admin 的紀錄另外帶「內容寫的原值（可為 null）」才能逐字寫回。

- 為什麼不把 458 筆都寫上欄位：目前沒有任何手動標記，全部寫上只會製造一次大 diff，之後重新規劃地區時還要再改一輪。
- 為什麼不沿用 `MonsterFrequency`：它只有兩級，而且是從出現率算的，不能表示「常遇到但很難孵」。

預設值「出現率 0 是 Common、其他 Uncommon」是使用者給的規則；四級的名稱是 Claude 擬的。

### 每個地點一顆蛋，用 eggPlaceId 指地點

21 個新道具 `region-egg-<地點編號>`，`category` Consumable、`consumable` PetEgg、`eggPlaceId`、`amount` 1、`price` 100、`shopLevel` 1、`shopSellable` false、不綁定。名稱是「<地點名>的蛋」（例：中央平原的蛋、黑曜神廟的蛋）。Domain 的 `ItemDefinition` 多一個可為 null 的蛋地點；內容檔欄位叫 `eggPlaceId`（完整字詞，與 `AreaKeySpec.PlaceId` 同一種寫法但不共用，鑰匙還帶秒數）。背包的道具回應多 `eggPlaceName`，做法與鑰匙的地點名相同，前端不另外查世界資料。

- 名稱、編號、售價 100 都是 Claude 擬的；售價只影響賣給商店的金額。
- `amount` 仍是 `NewPet` 的能力倍率，過渡期一律 1。`pet-battle-revamp` 會拿掉倍率，蛋的 `amount` 到時不再有意義。舊蛋是 280 倍，所以這個變更上線到下一個變更之間，孵出來的寵物能力只有 1～10，明顯比舊寵物弱。
- 能不能賣、能不能丟照現有消耗品規則（可賣、沒有丟棄功能），不為蛋開特例。
- 限制區（地點 17～20）也有自己的蛋。全域清單（`placeId` 0）不是地點、沒有蛋，不死小白 `monster-192` 從此孵不出來，這是 Claude 的判斷。
- 內容驗證：PetEgg 一定要有 `eggPlaceId`、其他道具不能有、地點要存在、該地點至少有一隻可孵的怪、一個地點至多一顆蛋。

### 蛋走既有的地點掉落，dropRarity 112

每個地點的 `drops` 放一筆自己的蛋，`dropRarity` 112：分母 ⌊112×0.9⌋＝100，每打贏一場 1/100。1% 是 Claude 擬的示意值。不新增掉落機制，所以戰報、離線摘要的道具列、背包滿時丟棄、傭兵也會撿到蛋（分母乘傭兵係數）都照既有規則。內容驗證擋「地點掉別的地點的蛋」與「怪物掉落裡放蛋」，避免蛋從別處流出來。

- 為什麼不放在怪物掉落：使用者要的是「在哪個地區打就掉那個地區的蛋」，放在地點才不會因為怪物換地點而走樣，也不用改 354 筆怪物。

### 孵化先擲稀有度、再在該稀有度裡平均選

候選是蛋的地點所有分區遭遇列裡可孵的怪（去重，依第一次出現的順序）。先擲稀有度：只算該地點實際有的稀有度，權重 Common 70、Uncommon 22、Rare 7、Legendary 1，擲 rand(1, 權重和)，依 Common→Legendary 的順序累加比對；再用 `NextInt(該稀有度的候選數)` 選一隻。之後照舊呼叫 `PetCapture.NewPet(怪物, 蛋的 amount, …)`。兩次擲骰的順序固定，測試才能用固定亂數寫。

規則寫在 Domain（例如 `Pets/EggHatching`）。Application 只負責把「這顆蛋的地點有哪些遭遇怪」交進去：`UseContext.EggMonsters` 的意思從「所有怪物」改成「這顆蛋的地點的遭遇怪」，過濾可孵與擲骰都在 Domain。

現在的內容只有 Common 與 Uncommon，所以實際機率是 Common 70/92、Uncommon 22/92。權重是使用者定的 70／22／7／1。

### 捕捉整套移除，不留停用開關

刪掉 `PetCapture.Roll`、`CaptureState`、`CaptureRoll`、`ConsumableKind.Capture`、`AdventureCompanions.Capture`、`AdventureRun.Captured`、`AdvanceSummary` 的捕捉數、`CaptureEvent`、`OfflineCapture`、API 回應的 `petsCaptured` 與 `captured`、前端的 `describeCapture`、捕捉緞帶、離線摘要的捕捉區段與摘要行的「捕捉寵物 P 隻」。`InventoryService.EquipAsync` 只接受 Supply 進補給欄。

移除後勝場不再有捕捉的兩次擲骰，同一個亂數種子下，之後的結果（任務、升級）會與現在不同；用固定種子比對整場結果的測試要重錄期望值，這是預期中的行為變更。

**Supersedes**：裁定彙整 `docs/superpowers/specs/2026-10-22-wog-remake-rulings.md` 第 9 條（捕捉道具放在補給欄）與〔判斷〕「捕捉道具因損壞歸零時不再擲捕捉」（計畫 9・Global Constraints）。

### 移除的內容與任務文字

| 內容 | 處理 | 依據 |
| --- | --- | --- |
| `item-258`、`item-1837`、`item-2236` | 刪除 | 使用者：「移掉那幾種補捉器」 |
| `honour-135` | 刪除 | 換的是 `item-2236` |
| `pet-egg`、`honour-pet-egg` | 刪除 | 使用者：勳章所的兌換先不要；寵物只從地區蛋來 |
| `mission-341` 新人入門2 | 刪除 | 使用者：「相關的任務也都先移除」。整篇在教買捕捉器；沒有任務以它為前置；獎勵道具 `item-577`、`item-1863`、`item-1873` 另有怪物掉落或其他任務給，不會變孤兒 |
| `mission-223` 標題「[每日]寵物捕捉任務」 | 改成「[每日]寵物徵集任務」，說明不動 | Claude 的判斷：說明寫的是牧場數量不足要補充，只有標題提到捕捉 |
| `mission-162`、`163`、`179`、`229`、`269` | 不動 | Claude 的判斷：「捕捉」是劇情裡反派抓幻獸、調查組抓逃犯，不是在教玩家捕捉 |
| `mission-268` 捕捉行動 | 這次不動 | 見 Open Questions |
| `mission-225` [每日]近郊獵補任務 | 不動 | 標題與說明都沒提到捕捉 |

`docs/research/wog45/gaps.md` 同步：捕捉器、`honour-135`、`mission-341` 列為沒有匯入的原版紀錄；保留的自訂內容拿掉 `pet-egg`、`honour-pet-egg`，加上地區蛋。

### 存檔裡被移除的道具用 migration 刪掉

照 `V000000023` 的先例用 migration 處理，但這次沒有對應的替代品，所以直接刪、不補償（Claude 的判斷；目前只有測試存檔）。新增 `backend/db/dml/V000000036__remove_capture_items.sql`（寫這份文件時最大版本號是 35；另外兩個寵物變更也可能用到 36，實作時以當下最大號加一為準）：

1. `DELETE FROM character_equipment`：`slot = 'Supply'` 且 `inventory_id` 指向 `item_id` 是那四個道具的列。
2. `DELETE FROM character_inventory`：`item_id IN ('item-258', 'item-1837', 'item-2236', 'pet-egg')`。

只用 `DELETE`，不用 `DROP TABLE`、`TRUNCATE`。順序不能反，`character_equipment` 有外鍵指向 `character_inventory`。沒有資料表結構變更，不需要重跑 scaffold。

已接或已完成的 `mission-341` 紀錄留著：先例是 `tier-two-assassin` 移除任務時不寫 migration，任務板與擊殺計數本來就略過內容裡沒有的任務。現有寵物不動。

### 交指定種類的任務維持不變

`deliverPet` 的 29 個一般任務與 `dailyPets` 的 2 個每日任務不改規則。盤點結果：

- `dailyPets` 兩份清單（59 種、66 種）在新規則下全部孵得出來。
- `deliverPet` 的 29 個物種裡 28 個孵得出來。孵不出來的只有 `mission-268` 捕捉行動的 `monster-435` 龍人逃犯：它是 `mission-268` 自己的任務怪，只能靠捕捉取得，移除捕捉後這個任務無法完成，而且擋住後面的 `mission-269` 破局的契機。

這次不加「交寵物任務指到的物種必須孵得出來」的內容檢查，因為加了現在的內容就載不起來；檢查與 `mission-268` 的修法一起等使用者確認（Open Questions 1）。

### 畫面只改文字與拿掉東西

- 背包：寵物蛋的效果列改成「效果 孵出一隻「<地點名>」的寵物」，捕捉道具那一列消失；用蛋的成功提示與 `PETS_FULL` 的失敗彈窗沿用現有的。
- 冒險：掉蛋就是一般掉落（道具名浮起、戰報的掉落行、離線摘要的道具列）；拿掉「捕捉成功」緞帶、離線摘要的捕捉區段、摘要行的捕捉片段。
- 商店、勳章所：少了商品，版面不變；勳章所兌換單的效果文字拿掉捕捉道具與寵物蛋兩種。
- 補給欄：只剩補給品。

`missions`、`mission-objectives`、`missions-screen`、`pets`、`companions-screen` 的需求沒有任何一條寫到捕捉或蛋的來源，不需要規格差異。`pets` 規格的 Purpose 寫「Pets are monsters the character has captured … capture and the pets' part in battle are described elsewhere」，差異規格改不到 Purpose，封存後手動改成從地區蛋孵出。

## Implementation Contract

**硬規則**：遊戲規則（稀有度預設、孵化選怪）只在 Domain；內容只放 `backend/content/*.json`，測試用 `TestContent/`；migration 只新增、只用 `DELETE`；`schema.ts` 兩份與 `backend/openapi` 兩份用產生的；admin 只寫草稿；內容檔用完整字詞（`rarity`、`hatchable`、`eggPlaceId`）。不涉及 scaffold 產生檔與 admin 路由的新增。

**完成後可觀察到的行為**：

- 正式內容載得起來：沒有 `Capture` 種類的道具；21 顆地區蛋；每個地點的 `drops` 只有自己的蛋、`dropRarity` 112；沒有 `pet-egg`、`honour-135`、`honour-pet-egg`、`mission-341`。
- 冒險勝場：不論補給欄放什麼都不會多出寵物，事件流沒有 `capture`；地點掉落擲中時掉該地點的蛋。
- `POST /api/inventory/use` 用蛋：寵物數 +1、蛋 −1，物種一定在該地點的遭遇列裡而且可孵；寵物已滿回 400 `PETS_FULL`、蛋不變。
- `POST /api/inventory/equip` 對非補給品的消耗品回 `NOT_EQUIPMENT`。
- `GET /api/inventory` 的蛋帶 `eggPlaceName`。
- 摘要沒有 `petsCaptured`、離線報告沒有 `captured`；OpenAPI `v1` 沒有這兩個欄位與 capture 事件，`ConsumableKind` 沒有 `Capture`。
- 後台：怪物表單能設稀有度與可否孵化，道具表單能設蛋的地點；沒改過的怪物與道具存草稿後逐字相同。
- 內容試算表：匯出再匯入逐字相同；新欄位能在試算表裡改。
- 跑過 migration 的舊存檔能開背包與冒險。

**錯誤**：內容錯誤一律 `GameContentException` 並指出是哪個怪物、道具或地點；API 只回代碼（`PETS_FULL`、`NOT_EQUIPMENT` 都是既有代碼，不新增）。

**驗收**：`./scripts/check.sh` exit code 0；各規格的情境都有對應測試。

**範圍外**：Non-Goals 所列；`mission-268` 的修法與交寵物任務的內容檢查（待確認）；產圖。

## Risks / Trade-offs

- [過渡期孵出的寵物能力只有 1～10] → 已知且接受：`pet-battle-revamp` 緊接著換掉能力模型。這兩個變更之間不部署（專案本來就在怪物重調前不部署 NAS）。
- [1% 掉蛋、再從十幾種裡孵，指定物種很難拿到] → 以地點 1 為例，17 種可孵（15 Common、2 Uncommon）：指定一隻 Common 平均要 100×(92/70)×15≈1,970 勝，指定一隻 Uncommon 約 100×(92/22)×2≈836 勝。每日交寵物任務當天擲一種、當天交，幾乎不可能完成；一般的交寵物任務也變得很長。數值是示意值，列在 Open Questions 2。
- [`mission-268` 之後的任務鏈斷掉] → Open Questions 1；這次不動內容，鏈在確認前是斷的。
- [同種子的戰鬥結果改變] → 重錄用固定種子的期望值，逐一確認差異只來自少了捕捉擲骰。
- [三個變更同時在寫，migration 版本號與 `PetCapture` 的改動可能相撞] → 這份不改名 `PetCapture`／`CapturedPet`，版本號以實作當下為準；實作順序是這份先做。
- [稀有度（Rare）與 `MonsterFrequency.Rare` 同名不同義] → 後台與規格都用「稀有度／rarity」與「出現率」區分；之後要不要把世界清單的顯示改成稀有度，留給地區重新規劃。

## Migration Plan

1. 先合內容與程式（同一個發行單位）：內容檔少了四個道具的同時，migration 也在同一次部署套用，否則舊存檔開背包會丟「找不到道具」。
2. `docker compose up -d` 讓 Flyway 套用 `V000000036`（或當下的下一號）。不需要 scaffold。
3. 回復：migration 刪掉的道具不能還原（沒有補償），回復程式時要連內容一起回復；被刪的道具不會回來。

## Open Questions

1. **`mission-268` 捕捉行動怎麼辦**（要交的 `monster-435` 龍人逃犯是任務怪，拿不到）。Claude 建議：把目標改成擊殺 `monster-435` 1 隻（它本來就只在接了 `mission-268` 時出現），標題與說明不動，任務鏈照走；同時加上內容檢查「`deliverPet` 與 `dailyPets` 指到的物種必須可孵，而且在某個地點有遭遇列」。其他選項：允許個別任務怪可孵；或移除 `mission-268` 並把 `mission-269` 的前置改成 `mission-267`。
2. **掉蛋率與每日交寵物任務**：1% 之下每日交寵物幾乎做不完（見 Risks）。要調高掉蛋率、讓每日任務改成「交該地點任一種」，還是等 `pet-raising` 一起看？這次先照 1% 與原規則。
3. **不死小白 `monster-192`**（只在全域清單）從此孵不出來，可以嗎？
4. **存檔裡的捕捉器與舊寵物蛋直接刪、不補償**，可以嗎？（目前只有測試存檔。）
5. **`mission-223` 改名「[每日]寵物徵集任務」**，名字可以嗎？
6. **地區蛋的名字「<地點名>的蛋」與售價 100**，可以嗎？
