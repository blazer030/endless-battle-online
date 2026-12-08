## Purpose

Job bonuses let each job adjust a character's stats, battle ratings and armor, and define how equipment requirements are checked against the adjusted stats so that equipment whose requirements are no longer met stays equipped but stops counting.

## ADDED Requirements

### Requirement: Jobs define bonuses

Job content SHALL be able to give each job a list `bonuses`; a job without the list has no bonuses. Each entry SHALL have a `target`, a `kind` and a `value`. `target` SHALL be one of `Strength`, `Intelligence`, `Agility`, `Spirit`, `Hit`, `Evasion`, `PhysicalCritical`, `MagicCritical`, `PhysicalCriticalResistance`, `MagicCriticalResistance`, `MagicResistance`, `StatusResistance`, `PhysicalArmor` and `MagicArmor`. `kind` SHALL be `Percent` or `Flat`. `value` SHALL be an integer other than 0; negative values SHALL be accepted; a `Percent` value SHALL be at least −100. A job SHALL have at most one entry per target. Loading SHALL fail, naming the job and the entry, when a target or kind is unknown, a value is 0 or not an integer, a percent is below −100, or a target appears twice.

#### Scenario: A job without bonuses loads

- **WHEN** a job in the content has no `bonuses` list
- **THEN** the content loads and that job has no bonuses

##### Example: valid and invalid entries

| Entry | Result |
| --- | --- |
| `{ "target": "Strength", "kind": "Percent", "value": 10 }` | loads |
| `{ "target": "Evasion", "kind": "Flat", "value": -30 }` | loads |
| `{ "target": "Luck", "kind": "Percent", "value": 10 }` | loading fails |
| `{ "target": "Strength", "kind": "Percent", "value": 0 }` | loading fails |
| `{ "target": "Spirit", "kind": "Percent", "value": -101 }` | loading fails |
| two entries with target `Agility` | loading fails |

### Requirement: Job bonuses adjust stats, ratings and armor

A character's values SHALL be computed with the bonuses of its current job only, in this order. An adjusted base stat SHALL be the character's own stat plus the stat bonus of its active equipment, with the job's bonus for that stat applied. Damage and the eight battle ratings SHALL be computed from the adjusted base stats wherever they were computed from the effective base stats. A battle rating SHALL then be its adjusted agility or spirit × the rating coefficient plus the active equipment's bonus to that rating, with the job's bonus for that rating applied. Physical armor and magic armor SHALL be the active equipment's armor with the job's bonus for that armor applied. Applying a `Percent` bonus SHALL add the value's magnitude × (bonus ÷ 100) to the value and round half away from zero, so that a positive percent always raises the value and a negative percent always lowers it, also when the value is negative; applying a `Flat` bonus SHALL add the bonus. An adjusted base stat or battle rating below 0 SHALL be 0. Physical armor and magic armor SHALL NOT be floored: armor below 0 stays below 0 (see "Armor reduces each part by its own damage" in the `combat-formulas` capability). Job bonuses SHALL NOT change the character's stored base stats, level-up growth, maximum HP or maximum SP.

#### Scenario: Another job's bonuses do not apply

- **GIVEN** a character that was a job with strength +10% and is now a job with no bonuses
- **WHEN** its values are computed
- **THEN** its adjusted strength equals its own strength plus the active equipment's strength bonus

##### Example: percent on a stat flows into damage and ratings

- **GIVEN** a job with damage weights strength 1.2 and agility 0.4, physical multiplier 1, and the bonuses strength +10% and evasion +10%; a character with own strength 40 and agility 20 wearing a sword with physical attack 30 and strength 2
- **WHEN** its values are computed
- **THEN** adjusted strength is 46 (42 × 1.1 = 46.2), physical damage maximum is 82 ((46 × 1.2 + 20 × 0.4) × 1.3 = 82.16), hit is 200 and evasion is 220

##### Example: rounding, flat values, the floor and negative armor

| Value before the job bonus | Job bonus | Result |
| --- | --- | --- |
| physical armor 25 | `PhysicalArmor` Percent 10 | 28 (27.5 rounds away from zero) |
| spirit 15 | `Spirit` Percent −10 | 14 (13.5 rounds away from zero) |
| evasion 200 | `Evasion` Flat 30 | 230 |
| magic armor 12 | `MagicArmor` Flat −20 | −8 |
| spirit 12 | `Spirit` Flat −20 | 0 |
| physical armor −250 | `PhysicalArmor` Percent 10 | −225 |
| physical armor −250 | `PhysicalArmor` Percent −10 | −275 |
| physical armor −250 | none | −250 |
| physical armor 0 (no equipment) | `PhysicalArmor` Percent 20 | 0 |

### Requirement: Equipment requirements compare adjusted stats

An equipment item's stat requirement SHALL be met when the character's adjusted base stat, computed without that item's own bonuses (base bonus, refine bonus and socket rolls), is at least the required value. The bonuses of the character's other active equipment SHALL count. An item's job restriction SHALL be met when the item names no job or names the character's current job.

#### Scenario: Other equipment helps meet a requirement

- **GIVEN** a character with own agility 48 and no job bonus on agility, wearing an active ring with agility 5
- **WHEN** boots that require agility 50 are checked
- **THEN** the requirement is met

##### Example: an item does not help itself

- **GIVEN** a character with own strength 47, no other equipment, no job bonus on strength
- **WHEN** a sword that requires strength 50 and gives strength 5 is checked
- **THEN** the requirement is not met

##### Example: a job bonus lets a character meet a requirement

- **GIVEN** a character with own strength 46 and no equipment
- **WHEN** an axe that requires strength 50 is checked as a job with strength +10% and as a job with no bonuses
- **THEN** it is met as the first job (46 × 1.1 = 50.6, rounded 51) and not met as the second

### Requirement: Equipment that fails its requirements stays equipped but inactive

Every equipped item (the supply slot excluded) SHALL be either active or inactive. An inactive item SHALL stay in its slot and SHALL contribute nothing: no base bonus, no refine bonus, no socket rolls, no weapon attack, and an inactive weapon's weapon skill SHALL NOT be available in battle. The active set SHALL be recomputed whenever values are computed: start with every equipped item active; mark inactive every item whose job restriction or any stat requirement is not met given the items currently active; repeat until no item changes. The result SHALL NOT depend on the order in which the items were equipped. An item SHALL become active again as soon as its requirements are met, without being re-equipped. A job change SHALL NOT unequip anything.

Equipment becoming inactive or active SHALL change only the maximum HP. Whenever a character's maximum HP is below its current HP — after a job change, after equipping or unequipping, or because equipment became inactive — the current HP SHALL become the maximum HP; the current HP SHALL NOT rise when the maximum rises.

#### Scenario: Recovery without re-equipping

- **GIVEN** boots that became inactive after a job change
- **WHEN** the character changes back to the earlier job
- **THEN** the boots are active again and their bonuses count

#### Scenario: An inactive weapon's skill does not activate

- **GIVEN** an equipped weapon with a weapon skill at rate 100 that is inactive because a requirement is not met
- **WHEN** the character fights
- **THEN** the weapon skill never activates, and it activates again in battles fought after the weapon becomes active

##### Example: a job change makes one item inactive, which makes another inactive

- **GIVEN** a character with own strength 28 and agility 48, wearing gloves (strength 3, no requirement), a ring (agility 5, requires strength 30) and boots (physical armor 20, requires agility 50), as a job with no bonuses
- **WHEN** the character changes to a job with strength −10%
- **THEN** the ring is inactive (strength without the ring's own bonus is 31 × 0.9 = 27.9, rounded 28), the boots are inactive (agility is 48 without the ring), the gloves stay active, physical armor is 0, and all three items are still equipped

##### Example: current HP follows a lower maximum

- **GIVEN** a character with base maximum HP 900 and current HP 1,000, wearing an armor with maximum HP 100 that requires strength 30, with adjusted strength 30
- **WHEN** the character changes to a job that lowers its adjusted strength to 27, and later changes back
- **THEN** after the first change maximum HP is 900 and current HP is 900, and after changing back maximum HP is 1,000 and current HP is still 900

##### Example: before the job change all three are active

- **GIVEN** the same character and items as a job with no bonuses
- **WHEN** its values are computed
- **THEN** strength is 31, agility is 53, physical armor is 20 and every item is active

### Requirement: Equipping requires the item to be active afterwards

Equipping an item SHALL be refused when, with the item placed in its slot in place of whatever was there, the item would be inactive; the reason codes SHALL be the existing ones (`JOB_MISMATCH`, `STAT_TOO_LOW:<stat>`), one per unmet requirement. Equipping or unequipping SHALL NOT be refused because it makes another item inactive. Every place that tells the player whether an item's requirements are met (the bag, the shop, the honour exchange list) SHALL use this same check.

#### Scenario: Swapping away the item that carried a requirement

- **GIVEN** a character whose active boots meet agility 50 only because of an active ring with agility 5
- **WHEN** the player equips a different ring with no agility in the ring's slot
- **THEN** the swap succeeds and the boots become inactive

##### Example: the check ignores the replaced item

- **GIVEN** a character with own strength 46 wearing a sword with strength 5, and no job bonus on strength
- **WHEN** the player tries to equip another sword that requires strength 50
- **THEN** it is refused with `STAT_TOO_LOW:strength`, because the worn sword leaves the slot

### Requirement: APIs report job bonuses and inactive equipment

The character response's stats SHALL be the adjusted values. Every equipped item in the inventory response (the supply slot excluded) SHALL carry `active` (true or false), and the inventory response SHALL carry `jobBonuses`, the current job's bonus list. The job list response and the public job data used by character creation SHALL carry each job's `bonuses`. Each bonus SHALL be `{ target, kind, value }` with the same names as the content. The inventory's equipment bonus total SHALL count only active items.

#### Scenario: Inactive item in the inventory response

- **GIVEN** a character wearing boots whose requirement is not met
- **WHEN** the client requests `GET /api/inventory`
- **THEN** the boots are listed as equipped with `active` false, and the equipment bonus total does not include their bonuses

##### Example: bonus entry

- **GIVEN** a job whose content has `{ "target": "PhysicalArmor", "kind": "Percent", "value": 20 }`
- **WHEN** the client requests the job list
- **THEN** that job's `bonuses` contains `{ "target": "PhysicalArmor", "kind": "Percent", "value": 20 }`
