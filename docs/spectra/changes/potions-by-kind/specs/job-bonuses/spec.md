## MODIFIED Requirements

### Requirement: Equipment that fails its requirements stays equipped but inactive

Every equipped item SHALL be either active or inactive. An inactive item SHALL stay in its slot and SHALL contribute nothing: no base bonus, no refine bonus, no socket rolls, no weapon attack, and an inactive weapon's weapon skill SHALL NOT be available in battle. The active set SHALL be recomputed whenever values are computed: start with every equipped item active; mark inactive every item whose job restriction or any stat requirement is not met given the items currently active; repeat until no item changes. The result SHALL NOT depend on the order in which the items were equipped. An item SHALL become active again as soon as its requirements are met, without being re-equipped. A job change SHALL NOT unequip anything.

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

### Requirement: APIs report job bonuses and inactive equipment

The character response's stats SHALL be the adjusted values. Every equipped item in the inventory response SHALL carry `active` (true or false), and the inventory response SHALL carry `jobBonuses`, the current job's bonus list. The job list response and the public job data used by character creation SHALL carry each job's `bonuses`. Each bonus SHALL be `{ target, kind, value }` with the same names as the content. The inventory's equipment bonus total SHALL count only active items.

#### Scenario: Inactive item in the inventory response

- **GIVEN** a character wearing boots whose requirement is not met
- **WHEN** the client requests `GET /api/inventory`
- **THEN** the boots are listed as equipped with `active` false, and the equipment bonus total does not include their bonuses

##### Example: bonus entry

- **GIVEN** a job whose content has `{ "target": "PhysicalArmor", "kind": "Percent", "value": 20 }`
- **WHEN** the client requests the job list
- **THEN** that job's `bonuses` contains `{ "target": "PhysicalArmor", "kind": "Percent", "value": 20 }`
