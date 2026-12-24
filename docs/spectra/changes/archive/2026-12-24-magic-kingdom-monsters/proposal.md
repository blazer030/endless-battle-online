## Why

中央大陸四個地點已經換成重做的怪物（Lv 1～20），接下來的魔法王國還是原版的怪：等級全是 1、強度從 HP 257 跳到十幾萬，玩家打完水晶之間就沒有合適的地方去。全域怪「不死小白」在每個地點都會出現，在 Lv 20 以上的地點只是白送的一場。另外使用者決定接下來要整理裝備（2026-12-23：「因為後續裝備我也想做個整理，現在先不要掉會不會比較好安排」），在新的裝備來源定下來之前，怪物與地點先不掉裝備。

## What Changes

- **魔法王國四個地點換成 40 隻新怪**（試鍊洞窟、幻獸森林、天空之城、最果之島；每個地點 9 隻一般怪＋1 隻稀有怪，編號 monster-1044～1083）。怪物紀錄記 Lv 1 的數值，遭遇列給等級區間：四個地點依序是 Lv 21～25、26～30、31～35、36～40，每個分區兩級、相鄰分區重疊一級；地點的建議等級跟著改成同樣的區間。
- **BREAKING**：四個地點原本的 66 隻一般怪從正式內容移除，連同牠們的遭遇列與技能列。牠們掉的非裝備道具併進所在地點的掉落表（每場平均掉落率不變），其中四個地點各指定的稀有舊怪的非裝備掉落改由新的稀有怪帶著。
- **19 招怪物專用技能**（skill-1012～1030），只用現有的技能零件組合，沒有職業教；另外重用中央大陸的雙連斬（skill-1006）與怨嘆（skill-1007）。
- **BREAKING**：正式內容的任務全部移出（275 個：一般 267、每日 8），連同所有任務怪與 NPC（88 隻）和帶任務前置的 23 個配方；任務的規則、程式與畫面不動，解放任務留著。這是使用者 2026-12-24 的決定（「任務的機制留著就夠了，現行任務都沒什麼留的必要」「算了，目前有的任務都先全部移出好了，等怪物都分配好再來看要有哪些任務」），取代同一天較早的幾版做法。做完後任務板兩頁都是空的；五種勳章只有任務會給，所以沒有勳章的角色在勳章所換不到東西。移出了什麼、哪些道具因此沒有來源記在 `removed-missions.md`。
- 魔法王國的四個解放任務的擊殺目標從魔女（monster-7）換成提燈侏儒（monster-1045）。
- **BREAKING**：全域怪 monster-192 不死小白與牠唯一的遭遇列（地點 0）從正式內容移除。「地點 0 的遭遇列在每個地點都算數」這個機制留著，只是正式內容暫時沒有這種列。
- **BREAKING**：正式內容裡所有怪物（含稀有怪、任務怪、還沒重做的三個大區）與所有地點的掉落表都不再掉裝備（道具類別 Weapon、Body、Hand、Foot、Head、Accessory）：拿掉怪物掉落 853 筆、中央大陸四個地點掉落表裡的 255 筆。其餘掉落的機率不變、不補償。背包裡已有的裝備不動。
- 借魔女（monster-7）、石人（monster-8）、幻獸 路行鳥（monster-114）當樣本的規格例子與測試，換成留在其他大區的腐蝕龍（monster-10）、白蛇龍（monster-13）、海星（monster-205）。
- 新怪這次不出圖：畫面顯示怪物佔位圖與通用怪物戰鬥圖，圖的繪製與匯入另外安排。

不推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的任何一條；怪物只記 Lv 1 數值、等級由遭遇列決定，是照已封存的 monster-levels 與 central-continent-monsters 的做法。

## Capabilities

### New Capabilities

- `magic-kingdom-monsters`: 魔法王國四個地點的 40 隻重做怪物——名單、Lv 1 數值、遭遇列與建議等級、19 招怪物專用技能、稀有怪、地點掉落表、解放任務的目標、全域怪的移除；以及正式內容沒有任務、任務怪、NPC 與帶任務前置的配方。
- `equipment-drops`: 正式內容的怪物與地點掉落表不含裝備類道具。

### Modified Capabilities

- `central-continent-monsters`: 地點掉落表與稀有怪的掉落拿掉裝備；「留下的任務怪」的說法拿掉；移除三條需求——「移出依賴舊怪的任務」「四個任務改打新怪」「每日目標池」（任務已全部移出，改由 `magic-kingdom-monsters` 規定）。
- `wog-content-import`: 一般怪照原版的例外加上魔法王國四個地點與不死小白；原版的掉落只保留非裝備的部分；自訂內容加上新怪與新技能；原版的任務（一般與每日）、任務怪、NPC 與帶任務前置的配方不在正式內容，相關的情境改成這個事實（`gaps.md` 的記載不動）。
- `monster-levels`: 「既有內容維持原本強度」排除魔法王國四個地點的一般怪與不死小白，掉落只比非裝備的部分，例子換成腐蝕龍。
- `content-draft`: 例子裡的魔女、石人換成腐蝕龍、白蛇龍（數值、遭遇列、技能列跟著換）。
- `region-eggs`: 寫 `rarity` 的怪多了四隻稀有怪、可孵的怪變成 287 隻且沒有全域怪；魔法王國四個地點的掉落表除了蛋還有併進來的掉落。
- `bag-capacity`: 背包擴充券的掉落來源之一 monster-409 被移除，改成最果之島的地點掉落表；會給背包擴充券的 mission-138、mission-208 隨一般任務移出，正式內容沒有任務給背包擴充券。
- `tier-two-bard-skills`: 「怪物仍保有舊技能」的例子 monster-471 被移除，改寫情境。
- `tier-two-hexer-skills`: monster-470 被移除，正式內容沒有怪物帶 skill-801。
- `tier-two-mage-skills`: monster-471 被移除，正式內容沒有怪物帶 skill-404；情境不再列怪物技能表裡有哪些舊技能。
- `skill-strikes`: 有出手的技能名單加上 11 招新的怪物攻擊技能。
- `battle-turn-flow`: 不套用暫定角色與冷卻規則的技能名單加上 skill-1012～1030。

## Impact

- 內容：`backend/content/` 的 `monsters.json`、`encounters.json`、`monster-skills.json`、`skills.json`、`world.json`、`missions.json`、`recipes.json`。不動 `items.json`。
- Tests：`backend/EndlessBattle.Tests` 裡釘正式內容的測試（`Content/`、`Infrastructure/`、`Api/Admin/`、`Application/BalanceReportServiceTests.cs`），新增 `Content/MagicKingdomMonstersTests.cs` 與對照表；`tools/content-sheet/src/tables.test.ts` 讀正式內容的那一組；admin 讀正式 `skills.json` 的兩支測試預期不用改。
- 文件：`docs/research/wog45/gaps.md`（保留的自訂內容、移出的紀錄）。
- 不動 Domain、Application、Infrastructure、Api 的程式，不動資料庫（不寫 migration），不動 frontend 與 admin 的程式，不匯入圖片。
- 平衡報告的基準會變（四個地點的對手全換、其他地點少了不死小白），做完重存。
- 做完後仍不能部署 NAS（其餘三個大區的怪物還沒重做）。
