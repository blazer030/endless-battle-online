## 1. 內容

- [x] 1.1 先跑一次平衡報告存底（在 split-damage-weights、mixed-job-stats 封存後的版本）
- [x] 1.2 [after: 1.1] 照 `docs/spectra/changes/monster-traits/values.json` 改 `backend/content/monsters.json` 的 211 隻（monster-1001～1211）：`healthPoints`、兩種傷害、兩種護甲、四項能力、`experience`、`money` 換成檔案的值；檔案有 `hit`、`physicalCritical`、`magicCritical`、`stability` 的就寫上，沒有的把這四個欄位與 `evasion` 從該筆拿掉；其他欄位（名稱、SP、屬性、遇敵率、掉落、稀有度）不動。檔案裡的 `race`、`attack`、`role`、`tier` 不寫進內容（照「四項各自決定，只是產生數值的標準」）。中央大陸 43 隻一樣照檔案寫（照「中央大陸的基準取現況的平均」）。檔案的值已經套好「種族倍率」「定位倍率，每種都動到能力」「等級倍率」「校正係數全區一致」「經驗跟著強度調整」，以「數值檔」為準、不要重算
- [x] 1.3 [after: 1.2] 載入與結構檢查全綠；規格「A later place never has a lower level 1 baseline」的三個情境（表內四隻的數值、四隻人型敏捷怪逐地點變高、沒有四項相同的怪）用一次性的腳本或手動核對並把結果寫在回報裡，不新增讀正式內容的測試。「Level 1 values of the magic kingdom monsters」的格式要求由載入檢查涵蓋；「Level 1 values of the central continent monsters」的數值表與 `values.json` 核對一致、43 隻沒有四項能力相同
- [x] 1.4 [after: 1.2] 因正式內容數字而失敗的既有測試回報主 session，不要只改數字了事
- [x] 1.5 [after: 1.2] `CentralContinentMonstersTests.Monsters_HaveTheSpecValues` 與 `CentralContinentTables` 各地點的 `Values` 釘住中央大陸的舊數值，改完內容會失敗：照測試原則改成結構檢查（比照 `MagicKingdomMonstersTests.Level1Values_AreWellFormed`：數值為正、小數一位、沒寫 `evasion` 與 `armorPenetration`），拿掉 `Values` 表，不要換成新數字（各地點有哪些怪改從同一份表的遭遇資料取得）。`MagicKingdomMonstersTests.Level1Values_AreWellFormed` 現在不准寫 `magicCritical` 與 `stability`，照新規格放寬：這兩個欄位有寫時只檢查是整數，並改成不准寫 `evasion`；其他檢查不變，中央大陸的新檢查用同一套寫法

## 2. 驗證

- [x] 2.1 [after: 1.3] 再跑平衡報告，把十四個職業在二十一個地點的前後對照寫在回報裡（對照「試算結果」；失落古船的馴獸師特別列出）；重新產生 `backend/balance-baseline/report.json`
- [x] 2.2 [after: 1.3] 實機：用新角色在中央平原打幾場（Lv 1 打得贏、菁英洞穴棕熊與首領謎語貓的數值正確），迷霧森林與日沒碉堡各打幾場，確認精準定位的怪命中與暴擊、狂暴定位的怪傷害範圍（下限是上限的一半）、首領與菁英的數值與 `values.json` 乘等級倍率後一致
- [x] 2.3 [after: 2.1, 2.2] `./scripts/check.sh` 通過
