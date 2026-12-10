## 1. 移除匯入腳本

- [x] 1.1 刪除 `scripts/import-wog45.py` 與只測它的 `backend/EndlessBattle.Tests/Content/ImportScriptTests.cs`。這是移除、沒有新行為，不先寫失敗測試；改以一條新測試釘住結果：`WogImportTests.Import_script_is_gone`（repo 根目錄下沒有 `scripts/import-wog45.py`）。先寫這條測試（紅），再刪檔（綠）。`ImportScriptTests` 用到的輔助程式若只有它在用就一併刪，還有別人用就留著。驗證：`cd backend && dotnet build` 沒有警告、`dotnet test --filter-class "*WogImportTests"` 全綠。需求：「Official content comes from the WOG 4.5 records」「Importing is repeatable」（移除）。
- [ ] 1.2 文件與註解：`docs/research/README.md`、`docs/research/wog45/README.md` 裡叫人跑匯入腳本的段落改成「內容檔是唯一來源，直接修改或用 tools/content-sheet」，原版資料與 `gaps.md` 註明是研究紀錄；`WogImportTests`、`MonsterRosterTests`、`MissionTableTests`、`ItemTableTests` 開頭提到腳本的註解改成描述現況（釘住的是內容檔的抽樣值）。只改文字，行為不變，單獨以結構性變更 commit。驗證：`grep -rn "import-wog45" scripts backend docs/research --exclude-dir=bin --exclude-dir=obj` 只剩 `WogImportTests.Import_script_is_gone` 那一條與歷史性的研究紀錄（`gaps.md`、表格類文件裡記錄來源的句子可以留，叫人執行的句子不留）；結果列在回報裡。[after: 1.1]

## 2. 收尾

- [ ] 2.1 `./scripts/check.sh` exit code 0（背景執行時不接 `; echo`，以 exit code 判斷）。[after: 1.2]
