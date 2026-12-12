## Summary

戰鬥值預設看的能力改兩項：物理暴擊抵抗改看力量、魔法暴擊改看智力；12 個職業的權重跟著改成新預設，並調整刺客（拿掉物理護甲 −10%、物理暴擊傷害 +20）。

## Motivation

使用者 2026-12-12 討論二階技能時決定調整能力的分工：

- 「把物理暴擊抵抗改成看力量，魔法護甲改成看精神，魔法暴擊改成看智力，這些是改預設值」
- 「全改新預設，讓術士和魔導士的魔法護甲維持摻智力」
- 「盜賊靠迴避，如果到時候發現真的還是太慘再做調整」
- 「我想先拔掉刺客物理護甲-10% 然後再加暴擊傷害20%」

魔導師的設計本來就是魔法暴擊較高（魔法連擊 Lv 5 提高暴擊率、Lv 10 靠暴擊追加），魔法暴擊看智力後與這條線一致；力量也多一個防禦面的用途。

## Proposed Solution

- **預設權重**（沒有職業的戰鬥者，也就是沒有直接填戰鬥值的怪物）：物理暴擊抵抗＝力量 × 1（原本敏捷 × 1）、魔法暴擊＝智力 × 1（原本精神 × 1）。其餘六項不變。
- **12 個職業的內容**（`backend/content/jobs.json` 的 `combatWeights`）：每個職業的 `physicalCriticalResistance` 改成力量 1、`magicCritical` 改成智力 1，包含原本用混合權重的戰士、騎士（物理暴擊抵抗）與術士、魔導師（魔法暴擊）。
- **魔法護甲**：10 個職業現在已經只看精神，不用改；術士、魔導師照使用者的決定維持智力與精神混合。所以 `magicArmor` 的內容與「只能用智力與精神」的規則都不動。
- **刺客（job-14）**：拿掉職業補正裡的物理護甲 −10%；`criticalDamage.physical` 從 175 改成 195（Claude 的解讀：「加暴擊傷害 20%」是暴擊傷害加 20 個百分點、只加物理；使用者看提案時可以改）。
- 怪物有力量與智力（`monsters.json` 461 隻都有 `strength`、`intelligence`，沒有任何一隻直接填戰鬥值），預設改了之後怪物的物理暴擊抵抗、魔法暴擊跟著改讀這兩項；怪物數值本身不動（等怪物重調）。
- 平衡報告的基準重存，並回報改之前與之後的差異。

## Non-Goals (optional)

- 不調其他職業補正、成長、傷害權重。
- 不為盜賊線補償（使用者：靠迴避，太慘再調）。
- 不調怪物的數值；不改命中、迴避、物理暴擊、魔法暴擊抵抗、魔法抵抗、異常狀態抵抗的預設。
- 不改遊戲畫面的版面；能力明細（stat-breakdown）照新的權重自動顯示。

## Alternatives Considered (optional)

- 保留戰士、騎士、術士、魔導師的混合權重：使用者選「全改新預設」。

## Impact

- Affected specs: combat-stat-weights, character-stats
- Affected code:
  - Modified:
    - backend/EndlessBattle.Domain/Content/CombatWeights.cs
    - backend/EndlessBattle.Tests
    - backend/content/jobs.json
    - admin/src/content/jobs
  - New: (none)
  - Removed: (none)
