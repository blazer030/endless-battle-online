## Why

中央大陸、魔法王國、蠻荒邊境已經換成重做的怪物，第四個大區「末日王城」還是原版的 87 隻怪：遭遇列全是 Lv 1、建議等級寫 45～140，和實際強度對不上，玩家打完星落河谷（建議等級 56～60）就沒有接得上的地方去。使用者 2026-12-25：「先更新一下機制，後可以先安排第四大區的開發」。

## What Changes

- **五個地點換成 50 隻新怪**（灼熱荒漠、古代遺跡、久遠戰場、失落古船、血之魔域；每個地點 9 隻一般怪＋1 隻稀有怪，編號 monster-1124～1173）。名單是使用者看過的（「名單可以」）。怪物紀錄記 Lv 1 的數值，接在 `monster-baseline` 的基準線上（第一個地點是迷霧森林的 1.5 倍、區內頭尾 1.25 倍）；遭遇列的等級五個地點依序從 31、32、33、34、35 起算、每個地點涵蓋 5 級（合計 Lv 31～39）。
- 五個地點的建議等級（角色的等級）改成 61～65、66～70、71～75、76～80、81～85。
- **BREAKING**：五個地點原本的 87 隻一般怪從正式內容移除，連同牠們的遭遇列與技能列。牠們的掉落（現在都不是裝備）併進所在地點的掉落表，每場平均掉落率不變；五個地點各一隻指定的舊稀有怪的掉落改由新的稀有怪帶著。
- **19 招怪物專用技能**（skill-1046～1064），只用現有的技能零件、沒有職業教；另外重用前三個大區的 16 招。50 隻裡有 41 隻帶技能。
- 四個解放任務的擊殺目標從仙人掌（monster-141，會被移除）換成沙海巨蠍（monster-1124）。
- 被移除的怪裡有規格例子與測試借用的樣本（天使 monster-32、水妖精 monster-202、怒神像 monster-190 等）：規格的例子換成留在禁區的原版怪；測試照「測試不讀正式內容、正式內容只留結構檢查」處理。原本由 monster-399 掉的背包擴充券併進久遠戰場的掉落表。
- 新的規格 `doom-kingdom-monsters` 只寫結構上的規定，名單與數值表放在 design.md，不寫逐筆對照的測試；`monster-baseline` 的基準表加上這五個地點。
- 大區、地點、分區、地區蛋的名稱都不動；新怪這次不出圖（EBO-design 另外在畫），畫面顯示怪物佔位圖與通用怪物戰鬥圖。

不推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）的任何一條；等級、稀有怪、掉落合併的做法都照已封存的 wild-frontier-monsters 與 monster-baseline-retune。

## Capabilities

### New Capabilities

- `doom-kingdom-monsters`: 末日王城（大區 `doom`）五個地點的等級排法與建議等級、每個地點十隻重做怪物與一隻稀有怪的結構規定、怪物專用技能的共同寫法、怪物的魔法出手可以吸血、舊怪的移除與掉落的去處、新怪在圖匯入前顯示佔位圖。

### Modified Capabilities

- `monster-baseline`: 基準線加上末日王城的五個地點（第 9～13 個）。
- `wog-content-import`: 一般怪照原版的例外加上地點 10、5、6、14、21；自訂內容加上 monster-1124～1173 與 skill-1046～1064；借天使、水妖精、怒神像、魔王史萊姆、monster-399 的例子換成禁區的怪。
- `monster-levels`: 「既有內容維持原本強度」排除這五個地點的一般怪；例子換成蝸牛巨獸。
- `equipment-drops`: 「其他掉落不變」的例子表換成禁區的三隻怪。
- `content-draft`: 內容檔用完整名稱、後台改稀有度、試算表填稀有度的例子換成蝸牛巨獸。
- `region-eggs`: 寫 `rarity` 的大區加上末日王城；只有蛋的地點剩禁區的四個。
- `skill-strikes`: 有出手的技能名單加上這次 12 招新的怪物攻擊技能。
- `battle-turn-flow`: 不套用暫定角色與冷卻規則的技能範圍擴到 skill-1064。
- `tier-two-priest-skills`: 「怪物仍保有舊技能」的例子換成 monster-364。
- `bag-capacity`: 背包擴充券在久遠戰場的來源從 monster-399 改成地點的掉落表。

## Impact

- content：`backend/content/` 的 `monsters.json`、`encounters.json`、`monster-skills.json`、`skills.json`、`world.json`。
- 不動 Domain、Application、Infrastructure、Api、frontend、admin 的程式。
- Tests：`backend/EndlessBattle.Tests` 裡借這五個地點的舊怪當樣本或釘牠們的測試；`tools/content-sheet/src/tables.test.ts` 借 monster-13 的那一條。
- 文件：`docs/research/wog45/gaps.md`（保留的自訂內容、移出的紀錄）。
- 不動資料庫（不寫 migration）、不匯入圖片、不動內容圖清單。
- 平衡報告的基準會變（五個地點的對手全換），做完重存。
- 做完後仍不能部署 NAS（禁區的怪物還沒重做）。
