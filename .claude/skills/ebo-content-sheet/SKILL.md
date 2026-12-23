---
name: ebo-content-sheet
description: Use when EBO game content has to go to or come back from a spreadsheet — exporting backend/content/*.json to .xlsx for review or bulk edits, importing an edited .xlsx back, an import refused because the content files changed, or questions about the $parent, _files, _tables, _columns sheets and the （名稱） columns in tools/content-sheet
---

# 內容試算表（tools/content-sheet）

`tools/content-sheet` 是獨立的 pnpm 專案（TypeScript、exceljs），把遊戲內容與試算表（.xlsx）互轉。試算表只是查閱與批次修改用的副本，**正式內容仍是 `backend/content/*.json`**。

指令都在 `tools/content-sheet` 目錄下執行。

| 指令 | 作用 |
| --- | --- |
| `pnpm cli export [<輸出.xlsx>]` | 13 個內容檔匯出成一份試算表（預設 `content.xlsx`） |
| `pnpm cli import <試算表.xlsx> [--force]` | 試算表寫回 `backend/content/*.json` |
| `pnpm check` | 試算表工具的 eslint、prettier 檢查、`tsc -b`、vitest |

## 匯出的樣子

- 每類一張工作表；巢狀清單拆成子表，`$parent` 指向上一層。
- 編號旁附「（名稱）」對照欄，只供閱讀。
- `_files`、`_tables`、`_columns` 記錄怎麼還原，不要改。

## 寫回

- 沒改的紀錄逐字保留；「（名稱）」欄會被略過。
- 匯出後內容檔又被改過時拒絕寫入：重新匯出再改，或確定要蓋掉才加 `--force`。
- 寫回後跑 `./scripts/check.sh` 確認內容能載入。
