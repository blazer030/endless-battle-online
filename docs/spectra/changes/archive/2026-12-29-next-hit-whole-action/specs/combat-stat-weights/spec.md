## MODIFIED Requirements

### Requirement: Skills change battle ratings, not base stats

A skill's `StatChange` effect SHALL NOT name a base stat: loading SHALL fail, naming the skill, when its `stat` is `Agility`, `Spirit`, `Strength` or `Intelligence`. `StatChange` SHALL accept the eight rating stats `HitRating`, `EvasionRating`, `PhysicalCriticalRating`, `MagicCriticalRating`, `PhysicalCriticalResistanceRating`, `MagicCriticalResistanceRating`, `MagicResistanceRating` and `StatusResistanceRating`, each with `percent`, `amount` or `scaling`, on the caster or the opponent. The changes to one rating of one combatant SHALL combine like the changes to damage and armor: the percents are summed and applied to the rating the combatant entered the fight with, the amounts and scaled amounts are added, and the result is at least 0: a rating SHALL never be negative, however large the reductions are, and the chance formulas SHALL treat a rating of 0 as they treat any other value (for the hit, magic resistance and status resistance chances two zeros give the middle of the range, and a critical rating of 0 gives a critical chance of 0%, as in "Two zeros do not divide by zero" of the `combat-formulas` capability). The rating changes SHALL apply to players and monsters alike, including a rating a monster's content gives directly. Initiative and escape SHALL NOT be changed by a rating change. The existing `HitRate`, `Evasion` and critical chance stats, which add percentage points to a chance, SHALL stay as they are. The generated effect text of a rating change SHALL use the rating's name and the percent or amount (for example `迴避 +10%`), distinct from the text of the percentage-point stats.

#### Scenario: A rating percent raises the caster's rating

- **GIVEN** a caster who entered the fight with evasion 200 and a skill with `StatChange` caster `EvasionRating` percent 10 for 3 rounds
- **WHEN** the skill takes effect
- **THEN** the caster's evasion is 220 for those rounds and its hit, which the skill does not name, is unchanged

##### Example: combining changes to one rating

| Rating on entering the fight | Changes in effect | Rating |
| --- | --- | --- |
| 200 | percent 10 and percent 5 | 230 |
| 200 | percent −30 from the opponent | 140 |
| 200 | percent 10 and amount 40 | 260 |
| 20 | percent −150 | 0 |
| 200 | amount −490 | 0 |
| 200 | amount −490 and percent 50 | 0 |
| 0 | percent 50 | 0 |
| 0 | amount 30 | 30 |

- **WHEN** the changes of a row are in effect on a combatant
- **THEN** its rating is as in the row

#### Scenario: A rating reduced to 0 leaves no chance

- **GIVEN** an attacker whose physical critical rating is 300 under an opponent's effect of `PhysicalCriticalRating` amount −490, and a defender whose physical critical resistance is 300
- **WHEN** the attacker's physical critical chance is computed
- **THEN** the rating used is 0 and the chance is 0%

#### Scenario: Critical damage does not go below 100

- **GIVEN** an attacker whose physical critical damage is 140 under an effect of `PhysicalCriticalDamage` −60
- **WHEN** it lands a critical physical part whose damage roll gives 200
- **THEN** the part's damage before armor is 200

#### Scenario: A base stat is rejected

- **WHEN** a skill whose effect is `StatChange` caster `Agility` percent 10 is loaded
- **THEN** loading fails naming the skill

#### Scenario: Initiative ignores rating changes

- **GIVEN** two combatants with agility 100 each, one of them under an effect that raises its evasion rating by 30%
- **WHEN** the initiative chance is computed
- **THEN** it is 50%
