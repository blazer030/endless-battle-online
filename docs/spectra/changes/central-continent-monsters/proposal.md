## Why

怪物要照地點全部重新設計（使用者 2026-12-13：會出現的怪物從 392 隻縮到 170～210 隻，原版 461 隻的名字、等級、數值、掉落都不沿用，先只把中央大陸做完整）。上一個變更 `monster-levels` 已經把結構準備好（怪物只記 Lv 1、遭遇清單、等級倍率、地點掉落、大區經驗倍率、技能等級換算），但內容還是原版照舊公式填的數值、等級全部是 Lv 1。

這個變更把中央大陸四個地點（中央平原、黑暗沼澤、王者之路、水晶之間）的一般怪換成機制成品「怪物名單」頁擬好的 43 隻，填上 Lv 1 數值、技能、所在分區與等級區間。

## What Changes

- **43 隻新怪物**（`monster-1001`～`monster-1043`）：每個地點 10 隻一般怪＋1 隻稀有怪（水晶之間 9＋1），每個分區 3～4 隻、相鄰分區共用一兩隻。每隻有 Lv 1 的 HP、SP、兩種傷害、兩種護甲、四項能力、屬性、經驗、金錢；部分怪物直接填迴避值或物理暴擊值。數值是 Claude 依現行戰鬥公式擬的暫定值，全表在 design.md。
- **62 列遭遇列**：分區的等級區間是中央平原 1～5、黑暗沼澤 6～10、王者之路 11～15、水晶之間 16～20，每個分區佔兩級、相鄰分區重疊一級。
- **地點的建議等級**（`world.json` 的 `recommended`）跟著改成 1～5、6～10、11～15、16～20。
- **11 招怪物專用技能**（`skill-1001`～`skill-1011`）與 12 列怪物技能列：中毒、灼傷、降命中、回血、強化、削弱、連打、吐息。全部用現有的技能零件組成，沒有新機制。
- **4 隻稀有怪**：遇敵率 85、稀有度 `Rare`，自己帶掉落（沿用同地點原本那隻稀有怪的掉落）。
- **地點掉落表**：四個地點原本一般怪的掉落併成地點的掉落表，每場的平均掉落率不變；新的一般怪自己不帶掉落。
- **BREAKING（內容）移除原本的怪物**：四個地點原本的 84 隻一般怪從 `monsters.json` 移除，連同它們的遭遇列與技能列。任務怪與 NPC 不在這次的重新設計裡。
- **BREAKING（內容）任務**：直接引用這 84 隻怪的一般任務 19 個，加上以它們為前置的 64 個，共 83 個移出正式內容，連同其中 26 隻只為這些任務存在的任務怪（照使用者 2026-12-13 對「沒有來源的任務先移掉」的做法；這個範圍需要使用者確認，見 design.md「未定事項」）。`mission-340` 新人入門1 留著，擊殺目標改成香茅史萊姆。五個每日任務的目標池照原本的規則（指定地點、遇敵率 0 的一般怪）重排。
- **規格**：新增一份中央大陸怪物名單的規格；改掉拿被移除的怪物與任務當正式內容例子的幾條。
- **怪物圖**：43 張由 EBO-design 產，用 `tools/assets` 匯入；圖到之前顯示怪物佔位圖。
- **平衡報告**：重存基準。

不推翻裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）的任何一條；原版內容照搬的規則（規格 wog-content-import）這次對中央大陸的一般怪開了例外，寫在該規格的修改裡。

## Non-Goals (optional)

見 design.md 的 Goals / Non-Goals。

## Capabilities

### New Capabilities

- `central-continent-monsters`: 中央大陸四個地點的怪物名單、每隻的 Lv 1 數值、遭遇列與等級區間、怪物專用技能、稀有怪、地點掉落表、建議等級與怪物圖。

### Modified Capabilities

- `wog-content-import`: 中央大陸的一般怪與相關任務不再是原版紀錄；自訂內容多了 43 隻怪物與 11 招技能；拿被移除紀錄當例子的情境改用還在的紀錄。
- `monster-levels`: 「現有內容維持原本強度」不再涵蓋中央大陸四個地點的一般怪；例子改用還在的怪物。
- `mission-objectives`: 例子改用還在的任務。
- `missions-screen`: 例子改用還在的任務。

## Impact

- Affected specs: central-continent-monsters（新）、wog-content-import、monster-levels、mission-objectives、missions-screen
- Affected code:
  - Modified: backend/content/monsters.json、backend/content/encounters.json、backend/content/monster-skills.json、backend/content/skills.json、backend/content/world.json、backend/content/missions.json
  - Modified: backend/EndlessBattle.Tests/Content（MissionTableTests.cs、WogImportTests.cs、MonsterRosterTests.cs、BalanceTests.cs）、backend/EndlessBattle.Tests/Infrastructure（EncounterContentTests.cs、OfficialContentSnapshotTests.cs）、backend/EndlessBattle.Tests/Support/CustomContent.cs
  - New: backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - Modified: backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs（補一條現有行為的測試）、backend/EndlessBattle.Tests/Domain/Missions（讀正式內容的例子才改）
  - Modified: docs/research/wog45/gaps.md
  - Modified: backend/balance-baseline/report.json
  - Modified: frontend/src/assets/content-manifest.json（由 tools/assets 匯入怪物圖時更新）
  - 不動：Domain、Application、Infrastructure、Api 的程式；資料表；OpenAPI 與兩份 schema.ts；frontend 與 admin 的程式；tools/content-sheet
