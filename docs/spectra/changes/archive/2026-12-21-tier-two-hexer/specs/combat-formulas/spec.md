## MODIFIED Requirements

### Requirement: Spirit resists stun, silence and damage over time

A combatant's status resistance against an opponent SHALL be its status resistance rating ÷ (its status resistance rating + the opponent's spirit) × 60%; the opponent's value SHALL be its spirit itself, not one of its battle ratings. The chance of a stun or a silence aimed at it SHALL be the effect's chance × (1 − resistance). Damage over time without layers SHALL always apply. The application of a layered damage over time (capability `skill-effects`, "Damage over time can build up in layers") SHALL be rolled at 100% × (1 − resistance), and a failed roll SHALL add no layer and SHALL NOT start its rounds over. Every tick of a damage over time without layers SHALL be multiplied by (1 − resistance), rounded half away from zero and at least 1. A tick of a layered damage over time SHALL NOT be reduced by resistance: its only meeting with resistance is the roll of its application. Resistance SHALL apply to players, pets and monsters alike.

#### Scenario: Resistance by ratio

##### Example: resistance table

| Target's status resistance rating | Caster's spirit | Resistance | A 50% stun becomes | 100 damage over time without layers becomes | A layered application passes at | A layered tick of 100 becomes |
| --- | --- | --- | --- | --- | --- | --- |
| 1000 | 4000 | 12% | 44% | 88 | 88% | 100 |
| 1000 | 1000 | 30% | 35% | 70 | 70% | 100 |
| 2000 | 1000 | 40% | 30% | 60 | 60% | 100 |
| 4000 | 1000 | 48% | 26% | 52 | 52% | 100 |

- **WHEN** an effect is aimed at a target with the values of a row
- **THEN** the resistance and the results are as in the row
