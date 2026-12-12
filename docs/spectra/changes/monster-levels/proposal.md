## Why

怪物要全部重做（原版 461 隻的數值是照舊公式填的，名字、等級、掉落都要換）。使用者 2026-12-13 定了新的做法，讓之後重做與調整省事：

- 「怪物的等級不適合拿來直接對比玩家的等級，因為玩家可以重生，所以怪物等級其實就是一個數字而已，甚至不顯示在遊戲內都行」
- 「所有怪物都設定等級 1 的時候的能力，然後放在地區上的時候順便填上是幾等，能力就會是幾倍」
- 「每高一級就會是前面 1 級的 1.05 倍」
- 「金錢也改成會有一個基本值，等級多少就幾倍」
- 「等級也可以是一定區間的隨機值，就算都遇到同一隻怪也可以有不同的強度」
- 「掉落表要跟地區才行」「技能等級可以照怪物等級轉換就行」
- 「或許可以考慮在魔法王國的怪經驗都是 1.5 倍」

現在每隻怪物把等級、所在地點、分區、數值都寫死在自己身上：同一隻怪不能放在兩個地點，調強度要一隻一隻改數值，掉落也只能跟著怪物。

這個變更只改結構，現有內容原樣搬過去、強度不變。中央大陸的新怪物是下一個變更。

## What Changes

- **怪物只記 Lv 1 的能力**：怪物紀錄拿掉 `level`、`placeId`、`subPlaces`，多一個 `money`（Lv 1 的金錢）。
- **新的內容檔 `backend/content/encounters.json`**：一列是「哪個地點的哪個分區、哪一隻怪、等級最低到最高」。同一隻怪可以放在好幾個地點，各有各的等級。
- **遇到時決定等級**：先照現有規則選出怪物，再在那一列的等級區間內隨機取一個等級。
- **等級倍率**：倍率＝1.05 的（等級 − 1）次方。怪物的 HP、SP、物理與魔法傷害、物理與魔法護甲、四項能力與內容裡直接填的戰鬥值都乘上倍率；經驗與金錢也乘。
- **金錢**：打贏拿到的金錢＝怪物的 `money` × 倍率，不再擲骰，也不再用原版的公式。
- **大區的經驗倍率**：大區多一個 `experienceMultiplier`（沒寫是 1），乘在那個大區所有地點的怪物經驗上。
- **地點的掉落表**：地點多一個 `drops`（沒寫是空的），打贏時在怪物自己的掉落之後再擲一次地點的掉落，擲法相同。
- **怪物技能的等級**：實際等級＝設定的等級＋（怪物等級 − 1）÷ 10（捨去小數），不超過那一招的最高等級。
- **世界清單與戰鬥事件**：地點與分區的怪物清單改列等級區間；戰鬥事件的 `monsterLevel` 是這次遇到的等級。
- **後台與工具**：後台可以編輯遭遇清單、怪物的金錢、地點的掉落、大區的經驗倍率；試算表工具多處理一個內容檔。
- **現有內容原樣搬過去**：每隻怪物在原本的地點與分區各有一列，等級 1 到 1；`money` 填原版公式的平均值。強度、經驗、掉落不變，金錢從擲骰變成固定值。

## Non-Goals (optional)

- 不重做任何怪物、不改任何怪物的數值、名字、掉落（中央大陸的新怪物是下一個變更）。
- 不動寵物：捕捉、寵物能力、寵物改版都不在這次（使用者：「寵物改版也還沒進行吧？所以寵物的部份應該不用動」）。
- 不改地點的建議等級（使用者想改成「幾等以下」；它牽涉平衡報告與地圖畫面，另開變更）。
- 不改任務、NPC、任務怪的規則：只是它們所在的地點與分區改寫在遭遇清單。
- 遊戲畫面不改：怪物名牌照舊顯示等級（現在是這次遇到的等級）；要不要藏起來之後再決定。
- 不改怪物的遭遇率（`encounterRate`）規則。

## Capabilities

### New Capabilities

- `monster-levels`: 怪物的等級倍率、遭遇清單、遇到時的等級、金錢、大區經驗倍率、地點掉落、怪物技能等級換算，以及現有內容的搬遷。

### Modified Capabilities

- `monster-encounters`: 分區的資格改由遭遇清單決定；世界清單列等級區間；戰鬥事件的等級是這次遇到的等級；NPC 的檢查不再提等級。
- `monster-experience`: 打倒怪物的經驗＝內容的值 × 等級倍率 × 大區倍率。
- `wog-content-import`: 匯入的怪物不再保有原版的等級、地點、分區欄位。
- `content-draft`: 可編輯的內容多一種遭遇清單；怪物、地點、大區紀錄的欄位跟著改。
- `admin-console`: 怪物表單不再選地點與分區；多一個編輯遭遇清單的畫面與幾個新欄位。

## Impact

- Affected specs: monster-levels（新）、monster-encounters、monster-experience、wog-content-import、content-draft、admin-console
- Affected code:
  - New: backend/content/encounters.json
  - New: backend/EndlessBattle.Domain/World 下的遭遇清單型別與等級倍率
  - Modified: backend/content/monsters.json、backend/content/world.json（搬遷）
  - Modified: backend/EndlessBattle.Domain/Content/MonsterDefinition.cs、backend/EndlessBattle.Domain/World/MonsterPool.cs、PlaceMonsters.cs、PlaceDefinition.cs、AreaDefinition.cs、MonsterFormula.cs
  - Modified: backend/EndlessBattle.Domain/Progression/RewardFormulas.cs、backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs、backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs、backend/EndlessBattle.Domain/Battle/CombatantState.cs 與怪物技能的裝備
  - Modified: backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs（讀取與檢查）
  - Modified: backend/EndlessBattle.Application 的世界清單、平衡報告、後台內容紀錄（怪物、地點、大區、遭遇）
  - Modified: backend/EndlessBattle.Api 的後台 endpoint、backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - Modified: frontend/src/game 與 frontend/src/api 讀世界清單的地方
  - Modified: admin/src/content 的怪物、地點、大區表單，新增遭遇清單畫面
  - Modified: tools/content-sheet（多一個內容檔）
  - Modified: backend/EndlessBattle.Tests 與 TestContent、backend/balance-baseline/report.json
