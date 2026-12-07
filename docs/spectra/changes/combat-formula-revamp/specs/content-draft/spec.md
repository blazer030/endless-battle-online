## ADDED Requirements

### Requirement: Records carry the combat settings

A job record SHALL carry its damage weights for the four base stats, its physical share and its stability. A monster record SHALL carry the optional `physicalHit`, `physicalEvasion`, `magicHit`, `magicEvasion`, `stability` and `armorPenetration`, absent when the content does not set them. An item record SHALL name its attack and armor bonuses `physicalAttack`, `magicAttack`, `physicalArmor` and `magicArmor` and SHALL carry `armorPenetration`. Skill records SHALL use the value names of the combat formulas. Saving a record SHALL apply the same checks as content loading.

#### Scenario: Read a job's damage settings

- **WHEN** the admin reads the record of job-16 舞者
- **THEN** the record has damage weights spirit 1.1 and agility 0.6 with strength and intelligence 0, physical share 30 and stability 70

#### Scenario: An invalid damage setting is refused

- **WHEN** the admin saves a job record whose stability is 0
- **THEN** the draft is not changed and the response reports the failed check

#### Scenario: A monster without the optional fields round-trips

- **WHEN** the admin reads a monster record that sets none of the optional fields and saves it unchanged
- **THEN** the draft file's entry for that monster is unchanged
