## 1. 內容

- [ ] 1.1 先跑一次平衡報告存底（在 split-damage-weights、mixed-job-stats 封存後的版本）
- [ ] 1.2 [after: 1.1] 照 `docs/spectra/changes/monster-traits/values.json` 改 `backend/content/monsters.json` 的 168 隻（monster-1044～1211）：`healthPoints`、兩種傷害、兩種護甲、四項能力、`experience`、`money` 換成檔案的值；檔案有 `hit`、`physicalCritical`、`magicCritical`、`stability` 的就寫上，沒有的把這四個欄位與 `evasion` 從該筆拿掉；其他欄位（名稱、SP、屬性、遇敵率、掉落、稀有度）不動。檔案裡的 `race`、`attack`、`role`、`tier` 不寫進內容（照「四項各自決定，只是產生數值的標準」）。中央大陸不動。檔案的值已經套好「種族倍率」「定位倍率，每種都動到能力」「等級倍率」「校正係數全區一致」「經驗跟著強度調整」，以「數值檔」為準、不要重算
- [ ] 1.3 [after: 1.2] 載入與結構檢查全綠；規格「A later place never has a lower level 1 baseline」的三個情境（表內四隻的數值、四隻人型敏捷怪逐地點變高、沒有四項相同的怪）用一次性的腳本或手動核對並把結果寫在回報裡，不新增讀正式內容的測試。「Level 1 values of the magic kingdom monsters」的格式要求由載入檢查涵蓋
- [ ] 1.4 [after: 1.2] 因正式內容數字而失敗的既有測試回報主 session，不要只改數字了事

## 2. 驗證

- [ ] 2.1 [after: 1.3] 再跑平衡報告，把十四個職業在十七個地點的前後對照寫在回報裡（對照「試算結果」；失落古船的馴獸師特別列出）；重新產生 `backend/balance-baseline/report.json`
- [ ] 2.2 [after: 1.3] 實機：迷霧森林與日沒碉堡各打幾場，確認精準定位的怪命中與暴擊、狂暴定位的怪傷害範圍（下限是上限的一半）、首領與菁英的數值與 `values.json` 乘等級倍率後一致
- [ ] 2.3 [after: 2.1, 2.2] `./scripts/check.sh` 通過
