## Why

使用者 2026-12-26 看怪物資料時發現：「後面很多怪的4項能力值都一樣」「怪物和怪物間只有基礎能力的差別」。第二大區以後每個地點 10 隻裡有 5～9 隻四項能力完全相同，兩種護甲也相同。原因是這些怪物照「地點基準 × 定位倍率」產生，而定位幾乎只動 HP、傷害與護甲。

使用者定的方向：每隻怪由四項各自決定——種族、攻擊型態（「是物理還是魔法要單獨定，定位是另外一件事」）、定位、等級（「把 一般，菁英，首領 當作第4個變數，剩下的定位一定要挑一種」；菁英「可能全面都上升」）。這四項「不是要寫進程式」「只是設定能力值的標準」。分配名單與平衡對照使用者已回「怪物分配可以」。
使用者看過分配後又說「中央大陸的我覺得也可以調整一下」，所以中央大陸 43 隻也照同一套重排。中央大陸沒有既定的地點基準，這次補上。

## What Changes

- 怪物 Lv 1 數值的產生規則改成：地點基準 × 校正 × 種族 × 定位 × 等級，攻擊型態決定主要傷害是物理或魔法。規則寫在 `monster-baseline`。
- `backend/content/monsters.json` 的 211 隻（monster-1001～1211，五個大區全部）換成新數值：HP、兩種傷害、兩種護甲、四項能力、經驗；精準定位寫 `hit` 與一種暴擊值，狂暴定位寫 `stability` 50；原本寫的 `evasion` 等覆寫值拿掉。菁英另外提高金錢。數值在本變更的 `values.json`。
- 中央大陸四個地點補上各自的 Lv 1 基準（取現在一般怪的平均，整體強度與現在相當），43 隻照同一套規則重排。規則寫在 `central-continent-monsters`。
- 不加任何內容欄位，不改程式。種族、定位、等級只記在本變更的 design.md，之後資訊頁要顯示再另開變更。

## Non-Goals

- 種族相剋、對某種族加成的技能或裝備。
- 改怪物的技能、掉落、遭遇等級、遇敵率。
- 改攻擊型態（全部沿用現在的）。
- 因個別職業在個別地點變難而調怪（使用者的難度取向：太難調職業、不調怪）。

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `monster-baseline`: Lv 1 數值由四項決定。
- `magic-kingdom-monsters`: 魔法王國的怪可以寫穩定度與魔法暴擊值。
- `central-continent-monsters`: 中央大陸 43 隻的 Lv 1 數值改由地點基準與四項產生，可以寫命中、暴擊值與穩定度。

## Impact

- Affected specs: monster-baseline、magic-kingdom-monsters、central-continent-monsters
- Affected code:
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/balance-baseline/report.json（重新產生）
  - .design-work/work/mechanics（機制成品的地區與怪物頁，由主 session 在封存後重新產生）
- 排在 split-damage-weights、mixed-job-stats 封存之後套用，平衡報告才是對著新的職業數值。
