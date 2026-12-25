## Why

現在每個職業只有一組傷害權重，物理與魔法傷害是同一個基礎傷害各乘一個加乘，所以劍士的魔法傷害也是用力量和敏捷算的。使用者 2026-12-26：「這樣像劍士的魔法計算也會用力量和敏捷／感覺物理傷害和魔法傷害應該要各自用能力值去換算比較合理」。

## What Changes

- **BREAKING（內容檔格式）** 職業的 `damage` 改成兩組權重：`physicalWeights`、`magicWeights`，各自可以填四項能力的任何一項（使用者：「每個職業自己定」）；`weights`、`physicalMultiplier`、`magicMultiplier` 拿掉。
- 物理傷害上限＝各能力 × 物理權重的合計 ×（1＋裝備物理攻擊 ÷ 100）；魔法同理。兩邊不再共用基礎傷害。穩定度、普通攻擊的規則不變。
- 普通攻擊：格鬥家改物理、吟遊詩人改魔法、馴獸師改物理；兩面只剩元素劍士（使用者的決定）。
- 十四個職業的新權重（使用者看過草案；格鬥家的魔法、吟遊詩人與馴獸師改單面後主要那一邊的數字是主 session 定的，見 design.md）：

| 職業 | 物理傷害 | 魔法傷害 | 普通攻擊 |
| --- | --- | --- | --- |
| 戰士 | 力量 1.2＋敏捷 0.4 | 智力 0.6＋精神 0.2 | 物理 |
| 術士 | 力量 0.6＋敏捷 0.2 | 智力 1.3＋精神 0.3 | 魔法 |
| 盜賊 | 敏捷 1.0＋力量 0.6 | 智力 0.6＋精神 0.2 | 物理 |
| 樂手 | 精神 0.5＋敏捷 0.3 | 精神 1.0＋智力 0.6 | 魔法 |
| 劍士 | 力量 1.5＋敏捷 0.3 | 智力 0.6＋精神 0.2 | 物理 |
| 騎士 | 力量 1.1＋精神 0.3 | 精神 0.6＋智力 0.3 | 物理 |
| 魔導師 | 力量 0.6＋敏捷 0.2 | 智力 1.6＋精神 0.2 | 魔法 |
| 祈禱師 | 力量 0.5＋精神 0.2 | 智力 1.0＋精神 0.5 | 魔法 |
| 刺客 | 敏捷 1.2＋力量 0.5 | 智力 0.6＋精神 0.2 | 物理 |
| 格鬥家 | 敏捷 0.9＋力量 0.8 | 智力 0.6＋精神 0.2 | 物理（原兩面） |
| 吟遊詩人 | 敏捷 0.4＋精神 0.2 | 精神 1.1＋智力 0.6 | 魔法（原兩面） |
| 馴獸師 | 敏捷 0.9＋精神 0.7 | 精神 0.5＋智力 0.2 | 物理（原兩面） |
| 元素劍士 | 力量 1.0＋敏捷 0.2 | 智力 1.0＋精神 0.2 | 兩面 |
| 咒術師 | 敏捷 0.4＋力量 0.2 | 智力 1.2＋敏捷 0.4 | 魔法 |

- 跟著改的規則：`Any` 類的追加傷害改照兩組權重的合計比例分給兩個部分；主要攻擊型態（`dominantAttackKind`）在兩面時比兩組權重的合計。
- 後台職業表單「傷害」區改成物理傷害、魔法傷害兩列權重，拿掉物理加乘、魔法加乘；遊戲 API 回的職業傷害設定跟著改欄位；背包換裝預覽照新公式算。

## Non-Goals

- 不改怪物、寵物、傭兵的傷害來源（怪物的傷害是內容直接填的）。
- 不改技能內容。三個改成單面的職業若有技能因此變得不合理，只列出來回報，另外處理。
- 不改護甲、命中、暴擊等其他公式；不改裝備。
- 不重算已有角色的能力值（傷害是即時算的，改完立刻生效，不需要資料遷移）。
- 職業特性、同線加成不在這次。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `combat-formulas`: 職業傷害設定的格式與數值、傷害公式、`Any` 追加傷害的分配、兩面普攻的例子。
- `game-api-contract`: 主要攻擊型態的判定、職業傷害設定的欄位。
- `content-draft`: 職業紀錄的傷害欄位。
- `admin-console`: 職業表單的傷害區。
- `skill-strikes`, `character-stats`, `balance-report`, `job-bonuses`, `bag-screen`: 例子裡的職業設定改用新寫法，規則不變。

## Impact

- Affected specs: combat-formulas, game-api-contract, content-draft, admin-console, skill-strikes, character-stats, balance-report, job-bonuses, bag-screen
- Affected code:
  - backend/content/jobs.json、backend/EndlessBattle.Tests/TestContent 的職業
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs、Battle/CombatFormulas.cs、Battle/CombatantState.cs、Battle/RoundResolver.cs、Characters/StatBreakdown.cs、Characters/CombatBridge.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs、JsonGameContent.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs、JobDamageCheck.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs、backend/openapi（產生）
  - frontend/src/game/bagStats.ts、inventory.ts、frontend/src/api/inventoryData.ts、schema.ts（產生）
  - admin/src/content/jobs/JobVo.ts、JobConverter.ts、JobFormModal.tsx、schema.ts（產生）
- 機制成品「EBO 遊戲機制」職業頁的「怎麼打」表與資訊頁設計稿的能力計算要跟著更新（主 session 與 EBO-design）。
