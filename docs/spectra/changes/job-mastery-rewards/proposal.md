## Why

熟練度等級（Lv 0～5）已經有了，但練它目前只是為了進階條件。使用者要讓「練過的職業」本身成為獎勵：每升一級給一個永久的被動加成，練滿再給一個奧義技能，轉到別的職業也帶得走。這是「熟練度／奧義／轉職保留」三段裡的第二段；第三段（轉職回 1 等＋保留能力）另開變更。

## What Changes

- 每個職業在內容裡定義五個等級獎勵（Lv 1～5 各一個）：加在四項能力、八個戰鬥值或兩種護甲其中之一，固定值或百分比（跟職業補正同一組目標與種類）。
- 角色在任何職業達到的等級獎勵全部永久生效、互相疊加，不論現在是什麼職業。固定值先加，百分比跟現職補正的百分比相加後一起乘（使用者 2026-12-08 選定）。
- 每個職業可以定義一個奧義技能：該職業熟練度到 Lv 5 就自動會，不花金幣與技能點、沒有等級；要裝進現有技能欄（主動 3、被動 2）才生效，轉到別的職業也能裝（使用者 2026-12-08 選定）。奧義只用現有的技能條件、消耗與效果組成，不加新機制。
- **BREAKING（規則）** 轉職的能力條件改看最後的能力值（含等級獎勵、有效裝備與百分比加成），不再只看基礎能力。使用者 2026-12-08：「不管是什麼能力的條件，看的都是最後的能力值」；轉職只在轉的當下檢查，轉過去後能力掉了不處理。裝備的能力需求本來就看調整後的能力，等級獎勵自然算進去。
- 正式內容的 12 個職業填暫定的等級獎勵與奧義（數字與名稱都是暫定，表在 design.md）。
- `GET /api/jobs` 回每個職業的五個等級獎勵（含是否已達到）與奧義（含是否已會）；`GET /api/characters/me` 回目前生效的等級獎勵合計；技能總覽把已會的奧義列進可裝的技能。
- 後台職業表單可編輯五個等級獎勵與奧義技能；`tools/content-sheet` 的職業工作表帶這兩個欄位來回。
- 角色頁的職業詳情顯示五個等級獎勵與奧義、能力頁看得出等級獎勵：版面等 EBO-design 出稿、使用者確認後用 ingest 補進規格與任務，這份提案先不寫視覺數值。

## Non-Goals (optional)

- 轉職回 1 等、保留能力、經驗公式（第三段）。
- 新的技能效果種類或奧義專用機制；技能欄數量不變（主動 3、被動 2）。
- 平衡報告：參考角色沒有熟練度，不套等級獎勵、不帶奧義，報告數字不變。使用者 2026-12-08：之後要能在報告裡自己選擇套用哪些等級獎勵，並重新設計報告畫面，另開變更（記在 `.spectra/todos.json`）。
- 怪物與地圖重調；完成後仍不能部署 NAS。
- 建角介紹冊（`GET /api/public/jobs`）不顯示等級獎勵與奧義。
- 數值平衡：獎勵與奧義的數字都是暫定。

## Capabilities

### New Capabilities

- `job-mastery-rewards`: 職業的五個等級獎勵與奧義技能——內容怎麼定義、怎麼疊加進角色的數值、奧義怎麼取得與裝備、API 怎麼回報。

### Modified Capabilities

- `job-bonuses`: 「Job bonuses adjust stats, ratings and armor」的計算加入所有職業已達到的等級獎勵（固定值先加、百分比相加後一起乘）。
- `job-change`: 「Job change conditions」的能力條件改看調整後的能力值。
- `skill-learning`: 技能總覽列出已會的奧義；奧義不能用學習升級。
- `content-draft`: 職業紀錄帶等級獎勵與奧義技能，存檔時檢查。
- `admin-console`: 職業表單編輯等級獎勵與奧義技能。

## Impact

- 後端 Domain：`backend/EndlessBattle.Domain/Content/JobDefinition.cs`、`backend/EndlessBattle.Domain/Characters/DerivedStats.cs`、`backend/EndlessBattle.Domain/Jobs/JobBonusRules.cs`、`backend/EndlessBattle.Domain/Jobs/JobChange.cs`、`backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs`、`backend/EndlessBattle.Domain/Equipment/EquipmentBonusCalculator.cs`、`backend/EndlessBattle.Domain/Skills/SkillLoadout.cs`、`backend/EndlessBattle.Domain/Skills/SkillLearning.cs`
- 後端 Application／Infrastructure／Api：`backend/EndlessBattle.Application/Jobs/JobService.cs`、`backend/EndlessBattle.Application/Skills/SkillService.cs`、`backend/EndlessBattle.Application/Adventure/AdventureService.cs`、`backend/EndlessBattle.Application/Admin/Content/JobRecord.cs`、`backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs`、`backend/EndlessBattle.Api/Contracts.cs`、`backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs`，以及所有呼叫 `DerivedStats.From` 的地方（要多帶角色的熟練度）
- 內容：`backend/content/jobs.json`、`backend/content/skills.json`、`backend/EndlessBattle.Tests/TestContent/`
- 產生檔：`backend/openapi/`、`frontend/src/api/schema.ts`、`admin/src/api/schema.ts`
- 前端：`frontend/src/game/skillData.ts`、`frontend/src/game/jobPages.ts`、`frontend/src/game/skills.ts`、`frontend/src/ui/character/`
- 後台與工具：`admin/src/content/jobs/`、`tools/content-sheet`
- 不需要資料表變更：等級獎勵與奧義都由熟練度點數算出來，不另存。
