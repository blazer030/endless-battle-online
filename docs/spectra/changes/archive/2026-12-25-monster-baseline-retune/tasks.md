## 1. 測試改成只檢查結構

- [x] 1.1 魔法王國的測試不再釘正式內容的數值與等級（設計「規格不再列魔法王國的數值表與遭遇表」；規格「Level 1 values of the magic kingdom monsters」「Encounter rows and recommended levels of the magic kingdom」）：`MagicKingdomMonstersTests` 的 `Monsters_HaveTheSpecValues`、`EncounterRows_MatchTheSpecTable`、`MonsterSkillLevel_FollowsTheMonsterLevel`、`RecommendedLevels_MatchTheSpec` 與 `MagicKingdomTables` 對應的表，改成規格 `magic-kingdom-monsters` 兩條修改後條文的結構檢查（每個分區的等級＝base＋k−1 到 base＋k、每個分區至少三列、建議等級、數值格式：HP／SP／經驗／金錢是正整數、傷害護甲能力至多一位小數、不寫 `stability` 與 `armorPenetration`）；需要驗「技能等級跟著怪物等級」的規則時改用測試自己的假資料。驗證：這些測試在內容還沒改時，等級那幾條對幻獸森林、天空之城、最果之島是紅的（base 22、23、24），其餘是綠的。
- [x] 1.2 蠻荒邊境的結構測試改成新的等級（設計「同一個大區的地點隔 1 級、進新大區多 2 級，建議等級不動」；規格「Wild frontier monsters are met at levels 26 to 33」）：`WildFrontierStructureTests` 裡各分區等級的期望值改成 base 26、27、28、29，建議等級維持 41～45、46～50、51～55、56～60 並不再由 base 推出。驗證：內容還沒改時等級那一條是紅的。 [after: 1.1]
- [x] 1.3 找出其他讀這 80 隻（`monster-1044`～`monster-1123`）的 Lv 1 數值、遭遇等級或遇到時數值的測試（`backend/EndlessBattle.Tests`、`tools/content-sheet`、`frontend`、`admin`），改成不依賴這些值（結構檢查或假資料）。驗證：列出找到的測試與處理方式回報；改完後、內容還沒動時這些測試是綠的。 [after: 1.2]

## 2. 內容

- [x] 2.1 `monsters.json` 的 80 筆照 design.md「內容要寫的數值」改（規格「A later place never has a lower level 1 baseline」；設計「每個地點一組 Lv 1 基準：同一個大區每個地點高 2%，進新大區高 10%」「怪物的 Lv 1 數值＝地點基準 × 定位倍率」「傷害、護甲、四項能力寫到一位小數」「經驗與金錢是原本遇到時的 1.5 倍」「蠻荒邊境的解放門檻跟著目標怪的新等級」；`monster-skills.json` 與 `skills.json` 不動，見設計「怪物技能不改」），`encounters.json` 這 80 隻的 115 列照 Implementation Contract 的規則減等級，`world.json` 的 `jungle` 解放門檻改成 38、52、69；三個檔同一個 commit。驗證：1.1、1.2 的測試轉綠、全部測試綠；`git diff --stat` 只有這三個內容檔；用腳本或 jq 確認 80 筆以外的怪、115 列以外的遭遇列沒有差異。 [after: 1.3]
- [x] 2.2 重存平衡報告基準（`PUT /admin/reports/baseline`），比對 design.md Implementation Contract 的對照數字：八個地點平均勝率 ≥ 0.99、每小時經驗與能撐的回合和對照值差 1% 以內、其他 13 個地點的格子不變；不符就回報、不自行調數值。 [after: 2.1]
- [x] 2.3 內容改成現在這份設計的值（2.1 是照這個變更較早的表做的，commit cdd8cc4f；使用者之後把幅度定在 Lv 1 數值上）：`monsters.json` 的 80 筆等於 design.md「內容要寫的數值」（規格「A later place never has a lower level 1 baseline」；設計「每個地點一組 Lv 1 基準：大區內頭尾 1.25 倍，每個大區是前一個的 1.5 倍」「經驗與金錢是原本遇到時的 1.5 倍」），`encounters.json` 這 80 隻的 115 列等級等於規格兩張分區等級表（base 21、22、23、24、26、27、28、29；設計「同一個大區的地點隔 1 級、進新大區多 2 級，建議等級不動」；規格「Wild frontier monsters are met at levels 26 to 33」），`world.json` 的 `jungle` 解放門檻是 38、52、69；測試裡各地點 base 的期望值跟著換；三個內容檔同一個 commit。驗證：全部測試綠；與 commit a8c0b022 的內容相比，80 筆以外的怪、115 列以外的遭遇列、`jungle` 三個門檻以外的 world.json 都沒有差異。 [after: 2.2]
- [x] 2.4 重存平衡報告基準，比對 design.md Implementation Contract 的「改後」數字：八個地點平均勝率 ≥ 0.99、每小時經驗與能撐的回合差 1% 以內、其他 13 個地點的格子與 commit a8c0b022 的基準相同；不符就回報、不自行調數值。 [after: 2.3]

## 3. 收尾

- [x] 3.1 `./scripts/check.sh` exit 0。 [after: 2.4]
- [x] 3.2 主 session 驗收：用產生腳本比對內容檔 80 筆、115 列、三個門檻與 design.md 完全一致；實機在蠻荒邊境打一個地點確認怪物等級與數值；規格「Skills of the magic kingdom monsters」「Wild frontier monster skills are monster-only」裡技能等級的例子已改用新的怪物等級（只改例子，規則與內容不變），確認例子的等級在新內容遇得到；更新機制頁。 [after: 3.1]
