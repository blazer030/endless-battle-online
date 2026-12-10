## Why

角色等級沒有上限，升到後面只剩數字變大；使用者要一個「卡關時可以重來、而且重來後比上一輪強」的循環（2026-12-09：「差不多卡關時就可以準備轉生」）。轉職已改成不回 1 等，「回到 Lv 1 並把這一輪的成長結算成永久能力」這件事由新的「轉生」負責。畫面設計已定稿（新比例成品 v160 的 RebirthFit）。

## What Changes

- 新增**轉生**：角色 Lv 100 以上可以在神殿轉生，不花錢、不用道具、次數不限。
  - 轉生後等級回 1、經驗歸零；HP、SP 補滿。
  - 這一輪靠升級得到的四項能力與 HP／SP 上限，照轉生當下的等級保留一部分：Lv 100～299 保留 5%、Lv 300～499 保留 10%、Lv 500 以上保留 20%（階梯，不內插）；保留量有小數時無條件進位。
  - 之前幾輪保留下來的能力、建角的起始能力、能力藥水加的能力都不打折。
  - 職業、各職業熟練度、奧義、技能等級與技能欄、裝備、道具、金錢、寵物、傭兵、任務進度、勳章都不變。裝備能力不夠時照現有規則穿著但不生效。
  - 轉生次數存在角色上，這次不顯示。
- 角色多記「這一輪升級得到的成長」（四項能力、HP 上限、SP 上限各一個數字）：每次升級累加，轉生時歸零。現有角色用一次性的換算填入。
- 新增兩支遊戲 API：`GET /api/rebirth`（轉生預覽：能不能轉、保留比例、六項的現在值／本輪成長／保留量／轉生後）與 `POST /api/rebirth`（執行轉生，回更新後的角色與這次的保留結果）。等級不夠時回 `LEVEL_TOO_LOW`。
- 新增**神殿畫面**：城鎮「公會前」多一張「神殿」紙籤，進去是祭司瑟蕾娜與一張轉生誓約書——保留比例的刻度條、六項能力「現在 → 轉生後」、右下角蓋章式的「轉生」按鈕；未達 Lv 100 時顯示離 Lv 100 的進度、按鈕停用。按下後先出確認彈窗（列出轉生後會失效的裝備），完成後出「轉生完成」彈窗。
- 城鎮全景換成新的三段版（神殿畫進「公會前」、鐵舖移到「市集」右端），四個時段都換；各段停點與所有紙籤的位置跟著改。**這一項的數值等 EBO-design 量完才補進規格（之後 ingest）**，在那之前相關任務不能開始。
- 沒有推翻裁定彙整（`docs/superpowers/specs/2026-10-22-wog-remake-rulings.md`）裡的條目；該文件沒有轉生的裁定。

## Capabilities

### New Capabilities

- `rebirth`: 轉生的規則與 API——條件、保留比例的階梯、哪些歸零哪些保留、本輪成長的記錄與現有角色的換算、轉生次數、預覽與執行兩支 API。
- `rebirth-screen`: 神殿畫面——從公會前進出、誓約書的各個狀態、確認彈窗、完成彈窗、保留項目的說明紙條、祭司台詞、讀取與送出失敗。

### Modified Capabilities

（目前沒有。城鎮換新全景會改到 town-screen 的全景段落與停點需求，等 EBO-design 的數值表到了，用 ingest 把它加進這一節並補上差異規格；在那之前任務 7.1 不能開始。）

## Impact

- Domain：`backend/EndlessBattle.Domain/Characters/Character.cs`（本輪成長、轉生次數）、`backend/EndlessBattle.Domain/Progression/LevelUp.cs`（升級時累加）、新的轉生規則（放 `backend/EndlessBattle.Domain/Progression/`）、`backend/EndlessBattle.Domain/ErrorCodes.cs`（沿用 `LEVEL_TOO_LOW`，不加新代碼）。
- Application：新的轉生服務（`backend/EndlessBattle.Application/Characters/` 或新資料夾 `Rebirth/`）、`backend/EndlessBattle.Application/DependencyInjection.cs`。
- Infrastructure：角色的讀寫對應（`backend/EndlessBattle.Infrastructure/Persistence/` 的角色 repository 與 scaffold 產生的 model）。
- Api：新的 `backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs`、`backend/EndlessBattle.Api/Endpoints/Contracts.cs`、`backend/openapi/EndlessBattle.Api.json`。
- db：`backend/db/ddl` 新增一支 migration（`characters` 加七個欄位）、`backend/db/dml` 新增一支（現有角色的換算）。只用 `ALTER TABLE … ADD COLUMN` 與 `UPDATE`，不用 DROP 類語句。
- Tests：`backend/EndlessBattle.Tests` 的 Domain、Application、Api 測試。
- frontend：`frontend/src/api/`（`schema.ts` 重新產生、新的轉換檔）、`frontend/src/game/`（轉生模型、城鎮段落與紙籤）、`frontend/src/ui/`（新的神殿畫面、`town/`、`GameScreen.tsx`）、`frontend/src/assets/`（神殿內景、祭司立繪、誓約紙、朱印、羽毛筆、四時段新全景）、`frontend/src/motion/timings.ts`。
- content、admin、`tools/`：不動（保留比例與門檻先寫在 Domain 常數，不開放後台編輯）。
