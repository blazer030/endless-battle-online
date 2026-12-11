## MODIFIED Requirements

### Requirement: Roles are checked at load

Content loading SHALL fail with a `GameContentException` that names the skill (and the level, when a level is at fault) when a skill has no `role` or an unknown one, when a skill without conditions or a skill of the passive slot type is not `Support`, or when an `Attack` skill breaks any of these: its slot type is Active; its timing is `BeforeAttack`; every level has at least one condition; every level has a cooldown of at least 1; every effect in a level's `effects` that has no `when` and acts on the caster (a `StatChange` whose target is the caster, `BonusDamage`, `MultiHit`, `DamageReduction`, `AttackElement`, `DefenseElement`, `ElementAdvantage`) has rounds 0 or 1. An effect with `when` and an effect in an entry's `onHit` (capability `skill-strikes`) SHALL NOT be limited to rounds 0 or 1.

#### Scenario: Rejected roles

- **WHEN** the content holds the skill in the left column
- **THEN** loading fails and the message names that skill

##### Example: rejected skills

| Skill | Why |
| --- | --- |
| no `role` field | role is required |
| `role` `Attack`, slot type Passive | attack skills are active |
| `role` `Attack`, timing `AfterHit` | attack skills are tried when the caster acts |
| `role` `Attack`, level 2 cooldown 0 | attack skills have a cooldown |
| `role` `Attack`, `MultiHit` rounds 3 | caster effects of an attack skill last one action |
| `role` `Attack`, with strikes, a `StatChange` on the caster with rounds 3 and no `when` | caster effects of an attack skill last one action |
| `role` `Attack`, no conditions | an always-on skill is a support skill |

#### Scenario: An attack skill may weaken the opponent for several rounds

- **WHEN** an `Attack` skill has `BonusDamage` rounds 1 and a `StatChange` on the opponent for 3 rounds
- **THEN** it loads

#### Scenario: Triggered effects on the caster may last several rounds

- **WHEN** an `Attack` skill with strikes has a `StatChange` on the caster with rounds 3 and `when` `AfterStrikes`, and an entry whose `onHit` has a `StatChange` on the caster with rounds 3
- **THEN** it loads
