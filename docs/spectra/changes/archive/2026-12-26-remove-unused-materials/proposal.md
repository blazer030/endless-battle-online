## Why

非裝備道具盤點（2026-12-25）發現材料類 229 項裡，有 152 項沒有任何合成配方會用到、也沒有規則會讀。其中多數是原版 WOG 的任務道具：任務已經全部移除，它們只剩下佔掉落表的位置（玩家打到卻什麼都做不了）或根本拿不到。使用者看過刪除建議後決定先刪其中 113 項，其餘 39 項留著（4 項換錢用、35 項等之後設計用途）。

## What Changes

- 從 `backend/content/items.json` 移除 113 項材料（名單見 design）。分三類：拿不到也沒用途的 74 項、會掉落的文件與樂譜等 28 項、會掉落或能合成的綁定任務道具 11 項。
- 地點與怪物的掉落表拿掉指到這些道具的項目；同一張表其他項目的順序與掉落率不變。
- 移除三條產物是這些道具的合成配方：recipe-163 聖者之車、recipe-171 翡翠小瓶、recipe-173 光之粉。
- 三本先前因任務而保留的心得書（item-1855、item-1859、item-1860）一起移除：任務已全數移除，保留的理由不在了。
- 既有存檔的背包裡若有這些道具，用 migration 刪掉，不補償。
- 規格：兩條列出掉落表內容的條文（中央大陸、魔法王國）改成只寫結構；五條「舊掉落都還拿得到」的條文加上「內容已經沒有的道具除外」。

## Non-Goals

- 不處理連帶失去用途的 3 項（翡翠、億度鎔爐、顯影溶劑）與保留的 39 項。
- 不處理「有用途、拿不到」的 8 項材料與它們對應的 6 件裝備。
- 不處理 `bound` 欄位、道具名稱、精鍊石與魔石的來源、勳章的來源。
- 不清理釘住正式內容的既有測試（另有待辦），只改到這次會壞的部分。

## Capabilities

### New Capabilities

- `unused-materials`: 正式內容不再有這 113 項材料、沒有任何地方指到它們、存檔裡的也會刪掉。

### Modified Capabilities

- `central-continent-monsters`: 「Place drop tables carry the old drops」改成只寫結構並加例外。
- `magic-kingdom-monsters`: 「Place drop tables of the magic kingdom carry the old drops that are not equipment」改成只寫結構並加例外。「The official content has no mission」的「道具都留著」加例外、拿掉配方筆數。
- `wild-frontier-monsters`: 「Drops of the removed monsters stay obtainable in their place」加例外。
- `doom-kingdom-monsters`: 「Drops of the removed doom kingdom monsters stay obtainable in their place」加例外。
- `restricted-zone-monsters`: 「Drops of the removed restricted zone monsters stay obtainable in their place」加例外。
- `wog-content-import`: 「Missions, monsters and recipes use the extended rules」的「其餘原版配方都匯入」加例外（這次的三條，以及先前隨倉庫移除、沒寫進例外的 recipe-168～170）。
- `item-use`: 「No item gives proficiency or skill points」改成 24 本心得書都不在內容裡。
- `bag-screen`: 「Item details」的材料情境換一個例子。

## Impact

- Affected specs: 新增 unused-materials；修改 central-continent-monsters、magic-kingdom-monsters、wild-frontier-monsters、doom-kingdom-monsters、restricted-zone-monsters、item-use、bag-screen。
- Affected code:
  - Modified: backend/content/items.json, backend/content/world.json, backend/content/recipes.json
  - New: backend/db/dml 下一支 migration
  - Modified: docs/research/wog45/gaps.md
  - Modified（測試）: backend/EndlessBattle.Tests/Content/CentralContinentOldDrops.json, backend/EndlessBattle.Tests/Content/MagicKingdomOldDrops.json, backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs, backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs, backend/EndlessBattle.Tests/Content/WogImportTests.cs, backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs, backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs，以及驗證「留下的心得書不能使用」的測試
  - 不動：遊戲規則程式、API、前端與 admin 的程式、內容圖清單
