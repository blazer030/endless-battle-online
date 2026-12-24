## 1. 基準與新技能

- [x] 1.1 記下動工前的基準並確認起點是綠的：讀 `backend/content` 得到怪物、遭遇列、怪物技能列、技能的筆數，與 design「分段做，中間的狀態都載得起來」表的「2026-12-24」欄相同（287、476、310、157），並確認 design「編號：怪物 monster-1084～1123、技能 skill-1031～1045」的兩段編號沒有被佔用。驗證：`cd backend && dotnet test` 全綠；數字或編號不符就回報並停下，不往下做。
- [x] 1.2 [after: 1.1] 規格「Monster skills can drain, stun with a physical strike and strike three times」：怪物可以用吸血、物理暈眩、物理三連擊三種寫法。新增測試類別 `WildFrontierSkillPartsTests`（內容由測試自己組，不讀正式內容），依序一次一條：`Draining_strike_heals_the_monster`、`Draining_strike_that_misses_heals_nothing`、`Physical_strike_stuns`、`Three_physical_hits`，數字照規格情境。這三種寫法用的是現有零件，預期不必改 Domain 就通過；有任何一條載不起來或行為不符，照 design「怪物專用技能：15 招新的，重用 12 招」回報並停下，不改 Domain。驗證：四條測試綠、`dotnet test` 全綠。
- [x] 1.3 [after: 1.2] 規格「Wild frontier monster skills are monster-only」：`skills.json` 多出 skill-1031～1045 共 15 招，名稱、種類、冷卻、SP、8 級的數值、每一級的寫法與說明文字照 design「怪物專用技能：15 招新的，重用 12 招」的兩張表，其餘欄位照 skill-1012～1030 的寫法。先寫新測試類別 `WildFrontierStructureTests` 的 `Skills_are_written_the_same_way` 與 `No_job_or_weapon_uses_them`（讀正式內容、只查結構，先紅），再加內容轉綠。同一項裡把既有的兩條名單測試照改過的條文更新：規格「Attack skill levels can define a strike」的「Only the new skills have strikes」加上 11 招有出手的新技能，規格「Existing skills carry a provisional role and cooldown」的例外範圍擴到 skill-1045 並加上 `wild-frontier-monsters`；`Tests/Support/CustomContent.cs` 怪物專用技能的範圍一併擴到 skill-1045。驗證：上述測試綠、`dotnet test` 全綠、技能筆數 172。

## 2. 改名

- [x] 2.1 [after: 1.3] 規格「The third area is 蠻荒邊境 and place 9 is 星落河谷」的出身部分：建角的出身選項 3 顯示「蠻荒邊境」、編號不變，迎接台詞改成「從蠻荒邊境一路過來，辛苦了！」（design「改名：大區「蠻荒邊境」、地點 9「星落河谷」」）。先把 `PublicEndpointsTests` 裡出身選項的期望改成 `3:蠻荒邊境`（紅），再改 Domain 的 `CharacterOptions` 轉綠；前端只改 `frontend/src/ui/create/flavor.ts` 那一句。`frontend/src/ui/create/CreateSubmit.test.tsx`、`frontend/src/test/fixtures.ts`、`frontend/src/ui/companions/HallPage.test.tsx` 裡的「熱帶雨林」「星河異界」打開確認是不是測試自己的假資料：是就不動，不是就照同樣原則改，結果寫進回報。驗證：`PublicEndpointsTests` 綠、`cd frontend && pnpm check` 通過。
- [x] 2.2 [after: 2.1] 規格「The third area is 蠻荒邊境 and place 9 is 星落河谷」的內容部分：`world.json` 大區 `jungle` 的名稱是「蠻荒邊境」、四個解放任務的標題是「解放蠻荒邊境・N 星」、地點 9 叫「星落河谷」且分區依序是流星之丘、銀砂河灘、三角洲、河源裂谷；`items.json` 的 `region-egg-9` 叫「星落河谷的蛋」；代號、地點編號、分區順序都不動（design「改名：大區「蠻荒邊境」、地點 9「星落河谷」」的表）。照 design「規格只寫結構，名單與數值留在這份設計」，不新增釘名稱的測試；情境「A character keeps its place through the rename」由編號不變保證，不另寫測試。驗證：既有的解放任務標題測試（標題跟著大區名稱）與 `dotnet test` 全綠；`cd tools/content-sheet && pnpm check` 通過；改到的名稱列在回報裡，供主 session 在 9.1 核對。

## 3. 先把借樣本的測試改掉（內容還沒動，前後都綠）

- [x] 3.1 [after: 2.2] 結構性變更，單獨以結構性變更 commit，前後 `dotnet test` 都要綠：admin API 的測試（`AdminMonsterTests`、`AdminEncounterTests`、`AdminContentUpdateTests`、`AdminSkillTests`）不再借正式內容的 monster-10 腐蝕龍與它的遭遇列、技能列當資料，改用測試內容或測試自己組的內容；測試名稱與驗的規則不變（design「被這次移除波及的測試怎麼處理」原則 1）。驗證：這四個類別綠，且之後把 monster-10 從正式內容拿掉時不再受影響（用 grep 確認四個檔案不再出現 `monster-10` 對正式內容的斷言）。
- [x] 3.2 [after: 3.1] 結構性變更，單獨以結構性變更 commit：其餘借 monster-10、monster-137 驗規則的測試照 design「被這次移除波及的測試怎麼處理」處理——`JsonGameContentTests`、`EncounterContentTests`、`OfficialSkillTests` 裡「發動率取代機率」那一條、`BalanceReportServiceTests`（有用到地點 4、9、11、16 才改）、`tools/content-sheet/src/tables.test.ts` 讀正式內容的那一組，改用測試內容或測試自己的假內容（原則 1）；`OfficialContentSnapshotTests` 與其他只是釘 monster-10 數值的斷言、`KnightSkillsTests.Monsters_still_use_the_old_counter` 照原則 2 刪掉。驗證：`dotnet test` 全綠、`cd tools/content-sheet && pnpm check` 通過；每一處改法（哪個測試、照哪一條原則、現在由什麼守住）列進回報。
- [x] 3.3 [after: 3.2] 規格例子換樣本（design「樣本：規格的例子換成天使與水妖精，測試改用測試內容」）：對應規格「Official content comes from the WOG 4.5 records」的例子（天使 monster-32）、「Monster and weapon skills are imported」的三個情境（monster-32 帶 skill-71、monster-202 帶 skill-198）、「Existing content keeps its strength」的「A converted monster」、「The official content drops no equipment」的例子表、「Content files use complete names」的「天使 and 戰士」、「job-13 is 祈禱師 and teaches three skills」的「Old skills stay with monsters and weapons」，把 `WogImportTests`、`EquipmentDropsTests`、`PriestSkillsTests` 與對應的載入測試裡的期望值換成規格新的例子。天使與水妖精現在就在正式內容裡，所以換完就是綠的。驗證：這些測試綠、`dotnet test` 全綠。

## 4. 迷霧森林：Lv 41～45

- [x] 4.1 [after: 3.3] 地點 4 換成 monster-1084～1093：照 design「名單與各地點的特色」「定位怎麼變成數字」的 Lv 1 數值表加怪物紀錄，照「等級區間：每個地點五級，每個分區兩級，相鄰分區重疊一級」的表加 14 列遭遇列、建議等級改 41～45，照技能列的表加 8 列；照 design「解放任務的目標換成林梢風刃獵手」把大區 `jungle` 四個解放任務的目標換成 monster-1086（門檻 無、53、67、84，數量 30，不寫釘目標的測試）；再照 design「舊的 59 隻一般怪從內容移除」移除地點 4 的 18 隻舊怪與牠們的遭遇列、技能列，照「稀有怪帶著指定舊稀有怪的掉落」「其餘舊怪的掉落併成地點的掉落表」把掉落放到 monster-1093 與地點 4 的掉落表。先在 `WildFrontierStructureTests` 寫依地點參數化的結構檢查並只開地點 4（先紅）：`Ten_monsters_per_place`、`One_rare_monster_per_place`（規格「Each wild frontier place has ten redesigned monsters and one of them is rare」）、`Levels_per_sub_place`（規格「Wild frontier monsters are met at levels 41 to 60」）、`Rows_of_the_wild_frontier_monsters`、`Shape_of_the_drop_tables`（規格「Drops of the removed monsters stay obtainable in their place」的形狀與併算的例子；併算例子用假資料測試併算用的小函式或直接驗算式）。同一項處理因這次移除而變紅的既有測試：`WogImportTests` 的 `RemovedMonsters` 加上這 18 隻、`CustomContent.RedesignedMonsterIds` 擴到 monster-1123、規格「Existing content keeps its strength」的排除地點加上 4、規格「Monsters carry a rarity and a hatchable flag」與「A place drops only its own egg」的官方內容情境照改過的條文（不再釘編號清單與 287）、釘筆數的斷言照原則 2 刪。驗證：地點 4 的結構檢查綠、`dotnet test` 全綠；用腳本重算地點 4 的掉落表並和 design 的清單逐項相同（不同就回報並停下）；筆數是 279、467、298。

## 5. 無淵洞窟：Lv 46～50

- [x] 5.1 [after: 4.1] 地點 11 換成 monster-1094～1103，做法與 4.1 相同（不含解放目標）：加 10 隻怪、14 列遭遇列、7 列技能列、建議等級 46～50；移除 14 隻舊怪與牠們的遭遇列、技能列；monster-1103 帶指定舊稀有怪的掉落，其餘併進地點 11 的掉落表。先在 `WildFrontierStructureTests` 開地點 11 的案例（先紅）再改內容；`RemovedMonsters` 與排除地點跟著加。驗證：地點 11 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 275、455、285。

## 6. 冷峰寒地：Lv 51～55

- [x] 6.1 [after: 5.1] 地點 16 換成 monster-1104～1113，做法與 5.1 相同：加 10 隻怪、15 列遭遇列、7 列技能列、建議等級 51～55；移除 14 隻舊怪與牠們的遭遇列、技能列；monster-1113 帶指定舊稀有怪的掉落，其餘併進地點 16 的掉落表。先在 `WildFrontierStructureTests` 開地點 16 的案例（先紅）。驗證：地點 16 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 271、442、277。

## 7. 星落河谷：Lv 56～60

- [x] 7.1 [after: 6.1] 地點 9 換成 monster-1114～1123，做法與 5.1 相同：加 10 隻怪、14 列遭遇列、7 列技能列、建議等級 56～60；移除 13 隻舊怪與牠們的遭遇列、技能列；monster-1123 帶指定舊稀有怪的掉落，其餘併進地點 9 的掉落表。先在 `WildFrontierStructureTests` 開地點 9 的案例（先紅），並補上 `No_monster_is_left_without_an_encounter`。規格「Official content comes from the WOG 4.5 records」新增的情境「The wild frontier's ordinary monsters are not original records」在這裡補測試。驗證：四個地點的結構檢查都綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 268、428、262、技能 172。

## 8. 收尾

- [x] 8.1 [after: 7.1] 規格「Custom content without an original counterpart is kept」：`docs/research/wog45/gaps.md` 的保留的自訂內容列出 monster-1084～1123 與 skill-1031～1045 及原因，並照 design「移出的紀錄怎麼記」在魔法王國那一節之後加「蠻荒邊境怪物重做移出的紀錄」（條列 59 隻舊怪編號、寫明大區與地點 9 改了名）。先在讀 `gaps.md` 的既有測試旁加情境「The wild frontier monsters are listed as kept custom content」的測試（先紅）再改文件。驗證：該測試綠、`dotnet test` 全綠。
- [x] 8.2 [after: 8.1] 四個地點的平衡報告與互轉：用後台的平衡報告（或它的 Application 服務）對地點 4、11、16、9 各跑一次，把勝率、每場回合數、每小時經驗回報出來，只回報不調數值；重存平衡報告基準；`cd tools/content-sheet && pnpm cli export` 再 `pnpm cli import` 之後 `git status backend/content` 沒有變動。驗證：基準相關測試綠、互轉後內容無差異，數字寫進回報。
- [x] 8.3 [after: 8.2] 規格「Wild frontier monsters show the placeholder images until their images are imported」與 design「圖、地圖底圖與戰鬥背景另外安排」「地區蛋與存檔裡的舊物種寵物不用處理」：這次不匯入圖、不動清單、不寫 migration。驗證：`grep -c "monster-10[89][0-9]\|monster-11[012][0-9]" frontend/src/assets/content-manifest.json` 沒有 monster-1084～1123 的鍵；`frontend/src/render/contentAssets.test.ts` 已有「清單沒有的怪物回傳佔位圖與通用戰鬥圖」的測試就不加，沒有就用假清單補一條；`git diff --stat` 裡沒有 `backend/db/`。
- [x] 8.4 [after: 8.3] 交付前的整體檢查與回報：`./scripts/check.sh` 以 exit code 0 通過（前景執行、看 exit code）；回報列出照 design「被這次移除波及的測試怎麼處理」刪掉或改寫的每一條測試、沒有測試的規格情境（「The world carries the new names」「Nothing the removed monsters dropped is lost」由主 session 核對）、各段結束時的筆數、平衡報告數字。

## 9. 主 session 驗收（不交 EBO-dev）

- [x] 9.1 [after: 8.4] 主 session 用腳本核對內容檔：40 隻怪的名稱與 Lv 1 數值、57 列遭遇列、29 列技能列、15 招技能每一級的數值、四隻稀有怪的掉落、四個地點的掉落表、解放目標與改名，都和 design 的表逐項相同；拿動工前的 commit 對現在的內容核對規格「Drops of the removed monsters stay obtainable in their place」的「Nothing the removed monsters dropped is lost」（每一種道具都還在原地點、每場平均掉落率不變）與情境「The world carries the new names」。驗證：腳本輸出零差異，有差異就交回 EBO-dev。
- [x] 9.2 [after: 9.1] 主 session 實機確認（design 的 Implementation Contract「做完之後觀察得到的行為」）：地圖顯示「蠻荒邊境」「星落河谷」與新分區名、四個地點的建議等級；在四個地點各冒險到遇見該分區的新怪、名牌等級在區間內、戰報出現新技能名稱、怪物顯示佔位圖與通用戰鬥圖而沒有破圖；解放任務標題與目標；建角出身第三個選項是「蠻荒邊境」；地圖底圖上有沒有畫死的舊名稱（有就另請 EBO-design 處理）。驗證：逐項截圖確認。
- [x] 9.3 [after: 9.2] 主 session 在最新的 HEAD 重跑 `./scripts/check.sh`，exit code 0。
