## Why

使用者 2026-12-13 討論二階技能時定了兩件事，怕之後忘記，先做進遊戲：

1. 技能加的命中、暴擊改成加在「值」上（不再直接加機率）之後，現行暴擊率公式（5%＋自己 ÷（自己＋對手）× 30%）對值太不敏感：暴擊值多 50% 只多 3 個百分點，靠值最高只到 35%。使用者要讓值的影響變大：「暴擊率上限就是 100%，暴擊值大概是對方暴擊抵抗的 3 倍的時候可以到 100%，相同的時候差不多 20%」。曲線的形狀使用者同一天改過一次：先選了指數曲線，後來改成兩段直線——「持平的時候一樣 20%；如果暴擊值比暴擊抵抗高，每高 1% 可以加 0.4% 暴擊率，也就是 3 倍的時候達到 100%；如果是暴擊值比暴擊抵抗低，每低 1% 降 0.1% 暴擊率，也大概是人家 1/3 倍的時候不會爆擊」「如果暴擊值是 0，應該就不會暴擊」。
2. 二階的元素斬要「一擊同時打出物理與魔法兩份」，使用者要它算一擊、演出上不要變成打兩下。現在技能的出手（`strikes`）每一下只能帶一份傷害；只有來源是 `NormalAttack` 而且施放者的普通攻擊是兩面時才會帶兩份，換了職業就少一份。使用者：「加一種 bothDamage 好了，這樣在攻擊的表現上也比較不會變成打兩下，不過我想讓他可以分開設定比例」。
3. 命中率有同樣的問題：現行公式（命中值 × 125 ÷（命中值＋迴避值 × 0.3））雙方相同時就有 96%，加命中的技能沒有空間，加迴避、降命中的技能也只換到幾個百分點。使用者決定比照暴擊改成兩段直線：「持平時的命中率是 70%，命中到 2 倍的時候就可以到 100%，命中到 1/4 的時候命中變成 10%，10% 後就不再降低」。物理因此整體變弱、敏捷低的職業更吃虧，使用者知道並接受：「如果真的遇到一直打不中，那應該就要考慮切換去練賊職，所以其實想要穩定勝率，要做的事就會是平均升上去」。

## What Changes

- **暴擊率改成兩段直線**：雙方相同是 20%。暴擊值比對手同一種的暴擊抵抗高時，暴擊率＝20%＋40% ×（暴擊值 ÷ 抵抗 − 1），3 倍以上 100%；比抵抗低時，暴擊率＝20% − 10% ×（抵抗 ÷ 暴擊值 − 1），抵抗是暴擊值的 3 倍以上時 0%。暴擊值是 0 時 0%；對手的暴擊抵抗是 0（而自己不是 0）時 100%。再加技能的百分點，總和限制在 0%～100%。玩家、怪物、寵物都用同一條公式。
- **命中率改成兩段直線**：雙方相同是 70%。命中值比對手的迴避值高時，命中率＝70%＋30% ×（命中值 ÷ 迴避值 − 1），2 倍以上 100%；比迴避值低時，命中率＝70% − 20% ×（迴避值 ÷ 命中值 − 1），迴避值是命中值的 4 倍以上時 10%。再加減技能的百分點，總和限制在 10%～100%（下限原本是 20%）。只用在物理那一份，魔法仍然必中。
- **上限從 75% 改成 100%**：技能出手的 `CriticalChance` 調整加完之後的上限跟著改成 100%。
- **出手多一種來源 `BothDamage`**：一下同時帶物理、魔法兩份，是同一個攻擊事件。物理那份＝施放者的物理傷害 × `physicalPercent`%，擲命中與物理暴擊、過物理護甲；魔法那份＝魔法傷害 × `magicPercent`%，必中、擲魔法暴擊、過魔法護甲。兩個百分比分開填，不跟施放者的職業走。
- 後台技能表單、草稿檢查、技能說明文字、試算表工具跟著支援 `BothDamage`。
- 平衡基準因為暴擊率與命中率改變而重存。

## Non-Goals (optional)

- 不新增或修改任何正式技能：元素斬等二階技能等二階職業改版時再做，這次正式內容沒有技能使用 `BothDamage`。
- 不改既有技能加暴擊「百分點」的效果與數值；把二階技能改成加在值上是之後內容設計的事。
- 不改寵物的暴擊比較對象（仍是雙方的敏捷＋精神）。

## Capabilities

### New Capabilities

（無）

### Modified Capabilities

- `combat-formulas`: 暴擊率的公式改成兩段直線，上限 100%，暴擊值是 0 時 0%，對手抵抗是 0 時 100%；命中率的公式改成兩段直線，相同 70%、下限 10%。
- `combat-stat-weights`: 五個用舊公式算暴擊率的例子改成新公式的數字（規則本身不變）。
- `skill-strikes`: 出手多一種來源 `BothDamage`（一下帶物理、魔法兩份，百分比分開）；`CriticalChance` 調整的上限改成 100，`HitRate` 調整的下限改成 10。
- `content-draft`: 技能紀錄帶 `BothDamage` 與它的兩個百分比。
- `admin-console`: 技能表單可以選 `BothDamage` 並填兩個百分比。

## Impact

- Affected specs: combat-formulas, combat-stat-weights, skill-strikes, content-draft, admin-console
- Affected code:
  - Modified: backend/EndlessBattle.Domain/Battle/CombatFormulas.cs（暴擊率與命中率的公式與常數）
  - Modified: backend/EndlessBattle.Domain/Skills/SkillStrike.cs、backend/EndlessBattle.Domain/Skills/SkillParts.cs（來源、兩個百分比、載入檢查）
  - Modified: backend/EndlessBattle.Domain/Battle/RoundResolver.cs、backend/EndlessBattle.Domain/Battle/WogBattle.cs（兩面的一下怎麼算、事件）
  - Modified: backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs 與技能的讀取（讀 `physicalPercent`、`magicPercent`）
  - Modified: backend/EndlessBattle.Application/Skills/SkillSummary.cs（說明文字）、backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs（技能紀錄）
  - Modified: backend/openapi 兩份文件、frontend/src/api/schema.ts、admin/src/api/schema.ts（產生檔）
  - Modified: admin/src/content/skills/SkillStrikeFields.tsx、SkillConverter.ts、SkillVo.ts、skillFormValues.ts（表單）
  - Modified: tools/content-sheet（出手的欄位，視實作而定）
  - Modified: backend/EndlessBattle.Tests（公式、出手、內容載入、後台、平衡報告）、backend/EndlessBattle.Tests/TestContent（測試用的兩面出手技能）
  - Modified: backend/balance-baseline/report.json（重存）
