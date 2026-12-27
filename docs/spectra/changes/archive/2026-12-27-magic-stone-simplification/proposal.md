## Why

魔石有 151 個：33 種各分 LV1～4，另有 19 顆沒有等級的。33 種其實只有九項能力，同一項能力分成低、中、高三檔、各取不同名字（加物理攻擊的就有傷害、破壞、魂殺），名字看不出加什麼，三檔的數值還互相重疊；護甲兩項更各有六種。使用者 2026-12-27：「簡化好了，太多了」「每項能力併成一種，留5等就好」。現在做是因為接下來要產魔石的道具圖、鐵舖也要換新畫面，種類先定下來才不用做兩次。

## What Changes

- **33 種併成 9 種、每種 LV1～5**（使用者決定）：力量、智力、敏捷、精神、物理攻擊、魔法攻擊、物理護甲、魔法護甲、生命。加成見 design.md 的表；LV5 是原本那項能力最高的數值（使用者：「讓lv5還是原本最高的好了」），LV1 比原本高、級距比原本小（使用者：「讓lv1可以高點，到lv5之間差距有點太大」），敏捷跟力量、智力、精神同一組數字（使用者：「敏捷應該在能力那邊」）。
- **同一件裝備同一項能力只能鑲一顆**：現在只擋「同一個道具」，同一項能力不同等級、不同檔次可以疊在同一件上。魔石多一個「種類」，同種類不論等級都算重複；沒有種類的魔石（頂級六顆）照舊以道具判斷。**BREAKING**（規則變嚴；已經鑲上去的不動）。
- **固定加成的魔石不再把加成存在裝備上**（使用者同意）：每次照內容檔現在的數值算，之後調整魔石數值，已經鑲上去的會跟著變。隨機魔石照舊存鑲嵌當下擲出的結果。
- **拿掉 13 顆拿不到的特殊魔石**（使用者同意）：人名系列七顆（加爾、塔拉斯、拜倫、翠絲、特姆、葛雷密製攻擊、葛雷密製防禦）與最果系列六顆。內容檔裡沒有任何掉落、商店、寶箱或配方會給它們。**BREAKING**（道具移除）。
- **頂級六顆（霸者、龍神、月沉、魔王、星塵、皇家）照原數值保留**，配方裡的舊魔石換成新魔石。
- **取得方式跟著換**：野外與怪物掉落、魔石寶箱、合成配方改用新魔石；合成從三段變四段（LV1→2→3→4→5）。
- **玩家已有的舊魔石轉成新魔石**：背包裡的與已經鑲在裝備上的都換，換成同一項能力、加成不低於原本的最低一級。
- 後台道具表單、內容試算表多一個魔石種類欄位；鐵舖鑲嵌頁的「這件已經鑲了一顆」改照種類判斷。

## Non-Goals

- 魔石的道具圖（另外請 EBO-design 產，照「能力定顏色」）。
- 拆下魔石只有 24% 回收、鑽孔 8% 成功這些原版規則不動。
- 隨機魔石的機制（鑲嵌時擲骰、結果存在裝備上）保留在程式與規格裡；這次之後正式內容暫時沒有隨機魔石。
- 精鍊石、裝備本身的數值不動。
- 平衡：新數值是使用者定的方向加主 session 排的中間值，強弱之後跟平衡一起調；這次改成「照內容檔算」就是為了之後能直接調。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `forge`：鑲嵌的重複判斷改照魔石種類；固定魔石的加成改成每次照內容算。
- `forge-screen`：鑲嵌卡片停用「這件已經鑲了一顆」的條件改照種類。
- `content-draft`：道具紀錄的魔石多一個種類欄位，載入時檢查。

## Impact

- Domain：`Items/ItemDefinition.cs`（StoneSpec 多種類）、`Forge/Socket.cs`（重複判斷）、`Equipment/EquipmentBonus.cs` 與其他讀 `SocketedStone.Rolled` 的地方（固定魔石改讀內容）。
- Application：`Inventory/InventoryView.cs`、`Admin/Content/ItemRecord.cs`。
- Infrastructure：`Content/ItemCodec.cs`、`Content/JsonGameContent.cs`（種類欄位與檢查）。
- Api：背包與鍛造回應的魔石多回種類；OpenAPI 與兩份 `schema.ts` 重新產生。
- content：`backend/content/items.json`（魔石 151 → 51）、`recipes.json`、`world.json`、`monsters.json`。
- db：一支 dml migration，把玩家背包與裝備孔裡的舊魔石換成新魔石（只用 UPDATE／INSERT／DELETE 資料列，不用 DROP、TRUNCATE）。
- frontend：`src/api/inventoryData.ts`、`src/game/forgeScreen.ts`、`src/ui/forge/SocketCard.tsx`。
- admin：`src/content/items/`（表單、轉換）。
- tools/content-sheet：魔石種類欄位。
- Tests：上述各層；測試用 `TestContent/`，不讀正式內容。
- 沒有對應的裁定彙整條目（魔石種類沿用原版，沒有裁定過）。
