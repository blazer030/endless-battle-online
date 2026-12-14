## ADDED Requirements

### Requirement: The monster form edits rarity and whether it can hatch

The monster form SHALL offer 稀有度 as a select with 依出現率 (the content states nothing), 普通 (Common), 少見 (Uncommon), 稀有 (Rare) and 傳說 (Legendary), and 可孵化 as a select with 預設, 可以 and 不可以. Beside each it SHALL show the value the game uses when the field is left at its first option. For a monster with a mission id the 可孵化 select SHALL be disabled and show 不可以. The monster list SHALL show the effective rarity and whether the monster can hatch.

#### Scenario: Default rarity is shown

- **WHEN** an editor opens a monster with 出現率 0 that states no rarity
- **THEN** 稀有度 shows 依出現率 with 普通 beside it, and 可孵化 shows 預設 with 可以 beside it

#### Scenario: Marking a monster as met but not hatchable

- **WHEN** an editor sets 可孵化 to 不可以 on a monster without a mission id and saves
- **THEN** the draft record has `hatchable` false and the list shows that the monster cannot hatch

#### Scenario: Mission monsters are locked

- **WHEN** an editor opens a monster whose mission id is `mission-267`
- **THEN** 可孵化 is disabled and shows 不可以

### Requirement: The item form edits the egg place

For an item whose consumable kind is 寵物蛋 the item form SHALL show 蛋的地點, a required select of the places in `world.json`, and SHALL keep the 能力倍率 label for `amount`. The consumable kind select SHALL NOT offer 捕捉道具. For every other consumable kind 蛋的地點 SHALL NOT be shown.

#### Scenario: Editing a region egg

- **WHEN** an editor opens 中央平原的蛋
- **THEN** 蛋的地點 shows 中央平原 and the consumable kind select has no 捕捉道具 option

#### Scenario: Other consumables have no egg place

- **WHEN** an editor opens a supply potion
- **THEN** the form has no 蛋的地點 field
