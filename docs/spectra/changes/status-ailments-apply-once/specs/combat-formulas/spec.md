## MODIFIED Requirements

### Requirement: Spirit resists stun, silence and damage over time

A combatant's status resistance against an opponent SHALL be its status resistance rating ÷ (its status resistance rating + the opponent's spirit) × 60%; the opponent's value SHALL be its spirit itself, not one of its battle ratings. Status resistance SHALL be met once, when a stun, a silence or a damage over time is applied to the combatant (capability `skill-effects`, "Stun, silence and damage over time are applied once"): the application SHALL be rolled at the effect's chance × (1 − resistance), where a damage over time, layered or not, has a chance of 100. A status that was applied SHALL work in full: status resistance SHALL NOT be rolled again while it lasts and SHALL NOT reduce a tick of damage over time. A `StatChange` on the opponent SHALL NOT be resisted.

#### Scenario: Resistance by ratio

##### Example: resistance table

| Target's status resistance rating | Caster's spirit | Resistance | A 50% stun or silence is applied at | A damage over time is applied at | A tick of 100 of an applied damage over time is |
| --- | --- | --- | --- | --- | --- |
| 1000 | 4000 | 12% | 44% | 88% | 100 |
| 1000 | 1000 | 30% | 35% | 70% | 100 |
| 2000 | 1000 | 40% | 30% | 60% | 100 |
| 4000 | 1000 | 48% | 26% | 52% | 100 |

- **WHEN** an effect is aimed at a target with the values of a row
- **THEN** the resistance and the results are as in the row

---
