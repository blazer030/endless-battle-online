## MODIFIED Requirements

### Requirement: Stat breakdown reports how every value is built

`GET /api/characters/me/stat-breakdown` SHALL require a signed-in account with a character and SHALL return how the character's current values are built, produced by the same computation that produces the character's values. `values` SHALL have 14 entries in the order strength, intelligence, agility, spirit, hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance, status resistance, physical armor, magic armor. Each entry SHALL carry `target`; `terms` (empty for a base stat; for a battle rating or an armor, one entry per base stat whose combat weight for that value is above 0, in the order strength, intelligence, agility, spirit, each with `stat`, the adjusted `value`, `weight` and the unrounded `product`); `base` (the character's own stat for a base stat; for a battle rating or an armor, the sum of the products rounded half away from zero, which is the rating from stats or the base armor); `equipment` (the active equipment's bonus to that value, or its armor); `jobFlat` and `jobPercent` (the current job's bonus for that target, 0 when it has none of that kind); `proficiencyFlat` and `proficiencyPercent` (the sums of the reached level bonuses for that target); and `value`, which SHALL equal the value the character response reports. The entries SHALL NOT carry `fromStat`. Each entry SHALL also carry `subtotal` (`base` + `equipment` + `jobFlat` + `proficiencyFlat`, the value before the percents are applied) and `floored` (true when the computed stat or rating was below 0 and `value` is reported as 0; always false for armor). Every entry of a damage breakdown's `terms` SHALL carry `product` (the stat value × the weight, unrounded), and the products SHALL sum to `baseDamage`. `physicalDamage` and `magicDamage` SHALL each be null when every one of the job's weights for that side is 0, and otherwise carry `terms` (one entry per base stat whose weight in the job's `physicalWeights` — for `magicDamage`, its `magicWeights` — is not 0, in the order strength, intelligence, agility, spirit, each with `stat`, the adjusted `value` and `weight`), `baseDamage` (the unrounded sum of value × weight for that side), `equipmentAttack` (the active equipment's physical or magic attack), `maximum`, `stability` and `minimum`, where `maximum` and `minimum` SHALL equal the damage range the character's battles use. A damage breakdown SHALL NOT carry `multiplier`.

#### Scenario: A base stat with every kind of contribution

- **GIVEN** a character with own strength 340, active equipment giving strength 21, reached level bonuses `Strength` `Flat` 30, and a current job with `Strength` `Percent` 10
- **WHEN** the client requests the stat breakdown
- **THEN** the strength entry has `base` 340, `equipment` 21, `jobFlat` 0, `proficiencyFlat` 30, `jobPercent` 10, `proficiencyPercent` 0 and `value` 430 (391 × 1.1 = 430.1)

#### Scenario: A battle rating lists its terms

- **GIVEN** the same character with adjusted strength 430 and agility 171, a job whose hit weights are strength 0.3 and agility 0.7, no equipment bonus to hit and no bonus on hit
- **WHEN** the client requests the stat breakdown
- **THEN** the hit entry has `terms` strength 430 × 0.3 with `product` 129 and agility 171 × 0.7 with `product` 119.7, `base` 249 (248.7) and `value` 249

#### Scenario: An armor lists its terms and its equipment

- **GIVEN** the same character, a job whose `physicalArmor` weight is strength 0.2 and whose bonus is `PhysicalArmor` `Percent` 10, and active equipment with physical armor 785
- **WHEN** the client requests the stat breakdown
- **THEN** the physical armor entry has `terms` strength 430 × 0.2 with `product` 86, `base` 86, `equipment` 785, `subtotal` 871, `jobPercent` 10 and `value` 958 (871 × 1.1 = 958.1)

##### Example: damage of a physical job

- **GIVEN** a job with physical weights strength 1.2 and agility 0.4, no magic weights and stability 75; a character with adjusted strength 430 and agility 171 whose active equipment has physical attack 30
- **WHEN** the client requests the stat breakdown
- **THEN** `physicalDamage` has `terms` strength 430 × 1.2 and agility 171 × 0.4, `baseDamage` 584.4, no `multiplier`, `equipmentAttack` 30, `maximum` 760 (584.4 × 1.3 = 759.72), `stability` 75 and `minimum` 570, and `magicDamage` is null

##### Example: damage of a job that strikes both ways

- **GIVEN** a job with physical weights spirit 0.5 and agility 0.3, magic weights spirit 1 and intelligence 0.6 and stability 70; a character with adjusted spirit 385, agility 270 and intelligence 200 whose active equipment has physical attack 20 and magic attack 35
- **WHEN** the client requests the stat breakdown
- **THEN** `physicalDamage` has `terms` agility 270 × 0.3 and spirit 385 × 0.5, `baseDamage` 273.5, `maximum` 328 (273.5 × 1.2 = 328.2) and `minimum` 230; `magicDamage` has `terms` intelligence 200 × 0.6 and spirit 385 × 1, `baseDamage` 505, `maximum` 682 (505 × 1.35 = 681.75) and `minimum` 477

#### Scenario: No character

- **WHEN** an account without a character requests the stat breakdown
- **THEN** the API responds the same way `GET /api/characters/me` does for an account without a character
