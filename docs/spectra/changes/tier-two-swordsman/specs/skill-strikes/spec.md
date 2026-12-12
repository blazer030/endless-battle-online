## ADDED Requirements

### Requirement: A strike entry can wait for the earlier entries

An entry of a level's `strikes` list SHALL accept an optional `when` whose only value is `AllPreviousStrikesHit`. Such an entry SHALL be thrown only when every hit of every earlier entry thrown in the same activation landed; otherwise the entry SHALL be skipped: no hit roll, no miss, no event. A skipped entry SHALL NOT count for a level effect's `when` (`AllStrikesHit` considers only the hits thrown). Content loading SHALL fail with a `GameContentException` that names the skill and the level for any other value and for a `when` on the first entry. The strike line of the effect summary SHALL write such an entry as `全部命中後再造成 <its usual phrase>`.

#### Scenario: Thrown or skipped

##### Example: two entries of 1 hit, then a third with `when`

| First | Second | Third |
| --- | --- | --- |
| hit | hit | thrown |
| hit | miss | skipped |
| miss | hit | skipped |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the third entry is thrown or skipped as in the row

#### Scenario: A skipped entry does not break AllStrikesHit

- **GIVEN** a level with two entries, the second with `when` `AllPreviousStrikesHit`, and a level effect with `when` `AllStrikesHit`
- **WHEN** the first entry misses
- **THEN** the second is skipped and the level effect does not come into force
- **AND** when the first and the second both land, the level effect comes into force

#### Scenario: Load check

- **WHEN** the first entry of a level has `when` `AllPreviousStrikesHit`
- **THEN** loading throws a `GameContentException` that names the skill and the level

#### Scenario: Summary line

- **WHEN** the summary is generated for entries `PhysicalDamage` 150% 1 hit, `PhysicalDamage` 150% 1 hit, and `PhysicalDamage` 75% 1 hit with `when` `AllPreviousStrikesHit`
- **THEN** the strike line is `造成 150% 物理傷害，再造成 150% 物理傷害，全部命中後再造成 75% 物理傷害`
