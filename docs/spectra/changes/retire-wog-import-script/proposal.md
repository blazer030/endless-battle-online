## Why

`scripts/import-wog45.py` 是當初把 WOG 4.5 原版資料匯入 `backend/content` 用的。匯入之後內容檔已經改了很多（完整鍵名、能力七改四、移除生命體力信仰與倉庫、熟練度、固定經驗等），腳本停在這些變更之前：EBO-dev 2026-12-10 實測，原樣重跑會改到 12 個內容檔中的 8 個。規格卻還寫著「正式內容由這支腳本產生」「重跑兩次結果相同」，照著做會把現在的內容蓋回舊格式。使用者 2026-12-11 決定：不用再匯入，內容檔才是來源，腳本與「可以重跑匯入」都刪掉。

## What Changes

- 刪除 `scripts/import-wog45.py`。
- 刪除只測腳本本身的測試類別 `ImportScriptTests`（缺欄位時停下、不寫檔、旅館檔不動、沒有發動率的怪物技能等）。
- 規格 `wog-content-import`：
  - 移除需求「Importing is repeatable」。
  - 「Official content comes from the WOG 4.5 records」改成描述現況：正式內容檔是唯一來源、直接修改；當初從原版匯入的紀錄沿用 `<種類>-<原版編號>` 的編號。不再要求由腳本產生，也不再要求數值維持原版。
- 文件與註解裡叫人「跑匯入腳本」的地方改掉：`docs/research/README.md`、`docs/research/wog45/README.md`，以及測試檔開頭提到腳本的註解（`WogImportTests`、`MonsterRosterTests`、`MissionTableTests`、`ItemTableTests`）。
- 不涉及裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）的條目。

## Non-Goals (optional)

- `docs/research/wog45/data` 的原版資料、`export.py` 與 `gaps.md` 留著當研究紀錄，不刪。
- `wog-content-import` 其餘四條需求（缺口清單、保留的自訂內容、怪物與武器技能、任務怪物配方）與釘住內容抽樣值的 `WogImportTests` 這次不動：它們描述的內容現況目前仍成立、測試仍是綠的。之後調數值的變更（怪物重調、技能改版）碰到哪一條，再由那個變更修改。
- 其他規格的 `@trace` 註記裡列到這支腳本的路徑是歷史紀錄，不改。
- 不提供新的匯入或同步工具；批次修改用既有的 `tools/content-sheet`。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `wog-content-import`: 正式內容不再由匯入腳本產生；移除「匯入可以重跑」。

## Impact

- scripts：刪除 `scripts/import-wog45.py`。
- Tests：刪除 `backend/EndlessBattle.Tests/Content/ImportScriptTests.cs`；`backend/EndlessBattle.Tests/Content/` 其餘測試只改註解。
- docs：`docs/research/README.md`、`docs/research/wog45/README.md`。
- 不碰 Domain、Application、Infrastructure、Api、content、db、frontend、admin。
