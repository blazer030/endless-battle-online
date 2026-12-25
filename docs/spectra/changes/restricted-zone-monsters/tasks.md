## 1. 基準、零件驗證與新技能

- [ ] 1.1 記下動工前的基準並確認起點是綠的：讀 `backend/content` 得到怪物、遭遇列、怪物技能列、技能的筆數，與 design「分段做，中間的狀態都載得起來」表的「動工前」欄相同（231、343、178、191），並確認 design「編號接在末日王城之後」的兩段編號（monster-1174～1211、skill-1065～1087）沒有被佔用、design「範圍是禁區的四個地點，名稱都不動」的四個地點與分區名稱和 `world.json` 相同（地點 20 沒有分區）。驗證：`cd backend && dotnet test` 全綠；數字、編號或名稱不符就回報並停下，不往下做。
- [ ] 1.2 [after: 1.1] 規格「Skill parts the restricted zone monsters use act for a monster caster」：新增測試類別 `RestrictedZoneSkillPartsTests`（內容由測試自己組，不讀正式內容），照 design「特色用現有的欄位與零件表達」與規格的五個情境依序一次一條：`A_monster_with_the_passive_strikes_first`、`A_skill_with_a_hit_point_condition_waits`、`A_monster_reflects_damage`、`A_monster_cleanses_itself`、`A_monster_strikes_with_both_damages_and_with_a_true_share`，數字照規格情境。用的是現有零件，預期不必改 Domain 就通過；任何一條載不起來或行為不符，照 design「怪物專用技能有新增的也有重用的」回報並停下，不改 Domain。驗證：五條測試綠、`dotnet test` 全綠。
- [ ] 1.3 [after: 1.2] 規格「Restricted zone monster skills are monster-only」：`skills.json` 多出 skill-1065～1087 共 23 招，名稱、種類、冷卻、SP、8 級的數值、每一級的寫法與說明文字照 design「怪物專用技能有新增的也有重用的」的兩張表與兩個例外（skill-1067 多一個 `HitPointsBelow` 50 的條件；skill-1077 是只有 1 級的被動技能），其餘欄位照 skill-1046～1064 與現有同零件技能的寫法。先寫新測試類別 `RestrictedZoneStructureTests` 的 `Active_skills_are_written_the_same_way`、`The_passive_skill`、`No_job_or_weapon_uses_them`（讀正式內容、只查結構，先紅；照 `DoomKingdomStructureTests` 的寫法），再加內容轉綠。同一項裡把既有的兩條名單測試照改過的條文更新：規格「Attack skill levels can define a strike」的名單加上 15 招有出手的新技能，規格「Existing skills carry a provisional role and cooldown」的例外範圍擴到 skill-1087 並加上 `restricted-zone-monsters`；`Tests/Support/CustomContent.cs` 的怪物專用技能範圍擴到 skill-1087。驗證：新舊測試綠、`dotnet test` 全綠；技能筆數是 214；`cd tools/content-sheet && pnpm check` 通過。

## 2. 先把借樣本的測試改掉（內容還沒動，前後都綠）

- [ ] 2.1 [after: 1.3] 結構性變更，單獨以結構性變更 commit，前後 `dotnet test` 都要綠：照 design「借原版怪當樣本的規格條文與測試怎麼處理」的原則與表，把借禁區舊怪當樣本的測試先處理掉——驗規則的改用測試內容或測試自己組的內容（原則 1）；`WogImportTests` 的 `Monsters_KeepOriginalValues`、`OfficialMonsters_CarrySpirit`、`Import_MonsterSkills_MatchOriginal`、`Import_WritesMonsterWithoutSubPlaces`、`EncounterContentTests` 的 `A_converted_monster` 與規格「Existing content keeps its strength」其他情境的測試、`EquipmentDropsTests` 借 monster-349、370、375 的例子表、`OfficialContentSnapshotTests` 釘舊怪數值的斷言刪掉（原則 2、3）；`PriestSkillsTests` 借 monster-364 的斷言改成規格「job-13 is 祈禱師 and teaches three skills」改過的情境裡現在就成立的部分（skill-192 還在 `skills.json`）；規格「Data the rules cannot use is listed」與「Monster and weapon skills are imported」留下的兩件 `gaps.md` 紀錄（398 的掉落 2277、351 的祝福之曲 Lv1）各留一條斷言。`Tests/Api/Admin/` 與 `tools/content-sheet/src/tables.test.ts` 打開確認有沒有借 monster-349，有就照規格「Content files use complete names」「Monster records carry rarity and the hatchable flag」「The content sheet carries the new fields」改過的情境處理。驗證：`dotnet test` 全綠、`cd tools/content-sheet && pnpm check` 通過；每一處改法（哪個測試、照哪一條原則、現在由什麼守住）列進回報。

## 3. 廢棄洞窟：Lv 37～41

- [ ] 3.1 [after: 2.1] 地點 17 換成 monster-1174～1183：照 design「名單與各地點的特色」「數值是地點基準乘定位倍率」「基準沿用末日王城的坡度，不跳 1.5 倍」「經驗一個地點比一個地點多」的 Lv 1 數值表加怪物紀錄，照「等級照基準線往後接，建議等級每個地點十級」的表加 14 列遭遇列、建議等級改 86～95，照技能列的表加 10 列；照 design「解放任務的目標換成無臉礦工」把大區 `restricted` 四個解放任務的目標換成 monster-1174（門檻 無、49、63、80，數量 30，不寫釘目標的測試）；再照 design「原版怪物全部從內容移除」移除地點 17 的 13 隻舊怪與牠們的遭遇列、技能列，照「稀有怪帶著指定舊稀有怪的掉落」「其餘舊怪的掉落併成地點的掉落表」把掉落放到 monster-1183 與地點 17 的掉落表（用腳本從移除前的內容算，和 design 的清單逐項比對）。先在 `RestrictedZoneStructureTests` 寫依地點參數化的結構檢查並只開地點 17 的案例（先紅）：規格「Each restricted zone place has its redesigned monsters and one of them is rare」的 `Monsters_per_place`、`One_rare_monster_per_place`，規格「Restricted zone monsters are met at levels 37 to 44」的 `Levels_per_sub_place`，規格「Restricted zone monster skills are monster-only」的 `Rows_of_the_restricted_zone_monsters`，規格「Drops of the removed restricted zone monsters stay obtainable in their place」的 `Shape_of_the_drop_tables` 與用假資料的 `Merged_drop_rarity`。照 design「移出的紀錄怎麼記」把 13 隻舊怪加進 `WogImportTests` 的 `RemovedMonsters`、`CustomContent.RedesignedMonsterIds` 擴到 monster-1211；規格「Monsters carry a rarity and a hatchable flag」「A place drops only its own egg」「The official content drops no equipment」對應的測試照改過的條文更新；其他因此變紅的測試照 design「借原版怪當樣本的規格條文與測試怎麼處理」處理。驗證：地點 17 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 228、334、173。

## 4. 日沒碉堡：Lv 38～42

- [ ] 4.1 [after: 3.1] 地點 18 換成 monster-1184～1193，做法與 3.1 相同（不含解放目標）：加 10 隻怪、14 列遭遇列、10 列技能列、建議等級 96～105；移除 15 隻舊怪與牠們的遭遇列、技能列；monster-1193 帶指定舊稀有怪（monster-364）的掉落，其餘併進地點 18 的掉落表。先在 `RestrictedZoneStructureTests` 開地點 18 的案例（先紅）再改內容；`RemovedMonsters` 跟著加。`PriestSkillsTests` 補上規格「job-13 is 祈禱師 and teaches three skills」改過的情境的後半（monster-364 移除後沒有怪物帶 skill-192）。驗證：地點 18 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 223、319、165。

## 5. 靜止之城：Lv 39～43

- [ ] 5.1 [after: 4.1] 地點 19 換成 monster-1194～1203，做法與 4.1 相同：加 10 隻怪、14 列遭遇列、10 列技能列（先到者有兩列，其中搶先的發動率 100）、建議等級 106～115；移除 15 隻舊怪與牠們的遭遇列、技能列；monster-1203 帶指定舊稀有怪的掉落，其餘併進地點 19 的掉落表。先在 `RestrictedZoneStructureTests` 開地點 19 的案例（先紅）。規格「A later place never has a lower level 1 baseline」改過的基準表與新增的情境「The restricted zone continues the steps of the doom kingdom」（monster-1194 停步的衛兵）：照「正式內容只留結構檢查」不新增釘數值的測試，由主 session 在 9.1 用腳本核對，回報列為「沒有測試、由主 session 核對」。驗證：地點 19 的結構檢查綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 218、308、156。

## 6. 黑曜神廟：Lv 40～44

- [ ] 6.1 [after: 5.1] 地點 20 換成 monster-1204～1211，做法與 4.1 相同，差別是這個地點沒有分區：加 8 隻怪、8 列不寫分區的遭遇列（每列 Lv 40～44）、10 列技能列、建議等級 116～125；移除 15 隻舊怪與牠們的遭遇列、技能列；monster-1211 帶指定舊稀有怪（monster-398）的三項掉落，其餘併進地點 20 的掉落表。先在 `RestrictedZoneStructureTests` 開地點 20 的案例（先紅；`Levels_per_sub_place` 要涵蓋沒有分區的寫法），並補上規格「Each restricted zone place has its redesigned monsters and one of them is rare」的 `No_original_monster_is_left`（每隻怪編號 1001 以上、都有遭遇列，遭遇列與技能列都指到存在的怪）。規格「Official content comes from the WOG 4.5 records」「Missions, monsters and recipes use the extended rules」「Monster and weapon skills are imported」「Four base stats」改過的情境在這裡由 `No_original_monster_is_left` 與既有測試守住，不另外釘個別的怪。驗證：四個地點的結構檢查都綠、`dotnet test` 全綠；腳本重算的掉落表和 design 的清單逐項相同；筆數是 211、301、147、技能 214。

## 7. 文件

- [ ] 7.1 [after: 6.1] 規格「Custom content without an original counterpart is kept」：`docs/research/wog45/gaps.md` 的保留的自訂內容列出 monster-1174～1211 與 skill-1065～1087 及原因，並照 design「移出的紀錄怎麼記」在末日王城那一節之後加「禁區怪物重做移出的紀錄」（條列 58 隻舊怪編號）。先在讀 `gaps.md` 的既有測試旁加情境「The restricted zone monsters are listed as kept custom content」的測試（先紅）再改文件。驗證：該測試綠、`dotnet test` 全綠。

## 8. 收尾

- [ ] 8.1 [after: 7.1] 規格「Restricted zone monsters show the placeholder images until their images are imported」與 design「圖另外安排」「地區蛋與存檔裡的舊物種寵物不用處理」「規格只寫結構，名單與數值留在這份設計」：這次不匯入圖、不動清單、不寫 migration、不建立逐筆對照的測試資料。驗證：`frontend/src/assets/content-manifest.json` 沒有 monster-1174～1211 的鍵；`frontend/src/render/contentAssets.test.ts` 已有「清單沒有的怪物回傳佔位圖與通用戰鬥圖」的測試就不加，沒有就用假清單補一條；`git diff --stat` 裡沒有 `backend/db/` 與產品程式。
- [ ] 8.2 [after: 8.1] 四個地點的平衡報告與互轉：用後台的平衡報告（或它的 Application 服務）對地點 17、18、19、20 各跑一次，把勝率、每場回合數、每小時經驗回報出來，和 design「經驗一個地點比一個地點多」的表對照（靜止之城與黑曜神廟的每小時經驗在 design 裡是換算值，這裡量到的才是實際數字），只回報不調數值；重存平衡報告基準；`cd tools/content-sheet && pnpm cli export` 再 `pnpm cli import` 之後 `git status backend/content` 沒有變動。驗證：基準相關測試綠、互轉後內容無差異，數字寫進回報。
- [ ] 8.3 [after: 8.2] 交付前的整體檢查與回報：`./scripts/check.sh` 以 exit code 0 通過（前景執行、看 exit code）；回報列出照 design「借原版怪當樣本的規格條文與測試怎麼處理」刪掉或改寫的每一條測試、沒有測試的規格情境（「Nothing the removed monsters dropped is lost」「The restricted zone continues the steps of the doom kingdom」由主 session 核對）、各段結束時的筆數、平衡報告數字。

## 9. 主 session 驗收（不交 EBO-dev）

- [ ] 9.1 [after: 8.3] 主 session 用腳本核對內容檔（design「規格只寫結構，名單與數值留在這份設計」）：38 隻怪的名稱與 Lv 1 數值、50 列遭遇列、40 列技能列、23 招技能每一級的數值、四隻稀有怪的掉落、四個地點的掉落表、解放目標與建議等級，都和 design 的表逐項相同；規格「A later place never has a lower level 1 baseline」的基準表與情境「The restricted zone continues the steps of the doom kingdom」用同一支腳本核對；拿動工前的 commit 對現在的內容核對規格「Drops of the removed restricted zone monsters stay obtainable in their place」的「Nothing the removed monsters dropped is lost」（每一種道具都還在原地點、每場平均掉落率不變）。驗證：腳本輸出零差異，有差異就交回 EBO-dev。
- [ ] 9.2 [after: 9.1] 主 session 實機確認（design 的 Implementation Contract「做完之後觀察得到的行為」）：地圖上四個地點的建議等級；在四個地點各冒險到遇見該分區的新怪、名牌等級在區間內、戰報出現新技能名稱、先到者每回合先出手、怪物顯示佔位圖與通用戰鬥圖而沒有破圖；解放任務的目標是無臉礦工。驗證：逐項截圖確認。
- [ ] 9.3 [after: 9.2] 主 session 在最新的 HEAD 重跑 `./scripts/check.sh`，exit code 0。
