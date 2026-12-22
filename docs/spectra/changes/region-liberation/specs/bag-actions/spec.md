## MODIFIED Requirements

### Requirement: Item fields for the bag screen

Every item in inventory responses SHALL also carry:

- `contentOrder`: the item's zero-based position in the content item list;
- `weaponSkill.skillId` alongside the weapon skill's name, level and rate;
- `elixir`: for elixirs, the buff kind, multiplier and seconds; otherwise null;
- `stone`: for stones, whether it is random, the fixed bonus, and for random stones the minimum and maximum bonus; otherwise null;
- `refineRanges`: for refine stones, each stat with a non-null range as the stat's complete field name with minimum and maximum, in the order attack, magicAttack, defense, magicDefense, maxHealthPoints, strength, intelligence, agility, spirit; otherwise empty.

An item SHALL NOT carry `key`: a key is an item of the category `Key` with no effect of its own (see the `region-liberation` capability, "Every place is entered without a key or a pass").

#### Scenario: Content order follows the content file

- **WHEN** a character holding two items whose content positions are 3 and 10 requests the inventory
- **THEN** the items report `contentOrder` 3 and 10

#### Scenario: Effect values of non-equipment items

- **WHEN** a character holding an elixir, a fixed stone, a random stone, a refine stone and a key requests the inventory
- **THEN** each item carries its own effect values and the other effect fields are null or empty, and no item has a `key` field

##### Example: effect fields

| Item (test content) | Field | Value |
| --- | --- | --- |
| `test-exp-elixir` (Experience ×1.5 for 3600 seconds) | `elixir` | `{ kind: "Experience", multiplier: 1.5, seconds: 3600 }` |
| `test-stone` (fixed attack 5) | `stone` | `{ random: false, fixed.attack: 5, minimum: null, maximum: null }` |
| `test-random-stone` (random attack 1～5) | `stone` | `{ random: true, minimum.attack: 1, maximum.attack: 5 }` |
| `test-refine-stone` (Lv 1, attack 1～2, defense 1～2) | `refineRanges` | `[{ stat: "attack", minimum: 1, maximum: 2 }, { stat: "defense", minimum: 1, maximum: 2 }]` |
| `test-key` (category `Key`) | `elixir`, `stone` / `refineRanges` | null / empty |
| `test-sword` | `elixir`, `stone` / `refineRanges` | null / empty |

#### Scenario: Weapon skill carries its skill id

- **WHEN** a character holding a weapon with a skill requests the inventory
- **THEN** the item's weapon skill carries the skill id, name, level and rate

##### Example: test weapon

- **GIVEN** `test-burst-blade` with weapon skill `burst` at level 2 and rate 100
- **WHEN** the inventory is requested
- **THEN** its `weaponSkill` is `{ skillId: "burst", name: <name of burst>, level: 2, rate: 100 }`

#### Scenario: Refine stone that rolls maximum health points

- **WHEN** a character holding a refine stone whose content range is maximum HP 25–50 requests the inventory
- **THEN** its `refineRanges` is `[{ stat: "maxHealthPoints", minimum: 25, maximum: 50 }]`
