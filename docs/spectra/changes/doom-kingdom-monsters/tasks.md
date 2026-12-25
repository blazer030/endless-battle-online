## 1. 基準與新技能

- [x] 1.1 記下動工前的基準並確認起點是綠的：讀 `backend/content` 得到怪物、遭遇列、怪物技能列、技能的筆數，與 design「分段做，中間的狀態都載得起來」表的「動工前」欄相同（268、428、262、172），並確認 design「編號接在蠻荒邊境之後」的兩段編號（monster-1124～1173、skill-1046～1064）沒有被佔用、design「範圍是末日王城的五個地點，名稱都不動」的五個地點與分區名稱和 `world.json` 相同。驗證：`cd backend && dotnet test` 全綠；數字、編號或名稱不符就回報並停下，不往下做。
- [x] 1.2 [after: 1.1] 規格「A monster's magic strike can drain」：怪物的魔法出手命中後回復造成傷害一部分的 HP。新增測試類別 `DoomKingdomSkillPartsTests`（內容由測試自己組，不讀正式內容），依序一次一條：`Draining_magic_strike_heals_the_monster`、`Draining_magic_strike_that_is_resisted_heals_from_the_halved_damage`（魔法出手必中，所以沒有「沒打中」的情境），數字照規格情境。用的是現有零件，預期不必改 Domain 就通過；載不起來或行為不符，照 design「怪物專用技能有新增的也有重用的」回報並停下，不改 Domain。驗證：兩條測試綠、`dotnet test` 全綠。
- [x] 1.3 [after: 1.2] 規格「Doom kingdom monster skills are monster-only」：`skills.json` 多出 skill-1046～1064 共 19 招，名稱、種類、冷卻、SP、8 級的數值、每一級的寫法與說明文字照 design「怪物專用技能有新增的也有重用的」的兩張表，其餘欄位照 skill-1031～1045 的寫法。先寫新測試類別 `DoomKingdomStructureTests` 的 `Skills_are_written_the_same_way` 與 `No_job_or_weapon_uses_them`（讀正式內容、只查結構，先紅；照 `WildFrontierStructureTests` 的寫法），再加內容轉綠。同一項裡把既有的兩條名單測試照改過的條文更新：規格「Attack skill levels can define a strike」的「Only the new skills have strikes」加上 12 招有出手的新技能，規格「Existing skills carry a provisional role and cooldown」的例外範圍擴到 skill-1064 並加上 `doom-kingdom-monsters`；`Tests/Support/CustomContent.cs` 的怪物專用技能範圍擴到 skill-1064。驗證：新舊測試綠、`dotnet test` 全綠；技能筆數是 191；`cd tools/content-sheet && pnpm check` 通過。

## 2. 先把借樣本的測試改掉（內容還沒動，前後都綠）

- [x] 2.1 [after: 1.3] 結構性變更，單獨以結構性變更 commit，前後 `dotnet test` 都要綠：借這五個地點的舊怪驗規則的測試，照 design「被這次移除波及的測試怎麼處理」原則 1 改用測試內容或測試自己組的內容，測試名稱與驗的規則不變——`EncounterContentTests` 驗載入規則的部分、`BalanceReportServiceTests`（有用到地點 5、6、10、14、21 才改）、`AdminMonsterTests` 改稀有度那一條與 `tools/content-sheet/src/tables.test.ts` 填稀有度那一條（這兩條做不到就照規格「Monster records carry rarity and the hatchable flag」「The content sheet carries the new fields」改過的情境換成 monster-349，回報寫明）；`OfficialContentSnapshotTests` 與其他只是釘舊怪數值的斷言照原則 2 刪掉。`tools/assets/src/missing.test.ts` 的 monster-44 打開確認是不是假資料，結果寫進回報。驗證：`dotnet test` 全綠、`cd tools/content-sheet && pnpm check` 通過；每一處改法（哪個測試、照哪一條原則、現在由什麼守住）列進回報。
- [x] 2.2 [after: 2.1] 規格例子換樣本（design「規格例子的樣本換成禁區的怪」的表）：對應規格「Official content comes from the WOG 4.5 records」的例子（蝸牛巨獸 monster-349）、「Monster and weapon skills are imported」的四個情境（monster-349 帶 skill-51、monster-364 帶 skill-192、monster-351 的祝福之曲）、「Data the rules cannot use is listed」的 monster-398、「Missions, monsters and recipes use the extended rules」的「Monsters without sub-places are imported」（monster-384，地點 20 沒有分區）、「Existing content keeps its strength」的「A converted monster」、「The official content drops no equipment」的例子表（monster-349、370、375）、「Content files use complete names」的「蝸牛巨獸 and 戰士」、「job-13 is 祈禱師 and teaches three skills」的「Old skills stay with monsters and weapons」，把 `WogImportTests`、`EquipmentDropsTests`、`PriestSkillsTests`、`EncounterContentTests` 與對應的載入測試裡的期望值換成規格新的例子。這些怪現在就在正式內容裡，所以換完就是綠的；有哪一個例子和內容或 `docs/research/wog45/data/monsters.json` 對不上，回報並停下。驗證：這些測試綠、`dotnet test` 全綠。

## 3. 灼熱荒漠：Lv 31～35

- [x] 3.1 [after: 2.2] 地點 10 換成 monster-1124～1133：照 design「名單與各地點的特色」「數值是地點基準乘定位倍率」「經驗一個地點比一個地點多」的 Lv 1 數值表加怪物紀錄，照「等級照基準線往後接」的表加 15 列遭遇列、建議等級改 61～65，照技能列的表加 8 列；照 design「解放任務的目標換成沙海巨蠍」把大區 `doom` 四個解放任務的目標換成 monster-1124（門檻 無、43、57、74，數量 30，不寫釘目標的測試）；再照 design「舊的一般怪從內容移除」移除地點 10 的 14 隻舊怪與牠們的遭遇列、技能列，照「稀有怪帶著指定舊稀有怪的掉落」「其餘舊怪的掉落併成地點的掉落表」把掉落放到 monster-1133 與地點 10 的掉落表（用腳本從移除前的內容算，和 design 的清單逐項比對）。先在 `DoomKingdomStructureTests` 寫依地點參數化的結構檢查並只開地點 10 的案例（先紅）：規格「Each doom kingdom place has ten redesigned monsters and one of them is rare」的 `Ten_monsters_per_place`、`One_rare_monster_per_place`，規格「Doom kingdom monsters are met at levels 31 to 39」的 `Levels_per_sub_place`、`Recommended_levels`，規格「Doom kingdom monster skills are monster-only」的 `Rows_of_the_doom_kingdom_monsters`，規格「Drops of the removed doom kingdom monsters stay obtainable in their place」的 `Shape_of_the_drop_tables` 與用假資料的 `Merged_drop_rarity`。照 design「移出的紀錄怎麼記」把 14 隻舊怪加進 `WogImportTests` 的 `RemovedMonsters`、`CustomContent.RedesignedMonsterIds` 擴到 monster-1173；規格「Existing content keeps its strength」「Monsters carry a rarity and a hatchable flag」「A place drops only its own egg」對應的測試照改過的條文更新（排除的地點、稀有怪所屬的大區、只有蛋的地點）；其他因此變紅的測試照 design「被這次移除波及的測試怎麼處理」處理。驗證：地點 10 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 264、417、252。

## 4. 古代遺跡：Lv 32～36

- [x] 4.1 [after: 3.1] 地點 5 換成 monster-1134～1143，做法與 3.1 相同（不含解放目標）：加 10 隻怪、15 列遭遇列、8 列技能列、建議等級 66～70；移除 14 隻舊怪與牠們的遭遇列、技能列；monster-1143 帶指定舊稀有怪的掉落，其餘併進地點 5 的掉落表。先在 `DoomKingdomStructureTests` 開地點 5 的案例（先紅）再改內容；`RemovedMonsters` 與排除地點跟著加。規格「A later place never has a lower level 1 baseline」改過的基準表與新增的情境「The doom kingdom continues the sequence」（monster-1139 遺跡黑衛）：這條規格現在沒有測試（2026-12-25 查過測試專案），照「正式內容只留結構檢查」不新增釘數值的測試，由主 session 在 9.1 用腳本核對，回報列為「沒有測試、由主 session 核對」。驗證：地點 5 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 260、410、246。

## 5. 久遠戰場：Lv 33～37

- [x] 5.1 [after: 4.1] 地點 6 換成 monster-1144～1153，做法與 4.1 相同：加 10 隻怪、14 列遭遇列、8 列技能列、建議等級 71～75；移除 25 隻舊怪與牠們的遭遇列、技能列；monster-1153 帶指定舊稀有怪的掉落，其餘併進地點 6 的掉落表。規格「No depot or bank」改過的情境「Monster drop replaced」：背包擴充券不再由 monster-399 掉，改在地點 6 的掉落表（`dropRarity` 8880，design「其餘舊怪的掉落併成地點的掉落表」），`ItemTableTests` 對應的測試照改過的情境更新。先在 `DoomKingdomStructureTests` 開地點 6 的案例（先紅）。驗證：地點 6 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 245、380、223。

## 6. 失落古船：Lv 34～38

- [x] 6.1 [after: 5.1] 地點 14 換成 monster-1154～1163，做法與 4.1 相同：加 10 隻怪、15 列遭遇列、8 列技能列、建議等級 76～80；移除 18 隻舊怪與牠們的遭遇列、技能列；monster-1163 帶指定舊稀有怪的掉落，其餘併進地點 14 的掉落表。先在 `DoomKingdomStructureTests` 開地點 14 的案例（先紅）。驗證：地點 14 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 237、360、205。

## 7. 血之魔域：Lv 35～39

- [x] 7.1 [after: 6.1] 地點 21 換成 monster-1164～1173，做法與 4.1 相同：加 10 隻怪、15 列遭遇列、10 列技能列（上古魔君有兩列）、建議等級 81～85；移除 16 隻舊怪與牠們的遭遇列、技能列；monster-1173 帶指定舊稀有怪（monster-428）的掉落，其餘併進地點 21 的掉落表。先在 `DoomKingdomStructureTests` 開地點 21 的案例（先紅），並補上 `No_monster_is_left_without_an_encounter`。規格「Official content comes from the WOG 4.5 records」新增的情境「The doom kingdom's ordinary monsters are not original records」在這裡補測試。驗證：五個地點的結構檢查都綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 231、343、178、技能 191。

## 8. 收尾

- [x] 8.1 [after: 7.1] 規格「Custom content without an original counterpart is kept」：`docs/research/wog45/gaps.md` 的保留的自訂內容列出 monster-1124～1173 與 skill-1046～1064 及原因，並照 design「移出的紀錄怎麼記」在蠻荒邊境那一節之後加「末日王城怪物重做移出的紀錄」（條列 87 隻舊怪編號）。先在讀 `gaps.md` 的既有測試旁加情境「The doom kingdom monsters are listed as kept custom content」的測試（先紅）再改文件。驗證：該測試綠、`dotnet test` 全綠。
- [x] 8.2 [after: 8.1] 五個地點的平衡報告與互轉：用後台的平衡報告（或它的 Application 服務）對地點 10、5、6、14、21 各跑一次，把勝率、每場回合數、每小時經驗回報出來，和 design「經驗一個地點比一個地點多」的表對照，只回報不調數值；重存平衡報告基準；`cd tools/content-sheet && pnpm cli export` 再 `pnpm cli import` 之後 `git status backend/content` 沒有變動。驗證：基準相關測試綠、互轉後內容無差異，數字寫進回報。
- [ ] 8.3 [after: 8.2] 規格「Doom kingdom monsters show the placeholder images until their images are imported」與 design「圖另外安排」「地區蛋與存檔裡的舊物種寵物不用處理」：這次不匯入圖、不動清單、不寫 migration。驗證：`frontend/src/assets/content-manifest.json` 沒有 monster-1124～1173 的鍵；`frontend/src/render/contentAssets.test.ts` 已有「清單沒有的怪物回傳佔位圖與通用戰鬥圖」的測試就不加，沒有就用假清單補一條；`git diff --stat` 裡沒有 `backend/db/` 與產品程式。
- [ ] 8.4 [after: 8.3] 交付前的整體檢查與回報：`./scripts/check.sh` 以 exit code 0 通過（前景執行、看 exit code）；回報列出照 design「被這次移除波及的測試怎麼處理」刪掉或改寫的每一條測試、沒有測試的規格情境（「Nothing the removed monsters dropped is lost」由主 session 核對）、各段結束時的筆數、平衡報告數字。

## 9. 主 session 驗收（不交 EBO-dev）

- [ ] 9.1 [after: 8.4] 主 session 用腳本核對內容檔（design「規格只寫結構，名單與數值留在這份設計」）：50 隻怪的名稱與 Lv 1 數值、74 列遭遇列、42 列技能列、19 招技能每一級的數值、五隻稀有怪的掉落、五個地點的掉落表、解放目標與建議等級，都和 design 的表逐項相同；規格「A later place never has a lower level 1 baseline」的基準表與情境「The doom kingdom continues the sequence」用同一支腳本核對；拿動工前的 commit 對現在的內容核對規格「Drops of the removed doom kingdom monsters stay obtainable in their place」的「Nothing the removed monsters dropped is lost」（每一種道具都還在原地點、每場平均掉落率不變）。驗證：腳本輸出零差異，有差異就交回 EBO-dev。
- [ ] 9.2 [after: 9.1] 主 session 實機確認（design 的 Implementation Contract「做完之後觀察得到的行為」）：地圖上五個地點的建議等級；在五個地點各冒險到遇見該分區的新怪、名牌等級在區間內、戰報出現新技能名稱、怪物顯示佔位圖與通用戰鬥圖而沒有破圖；解放任務的目標是沙海巨蠍。驗證：逐項截圖確認。
- [ ] 9.3 [after: 9.2] 主 session 在最新的 HEAD 重跑 `./scripts/check.sh`，exit code 0。
