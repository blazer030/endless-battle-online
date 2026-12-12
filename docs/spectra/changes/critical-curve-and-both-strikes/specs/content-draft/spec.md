## ADDED Requirements

### Requirement: Skill records carry two-sided strikes

A skill record of the admin API SHALL carry, with the same names and values as the content file, the strike source `BothDamage` and the `physicalPercent` and `magicPercent` of such an entry. Reading a skill that has such an entry and writing it back unchanged SHALL leave the content file byte-for-byte the same. A draft write SHALL be rejected by the checks that content loading applies to these fields.

#### Scenario: A two-sided strike round-trips

- **WHEN** a skill whose level 1 has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]` is read through the admin API and written back unchanged
- **THEN** the draft file holds the same bytes for that skill as the content file

#### Scenario: A draft with a broken two-sided strike is rejected

- **WHEN** a draft write sets a strike to `{ "source": "BothDamage", "physicalPercent": 90 }`
- **THEN** the write is rejected with the error of the check that content loading applies
