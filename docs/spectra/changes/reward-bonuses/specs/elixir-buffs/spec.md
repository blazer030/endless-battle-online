## MODIFIED Requirements

### Requirement: Elixir and lodging of the same kind multiply

For a battle starting at time t, the multiplier of a kind SHALL be the active elixir multiplier of that kind (1 when none) multiplied by the active lodging multiplier when the lodging's room grants the same kind (1 otherwise). Attack, Magic, Defense and MagicDefense SHALL multiply attack, magic attack, defense and magic defense respectively, rounded like PHP `round`; Experience SHALL NOT be multiplied this way: the Experience elixir and the Experience lodging SHALL be added to the other experience sources as defined by "Experience of a won fight adds every experience source" in the `reward-bonuses` capability. JobExperience SHALL multiply the proficiency points a level-up adds (see the `job-proficiency-levels` capability) and nothing else. The JobExperience multiplier of a level-up SHALL be judged at the start time of the adventure battle that caused it, at the fight time of the mercenary fight that caused it, and at the request time for a level-up caused by a mission reward or an experience capsule.

#### Scenario: Experience elixir and lodging add

- **WHEN** a battle starts while an Experience elixir ×1.05 and an Experience lodging ×1.10 are both active
- **THEN** the battle's experience multiplier is 1.15

#### Scenario: JobExperience multiplies the proficiency of a level-up

- **WHEN** a character gains one level from a battle that started while a JobExperience bonus was active
- **THEN** the current job gains the multiplied points

##### Example: proficiency of one level-up

| Active JobExperience bonuses | Proficiency added |
| --- | --- |
| none | 400 |
| lodging ×1.10 | 440 |
| elixir ×1.5 | 600 |
| elixir ×1.5 and lodging ×1.10 | 660 |

#### Scenario: An elixir that ended before the battle

- **WHEN** a JobExperience elixir ×1.5 ended before the battle that causes a level-up started
- **THEN** the level-up adds 400 proficiency

#### Scenario: A level-up from an experience capsule

- **WHEN** a character uses an experience capsule that gains one level while a JobExperience elixir ×1.5 is active
- **THEN** the current job gains 600 proficiency

#### Scenario: Combat kinds still multiply

- **WHEN** a battle starts while an Attack elixir ×1.05 and an Attack lodging ×1.05 are both active
- **THEN** the battle's attack multiplier is 1.1025
