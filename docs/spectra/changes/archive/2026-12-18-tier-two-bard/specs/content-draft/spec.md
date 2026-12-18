## MODIFIED Requirements

### Requirement: Records carry the combat settings

A job record SHALL carry its damage weights for the four base stats, its physical multiplier, its magic multiplier and its stability. A monster record SHALL carry the optional `stability`, `armorPenetration` and the eight battle ratings (`hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`), absent when the content does not set them. A monster record SHALL name its damage maximums and armors `physicalDamage`, `magicDamage`, `physicalArmor` and `magicArmor`. An item record SHALL name its attack and armor bonuses `physicalAttack`, `magicAttack`, `physicalArmor` and `magicArmor` and SHALL carry `armorPenetration` and the eight battle ratings under the same names, in its bonus, its random stone values and its refine ranges; a rating the content does not set SHALL NOT be written to the draft. Skill records SHALL use the value names of the combat formulas. Saving a record SHALL apply the same checks as content loading.

#### Scenario: Read a job's damage settings

- **WHEN** the admin reads the record of job-16 吟遊詩人
- **THEN** the record has damage weights spirit 1.1 and agility 0.6 with strength and intelligence 0, physical multiplier 0.3, magic multiplier 0.7 and stability 70

#### Scenario: An invalid damage setting is refused

- **WHEN** the admin saves a job record whose stability is 0
- **THEN** the draft is not changed and the response reports the failed check

#### Scenario: A monster without the optional fields round-trips

- **WHEN** the admin reads a monster record that sets none of the optional fields and saves it unchanged
- **THEN** the draft file's entry for that monster is unchanged

#### Scenario: An item rating bonus round-trips

- **WHEN** the admin saves an item record whose bonus has `statusResistance` 25 and reads it again
- **THEN** the record's bonus has `statusResistance` 25, the draft entry's `bonus` has the key `statusResistance`, and no other rating key was added

#### Scenario: A negative rating is refused

- **WHEN** the admin saves a monster record with `magicResistance` −1 or an item record whose bonus has `hit` −5
- **THEN** the draft is not changed and the response reports the failed check



---

### Requirement: Records carry the normal attack and the strike

A job record SHALL carry its `normalAttack` inside its damage settings. A skill record SHALL carry, in each level, the level's `strikes` list, each entry with `source`, `percent`, `damageType` and, when present in the content, `hits` and `judgedAs`; a level without strikes SHALL have no `strikes` key in the record and none SHALL be written to the draft. Saving a record SHALL apply the same checks as content loading.

#### Scenario: A job's normal attack round-trips

- **WHEN** the admin reads the record of job-16 吟遊詩人 and saves it unchanged
- **THEN** the record has `normalAttack` `Both` and the draft file's entry for that job is unchanged

#### Scenario: A skill without strikes round-trips

- **WHEN** the admin reads the record of an official attack skill and saves it unchanged
- **THEN** no level of the record has a `strikes` key and the draft file's entry for that skill is unchanged

#### Scenario: A skill with two entries round-trips

- **WHEN** the admin saves a skill record whose level 1 has two strike entries, the first with `hits` 2 and the second without `hits`, then reads it back
- **THEN** the record has the same two entries in the same order and the second has no `hits` key

#### Scenario: Invalid strikes are refused

- **WHEN** the admin saves a skill record whose level 1 has an entry with `hits` 0
- **THEN** the draft is not changed and the response reports the failed check


---

## ADDED Requirements

### Requirement: Skill records carry the bard parts

A skill record of the admin SHALL carry, with the same names as the content file, the `target` value `OwnSide` of a `StatChange`, the `chanceBonus` (`opponentHitPointsAbove`, `amount`) of a `Silence`, the `whileBuffed` of a `RestoreOverTime`, and the effect kind `CastAmplify` (`chance`, `percent`). Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-751`, `skill-752`, `skill-753` and `skill-611` of the released content and writes each back unchanged
- **THEN** the draft's records of the four skills equal the released ones

#### Scenario: A broken part is rejected

- **WHEN** the admin writes a skill whose level with conditions has a `RestoreOverTime` with `whileBuffed` true
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged
