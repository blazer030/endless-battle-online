## Why

現在八個戰鬥值都是「敏捷或精神 × 10」，每個職業算法一樣，護甲只來自裝備。結果是：主屬不是敏捷的物理職容易打空、沒穿裝備就是 0 護甲、換職業只差在升級時哪項能力長得快。使用者 2026-12-09 定了方向：數值分兩層（基本能力、戰鬥能力），每個職業對每項戰鬥能力有自己的能力權重，拿掉沒有意義的 ×10，每個職業都有來自能力的基本護甲——「這樣才不會變成每個職業玩起來差不多」。這一步排在轉生之前，先把公式定下來。

## What Changes

- 每個職業多一組 `combatWeights`：命中、迴避、物理暴擊、魔法暴擊、物理暴擊抵抗、魔法暴擊抵抗、魔法抵抗、異常狀態抵抗、物理護甲、魔法護甲，每一項是「能力 → 權重」。戰鬥值＝Σ 調整後能力 × 權重（四捨五入）＋裝備加成，再套職業補正與熟練度獎勵。
- **BREAKING** 拿掉戰鬥值的係數 10（`CombatFormulas.RatingPerStat`）：戰鬥值的數字變成約原本的十分之一。雙方同時縮小，沒有改權重的項目機率不變。
- 護甲＝能力換來的基本護甲＋裝備的護甲，再套補正。物理護甲的權重只能用力量、敏捷；魔法護甲只能用智力、精神（使用者定）。防具護甲仍是固定值相加，不改（使用者：先觀察）。
- 沒有職業的戰鬥者（怪物）用預設權重：命中、迴避、物理暴擊、物理暴擊抵抗＝敏捷 × 1，其餘四項＝精神 × 1；護甲照內容填的值，沒有基本護甲。
- 魔法抵抗公式裡攻方那一邊改看攻方的智力（使用者：智力是攻擊性的能力）；異常狀態抵抗維持攻方的精神。
- 暴擊傷害成為每個職業自己的數值：內容裡每個職業填物理、魔法暴擊傷害（現在全職業固定 150%／130%），也能當職業補正與熟練度獎勵的目標（只能加減百分點）。
- **BREAKING** 技能不能再直接改能力值（敏捷、精神）：戰鬥中只能影響戰鬥值。技能新增「戰鬥值 ±N%」的效果，現有 11 個改敏捷或精神的技能逐一換成戰鬥值（對照表在設計文件）；先攻與逃跑不再受技能影響。
- 內容：`backend/content/jobs.json` 12 個職業填入權重（設計文件的暫定表）；現有「戰鬥值 +N%」的職業補正折進權重後移除（12 筆）；熟練度獎勵裡戰鬥值的固定值從 +100 改成 +10（刻度縮小）。
- API：`GET /api/jobs` 每個職業回 `combatWeights`；`GET /api/inventory` 的 `ratingPerStat` 移除、改回現職的 `combatWeights`；`GET /api/characters/me/stat-breakdown` 的戰鬥值與護甲改成跟傷害一樣的 `terms` 清單（`fromStat` 移除）。
- 遊戲前端：背包能力面板的預覽照權重算；能力明細頁的戰鬥值與護甲列改成逐項列出「能力 × 權重」，但能力頁的兩顆「明細」入口拿掉，明細頁只留作除錯用（網址帶 `debug` 參數才出現入口）。使用者 2026-12-09：不想在遊戲內把算法講這麼細，職業詳情也不顯示權重。
- 後台：職業表單可以編輯 `combatWeights`；存檔與載入檢查同一套規則。`tools/content-sheet` 跟著多欄位。
- 平衡報告：參考角色自動套用新算法，基準重錄；另加「職業能力對照」——輸入四項基本能力，列出每個職業算出來的整排戰鬥能力（使用者：同一份基本能力換不同職業來比，並且能直接設定能力值），每一列可以展開看每個數字的帳目（原本遊戲裡明細頁的內容）。

## Non-Goals

- 不改命中、暴擊、魔法抵抗、異常抵抗、先攻、逃跑的機率公式形狀。
- 傷害權重不拆成物理、魔法兩組；傷害不成為職業補正或熟練度獎勵的目標；暴擊傷害不由能力換算、裝備不加暴擊傷害。
- 不在遊戲畫面顯示權重、暴擊傷害或算法說明；之後另做遊戲資料整理時再決定。
- 不讓能力放大防具護甲、不設基本護甲上限（使用者決定先觀察）。
- 怪物數值不重調（跟地圖一起做）；完成後仍不能部署 NAS。
- 熟練度改成升級給、拔技能點、轉生：之後的變更。
- 平衡報告整體改版（可選套用熟練度獎勵、畫面重新設計）：另外做，這次的對照表用後台現有的表格元件。

## Capabilities

### New Capabilities

- `combat-stat-weights`: 職業的戰鬥能力權重——內容格式與檢查、戰鬥值與基本護甲怎麼由能力算出、沒有職業的戰鬥者用的預設權重、各職業的暴擊傷害、技能只能改戰鬥值、API 怎麼回報權重。

### Modified Capabilities

- `combat-formulas`: 移除「戰鬥值＝能力 × 單一係數」的需求（由 `combat-stat-weights` 取代）；API 欄位需求拿掉 `ratingPerStat`；魔法抵抗的攻方值改成智力。
- `character-stats`: 戰鬥數值的組成改成照權重，護甲多了能力換來的部分。
- `job-bonuses`: 套補正的順序裡，戰鬥值與護甲的起點改成「權重算出的值＋裝備」。
- `job-mastery-rewards`: 能力明細 API 的戰鬥值與護甲改成 `terms`。
- `character-screen`: 能力明細頁的戰鬥值與護甲列改成逐項列出能力 × 權重；能力頁不再有「明細」入口（除錯參數才出現）。
- `bag-screen`: 能力面板的預覽照現職的權重算。
- `content-draft`: 職業草稿存檔檢查 `combatWeights`。
- `admin-console`: 職業表單可以編輯 `combatWeights`。
- `balance-report`: 新增職業能力對照；基準重錄。

## Impact

- Domain：`Content/JobDefinition`（新增權重）、`Battle/BattleRatings`、`Battle/CombatFormulas`（移除係數）、`Battle/CombatantState`、`Battle/SkillCaster` 與 `Skills/SkillParts`（技能可改的數值）、`Characters/DerivedStats`、`Characters/StatBreakdown`、`Characters/CombatBridge`。
- Application：`Inventory/InventoryView`、`Jobs`（職業清單）、`Balance`（對照表）。
- Infrastructure：`Content/JsonGameContent`、`JobCodec`（載入與檢查）。
- Api：`Endpoints/Contracts.cs`、`InventoryEndpoints`、`JobEndpoints`、`CharacterEndpoints`、`Endpoints/Admin/`（平衡報告、職業草稿）；`backend/openapi` 兩份文件重新產生。
- Tests：Domain、Application、Api 對應測試；`TestContent/jobs.json`。
- content：`backend/content/jobs.json`、`backend/content/skills.json`（11 個技能）。
- frontend：`src/game/bagStats.ts`、`inventory.ts`、`statDetail.ts`、`statBreakdown.ts`、`src/api`（轉換層與 `schema.ts` 重新產生）、`src/ui/character`。
- admin：職業表單、平衡報告頁、`src/api/schema.ts` 重新產生。
- tools：`tools/content-sheet` 的職業欄位。
