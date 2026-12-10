## Why

現在裝著的主動技能每回合各自判定、可以同時發動，效果全部疊在這回合的每一下普通攻擊上（連擊加無我會變成每一下都吃到兩招的加成）。技能改版要的是「攻擊技能是一次獨立的出手、靠冷卻輪替，輔助技能才能同時放好幾招」。這是之後換新技能、加新能力的地基，所以先只換回合流程，技能的效果種類不動。

## What Changes

- 每個技能多一個**類型**（內容欄位 `role`）：`Attack`（攻擊）或 `Support`（輔助）。沒有條件的常駐技能一律是 `Support`。
- 一回合改成固定的順序：持續傷害結算 → 冷卻與持續回合倒數 → 喝補給 → 逃跑判定 → 輔助階段 → 決定先後 → 雙方各出手一次 → 寵物 → 回合結束時機的技能。
- **輔助階段**：裝著的輔助技能裡，條件成立、付得起、沒在冷卻的全部發動（玩家先、怪物後）。跟現在的「出手前」行為相同，只是攻擊技能不再在這裡發動。
- **出手時最多一招攻擊技能**：輪到某一方出手時，照欄位順序找第一招放得出來的攻擊技能，它的效果只算在這一次出手上；一招都放不出來就打普通攻擊。SP 不夠、條件不成立或機率沒擲中的那一招跳過、往下找。
- **持續傷害改在回合開始結算**（原本在回合結束），順序是怪物身上的先、玩家身上的後；跳數不變。
- 被暈眩而無法出手的一方不嘗試攻擊技能；被沉默的一方兩個階段都不發動（沉默的規則不變）。
- 冷卻的算法不變（發動後接下來 N 回合不能再發動），但攻擊技能一定要有冷卻（至少 1）。
- **現有 88 招就地轉換**：依效果分成攻擊或輔助，並填上暫定的冷卻（規則見 design.md）。怪物與武器附帶的技能用同一張技能表，所以同樣適用。數字都是暫定，等怪物重調時一起看。
- 技能明細多一列「類型」（攻擊／輔助）；後台技能表單與內容試算表多 `role` 欄位。
- 寵物與傭兵不變：寵物照舊在雙方出手後擲出擊與代擋；傭兵是在別處用角色的能力另外打的戰鬥，跑同一套新流程。

裁定彙整（docs/superpowers/specs/2026-10-22-wog-remake-rulings.md）2026-10-25「技能加冷卻」那一條的冷卻算法沿用；同日「被動分常駐型與觸發型」不變。調整的是「技能在出手前各自判定、可同時發動」這個做法（原出自計畫 4 的技能實作，彙整裡沒有獨立的條目）。

## Non-Goals (optional)

- 技能自己決定用物理傷害、魔法傷害或某項能力算，以及真實傷害的擴充：下一個變更。
- 新的效果種類（必定暴擊、反射、免死、延遲傷害、每回合回復、普攻後追加一下等）與新技能、新職業：之後的變更。
- 屬性改成只來自魔劍士線。
- 冒險頁技能列顯示冷卻中、戰報改寫法：這次不改畫面的呈現，只多一列類型文字。
- 平衡：這次的冷卻與分類都是暫定值，不調怪物。完成後怪物重調前仍不能部署 NAS。

## Capabilities

### New Capabilities

- `battle-turn-flow`: 技能的類型（攻擊／輔助）、一回合的固定順序、輔助階段、每次出手最多一招攻擊技能、攻擊技能的載入檢查。

### Modified Capabilities

- `skill-effects`: 技能的基本資料多一個類型。
- `monster-skills`: 怪物的施放順序改照新的回合順序；持續傷害的場景改成回合開始。
- `battle-pacing`: 哪些事件各佔一個動作（攻擊技能的事件緊接在它那一次出手之前；持續傷害在回合開始）。
- `combat-formulas`: 真實傷害的場景改成回合開始結算。
- `skill-learning`: 技能明細多一列類型。
- `admin-console`: 技能表單可以編輯類型。

## Impact

- Domain：`backend/EndlessBattle.Domain/Battle/WogBattle.cs`、`backend/EndlessBattle.Domain/Battle/SkillCaster.cs`、`backend/EndlessBattle.Domain/Skills/SkillDefinition.cs`。
- Application：`backend/EndlessBattle.Application/Skills/SkillSummary.cs`（明細列）、平衡報告的基準要重存。
- Infrastructure：`backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs`、`backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs`（讀寫與檢查 `role`）。
- Api：技能明細列的種類多一個值，OpenAPI 與兩份 `schema.ts` 重新產生。
- content：`backend/content/skills.json`（88 招加 `role`、填冷卻）；測試用的 `backend/EndlessBattle.Tests/TestContent/skills.json`。
- Tests：`backend/EndlessBattle.Tests/Domain/Battle/` 的戰鬥測試（事件順序會變）。
- frontend：`frontend/src/ui/SkillsScreen.tsx` 與技能明細列的名稱對照。
- admin：`admin/src/content/skills/`。
- tools：`tools/content-sheet/src/tables.ts`。
