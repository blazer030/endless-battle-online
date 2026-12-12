## Context

- 八個戰鬥值由「四項能力 × 職業權重」加總而來（主規格 `combat-stat-weights`）。權重寫在 `backend/content/jobs.json` 每個職業的 `combatWeights`；沒有職業的戰鬥者（怪物）用 Domain 的 `CombatWeights.Default`：命中、迴避、物理暴擊、物理暴擊抵抗＝敏捷 1，魔法暴擊、魔法暴擊抵抗、魔法抵抗、異常狀態抵抗＝精神 1。
- 現在的職業內容（2026-12-12 查 `jobs.json`）：
  - `physicalCriticalResistance`：戰士力量 0.3＋敏捷 0.7、騎士力量 0.4＋敏捷 0.6，其餘 10 職敏捷 1。
  - `magicCritical`：術士智力 0.4＋精神 0.7、魔導師智力 0.5＋精神 0.65，其餘 10 職精神 1。
  - `magicArmor`：術士智力 0.1＋精神 0.1、魔導師智力 0.2＋精神 0.1，其餘 10 職只有精神。
  - 刺客（job-14）：`criticalDamage.physical` 175；職業補正是敏捷 +15% 與物理護甲 −10%。
- 怪物：`monsters.json` 461 隻都有 `strength`、`intelligence`、`agility`、`spirit`，沒有任何一隻直接填戰鬥值。
- 內容相關的硬規則：遊戲內容只放 `backend/content/*.json`（硬規則 6）；規則只寫在 Domain（硬規則 1）。不涉及資料表、scaffold 產生檔、`schema.ts`、admin 路由。

## Goals / Non-Goals

**Goals:**

- 物理暴擊抵抗預設看力量、魔法暴擊預設看智力，職業與怪物一致。
- 刺客拿掉物理護甲 −10%、物理暴擊傷害提高到 195。

**Non-Goals:**

- 不補償盜賊線、不調其他職業或怪物的數字。
- 不改魔法護甲的內容與規則。
- 不改畫面版面。

## Decisions

### 預設權重改兩項，怪物跟著改

`CombatWeights.Default` 的物理暴擊抵抗改成力量 1、魔法暴擊改成智力 1。怪物沒有直接填戰鬥值，所以怪物的這兩個值會改讀自己的力量與智力。理由：使用者要的是「改預設值」，玩家與怪物用同一套規則；怪物數值之後會整體重調，這次不另外處理。

### 12 個職業全部改成新預設

每個職業的 `physicalCriticalResistance` 改成 `{"strength": 1}`、`magicCritical` 改成 `{"intelligence": 1}`，包含原本混合的戰士、騎士、術士、魔導師（使用者：「全改新預設」）。`magicArmor` 全部不動：10 職已經只看精神，術士、魔導師照使用者的決定維持摻智力。

### 刺客的調整

`bonuses` 拿掉 `PhysicalArmor` Percent −10，只留敏捷 +15%；`criticalDamage.physical` 175 → 195。「加暴擊傷害 20%」解讀成暴擊傷害加 20 個百分點、只加物理（Claude 的解讀，使用者可改）。

## Implementation Contract

- **行為**：
  - 沒有職業的戰鬥者（怪物）：物理暴擊抵抗＝力量、魔法暴擊＝智力；其餘六個值與現在相同。
  - 任何職業的角色：物理暴擊抵抗只由力量決定、魔法暴擊只由智力決定（再加裝備、熟練度獎勵與職業補正，順序不變）。
  - 刺客角色：物理護甲不再被 −10%；物理暴擊傷害 195%。
  - 能力明細 `GET /api/characters/me/stat-breakdown` 與背包換裝預覽照新的權重顯示，不需要改程式（權重由 API 帶出）；實機確認一次。
- **內容檔**：`backend/content/jobs.json` 12 個職業的兩個鍵與刺客的兩處；`backend/EndlessBattle.Tests/TestContent/` 的測試職業自己定義權重，不必跟著改，除非某條測試要驗的就是新預設。
- **後台**：新增職業時表單帶入的預設權重若寫死舊預設（`admin/src/content/jobs/jobCombatWeights.ts` 等），改成新預設；怪物表單若有「沒填時用敏捷／精神」的提示文字，一併改。
- **平衡報告**：重存 `backend/balance-baseline/report.json`；回報重存前後各職業勝率與每秒傷害的差異（預期盜賊、刺客對物理怪的承傷變高，術士、魔導師的魔法暴擊變高，樂手線魔法暴擊變低——這些是推論，以報告數字為準）。
- **驗收**：新增與修改的測試通過；`./scripts/check.sh` exit code 0；內容能載入。
- **不在範圍**：見 Non-Goals。

## Risks / Trade-offs

- 盜賊、刺客力量低，物理暴擊抵抗明顯下降；使用者已知並接受（靠迴避，太慘再調）。
- 樂手、舞者、獸師的魔法暴擊改看智力後會下降。
- 怪物的物理暴擊抵抗與魔法暴擊改讀力量、智力，個別怪物的強弱會變；等怪物重調一起看。
- 完成後仍不能部署 NAS（怪物重調前）。
