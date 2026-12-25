## Why

前四個大區已經換成重做的怪物，最後一個大區「禁區」還是原版的 58 隻怪：遭遇列全是 Lv 1、建議等級寫 60～160，和實際強度對不上，玩家打完血之魔域（建議等級 81～85）就沒有接得上的地方去。使用者看過重擬的名單後（2026-12-25）：「可以」「寫提案」。

## What Changes

- **四個地點換成 38 隻新怪**（廢棄洞窟、日沒碉堡、靜止之城各 9 隻一般怪＋1 隻稀有怪，沒有分區的黑曜神廟 7 隻一般怪＋1 隻稀有怪；編號 monster-1174～1211）。名單是使用者看過的。每個地點有一個被封起來的原因（沒人回收的實驗設施、還在執行命令的防禦機關、時間停住的城、無名神的神廟），怪物從那個原因來。
- 遭遇列的等級四個地點依序從 37、38、39、40 起算、每個地點涵蓋 5 級（合計 Lv 37～44）；黑曜神廟每隻怪一列、Lv 40～44。
- 四個地點的建議等級（角色的等級）改成 86～95、96～105、106～115、116～125——**每個地點 10 級，前四個大區是 5 級**（主 session 的決定，要使用者確認）。
- **基準不照「新大區第一個地點 × 1.5」排**，改成沿用末日王城區內的坡度往後接（黑曜神廟是血之魔域的 1.25 倍）；`monster-baseline` 的條文跟著改寫（主 session 的決定，和使用者說過的「跨大區可以強1.5倍左右」不同，要使用者確認；照規則排的試算列在 design.md）。
- **BREAKING**：四個地點原本的 58 隻怪從正式內容移除，連同牠們的遭遇列與技能列；移除之後內容裡沒有任何原版怪物。牠們的掉落（現在都不是裝備）併進所在地點的掉落表，每場平均掉落率不變；四個地點各一隻指定的舊稀有怪的掉落改由新的稀有怪帶著。
- **23 招怪物專用技能**（skill-1065～1087），只用現有的技能零件、沒有職業教；另外重用前幾個大區的 9 招。38 隻裡有 34 隻帶技能。怪物第一次用到的招式：反射、沉默、被動的必定先手、HP 低於一半才用、真實傷害、解除自己的減益、物理魔法一起打——用測試自己組的內容驗行為，預期不改 Domain。
- 四個解放任務的擊殺目標從 monster-341（會被移除）換成無臉礦工（monster-1174）。
- 規格裡拿原版怪當例子的條文改寫成「內容裡沒有原版怪物」或換成不釘數值的例子；`monster-levels` 的「Existing content keeps its strength」整條移除；對應的測試照「測試不讀正式內容、正式內容只留結構檢查」刪掉或改寫。
- 新的規格 `restricted-zone-monsters` 只寫結構上的規定與零件的行為，名單與數值表放在 design.md，不寫逐筆對照的測試。
- 大區、地點、分區、地區蛋的名稱都不動；新怪這次不出圖，畫面顯示怪物佔位圖與通用怪物戰鬥圖。

不推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的任何一條；稀有怪、掉落合併的做法照已封存的 doom-kingdom-monsters。怪物血量相對角色偏低的整體調整不在這次（使用者：等第五區做完再處理）。

## Capabilities

### New Capabilities

- `restricted-zone-monsters`: 禁區（大區 `restricted`）四個地點的等級排法與建議等級、每個地點的重做怪物與一隻稀有怪的結構規定、內容裡不再有原版怪物、怪物專用技能的共同寫法（含一招被動技能）、怪物使用必定先手／殘血條件／反射／解除減益／雙傷害與真實傷害時的行為、舊怪掉落的去處、新怪在圖匯入前顯示佔位圖。

### Modified Capabilities

- `monster-baseline`: 基準線加上禁區的四個地點（第 14～17 個）；1.5 倍只用在蠻荒邊境與末日王城，禁區接著末日王城的坡度。
- `wog-content-import`: 內容裡沒有原版怪物——一般怪照原版、怪物技能照原版匯入、沒有分區的怪的條文與例子改寫；自訂內容加上 monster-1174～1211 與 skill-1065～1087；monster-398 的例子改成只剩 `gaps.md` 的紀錄。
- `monster-levels`: 移除「Existing content keeps its strength」（沒有轉換過來的舊怪了）。
- `equipment-drops`: 「正式內容不掉裝備」不再提未重做的大區，拿掉借禁區三隻舊怪的例子表。
- `content-draft`: 內容檔用完整名稱、後台改稀有度、試算表填稀有度的例子從蝸牛巨獸換成 monster-1001，不釘數值。
- `region-eggs`: 寫 `rarity` 的大區加上禁區；不再有「只有蛋」的地點。
- `skill-strikes`: 有出手的技能名單加上這次 15 招新的怪物攻擊技能。
- `battle-turn-flow`: 不套用暫定角色與冷卻規則的技能範圍擴到 skill-1087。
- `tier-two-priest-skills`: 舊技能 skill-192 留在內容裡、不再有怪物帶。
- `character-stats`: 「怪物帶精神」的情境不再提原版怪物。

## Impact

- content：`backend/content/` 的 `monsters.json`、`encounters.json`、`monster-skills.json`、`skills.json`、`world.json`。
- 不動 Domain、Application、Infrastructure、Api、frontend、admin 的程式。
- Tests：`backend/EndlessBattle.Tests` 裡借禁區舊怪當樣本或釘牠們的測試（`WogImportTests`、`EquipmentDropsTests`、`PriestSkillsTests`、`EncounterContentTests`、`JsonGameContentTests` 等）；新增 `RestrictedZoneStructureTests`、`RestrictedZoneSkillPartsTests`。
- 文件：`docs/research/wog45/gaps.md`（保留的自訂內容、移出的紀錄）。
- 不動資料庫（不寫 migration）、不匯入圖片、不動內容圖清單。
- 平衡報告的基準會變（四個地點的對手全換），做完重存。
- 做完後五個大區的怪物都重做了；部署 NAS 仍要使用者另外決定。
