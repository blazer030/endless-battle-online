## ADDED Requirements

### Requirement: Monster level-1 values accept one decimal place

A monster record's `healthPoints`, `manaPoints`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `strength`, `intelligence`, `agility`, `spirit`, `experience`, `money` and the eight optional battle ratings (`hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`) SHALL be read from and written to the content file as numbers with at most one decimal place. Saving a monster record in which one of them has more than one decimal place SHALL be rejected with an error whose `field` is that field, and the draft SHALL be unchanged. A whole number SHALL be written without a decimal point, so reading and saving a record unchanged SHALL leave the draft file's bytes for that monster unchanged. `element`, `encounterRate`, `stability` and `armorPenetration` SHALL stay integers. The monster form of the admin console SHALL accept one decimal place in the inputs of these fields. The content sheet (`tools/content-sheet`) SHALL export these values as written and import them back without rounding.

#### Scenario: A decimal value survives reading and saving

- **WHEN** the admin reads a monster record whose content has `"physicalDamage": 3.5` and saves it unchanged
- **THEN** the draft file still has `"physicalDamage": 3.5` for that monster and no other field changes

#### Scenario: A whole number is written as before

- **WHEN** the admin reads a monster record whose content has `"healthPoints": 100` and saves it unchanged
- **THEN** the draft file has `"healthPoints": 100`, not `100.0`

#### Scenario: Two decimal places are rejected

- **WHEN** the admin saves a monster record with `physicalArmor` 2.15
- **THEN** the save is rejected with an error whose `field` is `physicalArmor`, and the draft is unchanged

#### Scenario: The content sheet keeps the decimal

- **GIVEN** a monster whose `agility` is 2.7
- **WHEN** the content is exported to a sheet and the sheet is imported back unchanged
- **THEN** the monster's `agility` is 2.7 and the content files are unchanged

## MODIFIED Requirements

### Requirement: Monster records carry experience

A monster record SHALL carry a required `experience` field, a non-negative number with at most one decimal place, read from and written to the content file under that name. Saving a monster record without `experience`, with a negative value or with a value that has more than one decimal place SHALL be rejected with an error whose `field` is `experience`.

#### Scenario: Reading and saving a monster keeps its experience

- **WHEN** the admin reads a monster record whose content has `"experience": 13` and saves it unchanged
- **THEN** the draft file still has `"experience": 13` for that monster and no other field changes

#### Scenario: A negative experience is rejected

- **WHEN** the admin saves a monster record with `experience` −1
- **THEN** the save is rejected with an error whose `field` is `experience`, and the draft is unchanged
