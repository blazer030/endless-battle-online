這個變更只動測試與測試規則，沒有產品行為變動。補測試照 TDD 一次一條；每一項結束時 `dotnet test`（或該專案的 `pnpm check`）全綠。新寫的測試一律用假資料（TestContent、Support 的輔助或測試內自建）。

## 1. 後端 Content 資料夾

- [x] 1.1 盤點：`backend/EndlessBattle.Tests/Content/` 裡跑戰鬥或冒險模擬的測試檔（提案時查到 20 個：Assassin、Fighter、Knight、Mage、Minstrel、Priest、Swordsman、TierOneJob 的 SkillsTests，ElementalSwordsman 的 JobTests 與 SkillsBattleTests，Hexer、MagicKingdom、Tamer 的 SkillsBattleTests，TamerRevive、TamerSkillScenario，DoomKingdom、RestrictedZone、WildFrontier 的 SkillPartsTests，EquipmentDrops、MagicKingdomMonsters），逐個測試寫出它實際驗的規則（哪個技能零件、條件或結算行為）以及該規則現有的假資料測試在哪；列成清單回報主 session，沒有對應的標出來。這一項不刪檔
- [x] 1.2 補測試：1.1 盤點出的 8 條沒有假資料測試的規則（G1 命中累加加在魔法傷害、G2 持有者自己有減傷時反射照減傷前算、G3 同一招同時回 HP 與 SP 合成一筆事件、G4 施放時放大的我方增益寵物也拿到放大後的值、G5 同一招兩個可延長的效果都延長、G6 職業的普通攻擊打兩面會帶進戰鬥、G7 屬性優勢加成在被剋與不相干時不生效、G8 下一擊必定暴擊時物理與魔法各用自己的暴擊傷害），各補一條用假資料的測試，放在盤點清單建議的測試檔；補完即綠代表規則本來就對；若是紅的，停下來回報主 session [after: 1.1]
- [x] 1.4 搬測試（結構性，獨立 commit）：`Content/` 裡本來就用測試內容、不讀正式內容的 14 條——`RestrictedZoneSkillPartsTests` 6 條、`WildFrontierSkillPartsTests` 4 條、`DoomKingdomSkillPartsTests` 2 條、`EquipmentDropsTests.ContentWithEquipmentDrops_StillLoadsAndDrops`、`OfficialSkillTests.Monster_and_weapon_skills_take_the_role_of_the_skill_they_name`——搬到規則所屬的資料夾（`Domain/Battle` 等），斷言不改；類別與檔名改成說規則、不帶大區名稱；搬完 `dotnet test` 的測試數不變 [after: 1.2]
- [ ] 1.3 刪除 `backend/EndlessBattle.Tests/Content/` 整個資料夾；資料夾外引用到它的型別一併處理；`dotnet test` 全綠 [after: 1.4]

## 2. admin

- [x] 2.1 `SkillEffect.test.tsx`、`SkillStrike.test.tsx`、`ItemStoneRefineKey.test.tsx` 的「正式內容都能來回轉換」改成測試內自建的假資料，每一種效果、打擊、精鍊鍵的寫法至少一筆；刪 `admin/src/test/officialContent.ts`；`cd admin && pnpm check` 通過

## 3. frontend

- [x] 3.1 `frontend/src/game/jobTexts.test.ts`、`frontend/src/ui/companions/HallPage.test.tsx`、`frontend/src/test/honourContent.ts`（與 `honour.test.ts`）手抄的正式內容改成自建的假資料；只在核對「文字與正式內容一致」的斷言刪掉，驗規則或顯示邏輯的留下；`cd frontend && pnpm check` 通過

## 4. tools/content-sheet

- [x] 4.1 `cli.test.ts`、`tables.test.ts`、`contentFile.test.ts` 改成在暫存資料夾自建假的內容檔，不讀 repo 的 `backend/content`，不釘檔案數或正式內容的數值；匯出再匯入逐字相同、匯入被拒等行為的測試保留；`cd tools/content-sheet && pnpm check` 通過

## 5. 測試規則與收尾

- [ ] 5.1 `scripts/test-rules.tsv`：後端規則的例外只留 `Infrastructure/JsonGameContentTests.cs`；前端後台規則拿掉全部例外；新增一條 tools 的規則，擋下從測試讀 repo 的 `backend/content`（寫法以 4.1 改完前的讀法為準，並確認 `tools/assets` 現有測試不會被誤擋）；`./scripts/check-test-rules.sh` exit 0，並用 `--text` 各試一個會被擋的寫法 [after: 1.3, 2.1, 3.1, 4.1]
- [ ] 5.2 `./scripts/check.sh` exit code 0 [after: 5.1]
