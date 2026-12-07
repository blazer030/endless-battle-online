## Why

接下來要改能力值（七項減成四項）與整套戰鬥公式，使用者要求「可以有個方法驗證平衡性，不能讓平衡太差」。現有的平衡報告只算四個初階職業，欄位以場數與金錢為主，看不出哪個職業在哪個地區強、哪項能力對哪個職業沒用；使用者也說它「不清楚重點是什麼，資料量也有點太」。這個變更先把報告改成驗證工具，並用現行公式存下基準，之後改公式時才有東西可以對照。

## What Changes

- 冒險效率改成**職業對照**：全部 12 個職業（含進階職業）在每個有怪物的地區各一格，只留四個數字——勝率、每秒傷害、能撐幾回合、每小時經驗。
  - 勝率、每秒傷害、能撐幾回合用「滿血單挑」量：對該地區第一個子地區的每隻怪各打固定場數，不受連戰耗血與住宿影響，職業之間才比得起來。
  - 參考角色不穿裝備，而且同一個地區所有職業拿到完全一樣的能力值（總點數相同，分配方式可選：平均，或偏重某一項能力）。等級不再代表角色的強度——之後轉職等級會回到 1，等級跟能力值脫鉤；要比的是「同樣的能力值，哪個職業比較會打」。（2026-12-07 使用者看過第一版報告後的決定）
  - 每小時經驗沿用現在的冒險模擬（8 小時、固定種子）。
  - **BREAKING**（admin API）：拿掉「不帶技能」那一半，以及場數、敗場、超時、毛收入、淨收入、升級數、下一階要賺幾小時這些欄位。
- 新增**能力敏感度**：每個職業把每一項能力各加 10%，列出每秒傷害、能撐幾回合、勝率各變多少（各地區平均）。能力清單取自 Domain 的能力定義，之後能力項目改了報告會跟著變。
- 新增**基準**：把正式內容在每一種技能等級與能力分配方式下的報告存成 repo 裡的基準檔；報告頁可以選「跟基準比」，不同的格子顯示「基準 → 現在」。這次用現行公式存第一份基準。
- **BREAKING**（admin API）：拿掉穿戴等級表（`wearLevels`、`shopLevels`）。它回答的是「練到幾級穿得上哪一階裝備」，屬於資源分配，不是職業平衡。（2026-12-07 使用者決定）
- 不改任何遊戲規則、公式與內容數值。

## Non-Goals (optional)

（寫在 design.md 的 Goals / Non-Goals）

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `balance-report`：冒險結果改成每個職業（含進階職業）的單挑指標與每小時經驗、拿掉不帶技能的結果與金錢欄位；新增能力敏感度與基準的儲存、讀取。
- `admin-console`：報告頁的比較多一個對象——基準；可以把正式內容的報告存成基準。

## Impact

- Affected specs：`balance-report`、`admin-console`（修改）
- Affected code：
  - Modified：
    - backend/EndlessBattle.Application/Balance/BalanceReport.cs
    - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
    - backend/EndlessBattle.Application/Admin/ContentReportService.cs
    - backend/EndlessBattle.Domain/Characters/BaseStats.cs
    - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
    - backend/EndlessBattle.Api/Endpoints/Admin/AdminReportEndpoints.cs
    - backend/EndlessBattle.Api/appsettings.json
    - backend/openapi/EndlessBattle.Api_admin.json
    - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
    - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
    - admin/src/api/schema.ts
    - admin/src/api/report.ts
    - admin/src/report/compare.ts
    - admin/src/report/compare.test.ts
    - admin/src/report/ReportPage.tsx
    - admin/src/report/ReportPage.test.tsx
  - New：
    - backend/EndlessBattle.Application/Balance/IBalanceBaselineStore.cs
    - backend/EndlessBattle.Infrastructure/Balance/FileBalanceBaselineStore.cs
    - backend/balance-baseline/report.json
  - Removed：（無）
- 碰到的層：Domain（只加能力值的通用存取，不改規則）、Application、Infrastructure、Api、Tests、admin。
- 沒有推翻裁定彙整的任何一條；延後項目清單沒有相關條目。
