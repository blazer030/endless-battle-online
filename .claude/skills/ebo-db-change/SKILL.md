---
name: ebo-db-change
description: Use when an EBO change needs a new table, column, index or seed row — adding a Flyway migration under backend/db/ddl or backend/db/dml, regenerating the EF Core models with scaffold-db.sh, or when DbContext or Persistence/Models no longer match the database
---

# 資料庫變更流程

資料表結構只由 Flyway migration 決定，不使用 EF Core Migrations。

1. 在 `backend/db/ddl`（或 `dml`）新增下一個版本的 migration。
2. `docker compose up -d` — flyway 服務會套用新 migration。
3. `./scripts/scaffold-db.sh` — 從資料庫重新產生 EF Core model。
4. 寫用到它的測試與程式。

## 規則

- 檔名 `V<9 位數>__<小寫英文與底線>.sql`；ddl 與 dml 共用一條版本號序列，先看兩個目錄裡最大的版本號。
- 已 commit 的 migration 不得修改，要改就新增版本。
- 要用 `DROP TABLE`、`DROP VIEW`、`DROP DATABASE`、`TRUNCATE` 時，每次都先問使用者這次可不可以用；同意只算當次。
- `EndlessBattleDbContext.cs` 與 `Persistence/Models/*.cs` 由 scaffold 產生，不手改；擴充寫在 `*.Partial.cs`。
- 時間欄位用 `DATETIME(6)`，一律 UTC。
- `./scripts/check.sh` 會跑 SQL 檢查。需要資料庫的測試卡在 MySQL 啟動時，先跑 `./scripts/clean-test-containers.sh`。
