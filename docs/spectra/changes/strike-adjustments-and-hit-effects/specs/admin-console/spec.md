## ADDED Requirements

### Requirement: The skill form edits adjustments, effects on hit and effect timing

Each entry of a level's 出手 list in the skill form SHALL have a "調整" list and a "命中後的效果" list, each with an add button and a remove button on every row, saved in the order shown. A 調整 row SHALL have a 種類 choice (傷害倍率, 命中率, 暴擊率, 必定命中, 必定暴擊, 無視護甲), the number input of that kind (a percent for 傷害倍率 and 無視護甲, percentage points for 命中率 and 暴擊率, none for 必定命中 and 必定暴擊) and an optional 機率 input (1 to 100, empty for always). A kind already used on the entry SHALL NOT be offered again on that entry; 命中率 and 必定命中 SHALL NOT be offered on an entry judged as magic, nor 無視護甲 on an entry of 傷害類型 真實. A 命中後的效果 row SHALL be edited with the fields the form uses for a level's effect, without 連擊 among the kinds and without a 生效時機.

Each effect of a level that has at least one 出手 entry SHALL have a "生效時機" choice: 發動時 (the default, saved without `when`), 出手後 (`AfterStrikes`), 任一下命中 (`AnyStrikeHit`) and 全部命中 (`AllStrikesHit`). The choice SHALL NOT be shown on a level without 出手 entries, and removing the last entry of a level SHALL save its effects without `when`.

Saving SHALL write `modifiers` and `onHit` only for entries whose lists have rows. A value the server refuses SHALL be shown as the form shows other refusals.

#### Scenario: Adding an adjustment

- **WHEN** the admin adds a 調整 row 命中率 −10 to level 1's first entry and saves
- **THEN** the draft's entry has `"modifiers": [{ "kind": "HitRate", "amount": -10 }]`

#### Scenario: An adjustment with a chance

- **WHEN** the admin adds 傷害倍率 150 with 機率 50 and saves
- **THEN** the draft's entry has `{ "kind": "DamageMultiplier", "percent": 150, "chance": 50 }`

#### Scenario: Kinds that do not fit are not offered

- **WHEN** the admin opens the 種類 choice on an entry whose 來源 is 魔法傷害 and which already has 必定暴擊
- **THEN** 命中率, 必定命中 and 必定暴擊 are not offered

#### Scenario: An effect on hit

- **WHEN** the admin adds to 命中後的效果 a 能力增減 on the opponent, 物理護甲 −20% for 3 rounds, and saves
- **THEN** the draft's entry has that effect in `onHit`

#### Scenario: Effect timing

- **WHEN** the admin sets an effect's 生效時機 to 全部命中 on a level with a 出手 entry and saves
- **THEN** the draft's effect has `"when": "AllStrikesHit"`

#### Scenario: Timing goes away with the strikes

- **WHEN** the admin removes every 出手 entry from a level whose effect has 生效時機 全部命中 and saves
- **THEN** the draft's effect has no `when` key and the level no `strikes` key

#### Scenario: Empty lists are not written

- **WHEN** the admin saves an entry with no 調整 rows and no 命中後的效果 rows
- **THEN** the draft's entry has no `modifiers` key and no `onHit` key
