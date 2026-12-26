## MODIFIED Requirements

### Requirement: Effects limited to the opening rounds

A `StatChange` effect on either target and a `Stun` effect, in a level without conditions, SHALL accept an optional `openingRounds`, a whole number of at least 1. Such an effect SHALL be in force from the first round of the battle through round `openingRounds`, and SHALL NOT be in force in any later round. Its `rounds` SHALL be 0. A `Stun` with `openingRounds` SHALL be accepted in a level without conditions, and in the rounds it is in force it SHALL be rolled before each of the opponent's actions as a lasting `Stun` is: its chance × (1 − the opponent's status resistance rate). A `Stun` in a level without conditions SHALL have `openingRounds`: loading SHALL refuse one without it.

#### Scenario: A change on the opponent ends after the opening rounds

- **GIVEN** a caster with an always-on `StatChange` on the opponent's `HitRating` of −15 percent with `openingRounds` 3, and an opponent with hit rating 1000
- **WHEN** a battle of 4 rounds is fought
- **THEN** the opponent's hit rating is 850 in rounds 1, 2 and 3 and 1000 in round 4

#### Scenario: A change on the caster ends after the opening rounds

- **GIVEN** a caster with physical damage 100 to 100 and an always-on `StatChange` on its own `PhysicalDamage` of +20 percent with `openingRounds` 2
- **WHEN** the caster's normal attack lands in rounds 1, 2 and 3 without a critical
- **THEN** the damage before armor is 120 in rounds 1 and 2 and 100 in round 3

#### Scenario: An opening stun is rolled against the resistance

- **GIVEN** a caster with an always-on `Stun` of chance 100 with `openingRounds` 1

##### Example: the opponent's status resistance rate

| Resistance rate | Round 1 | Round 2 |
| --- | --- | --- |
| 0% | the opponent cannot act | no roll, the opponent acts |
| 40% | rolled at 60 percent before the opponent's action | no roll, the opponent acts |

- **WHEN** the battle is fought against the opponent of a row
- **THEN** the stun is rolled as the row says

## REMOVED Requirements

### Requirement: Original skills are imported as combinations

**Reason**: One-time history of how the released content was converted or imported; it states what the content held at that time, not a rule of the game. The archived change keeps the record.

**Migration**: None. No behaviour, content file or test changes.
