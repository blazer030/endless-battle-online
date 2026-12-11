## MODIFIED Requirements

### Requirement: A round runs in a fixed order

Each round of a battle SHALL run these steps in order, and the battle SHALL end at the first step that brings a side to 0 HP:

1. The round event.
2. Damage over time: first the damage the player's effects deal to the monster, then the damage the monster's effects deal to the player. Then restores over rounds (`RestoreOverTime`, capability `skill-effects`): the player's before the monster's.
3. Lasting effects, silence and cooldowns count down by one round; effects that run out stop.
4. The player drinks a supply potion when the supply rule says so.
5. From round 2 on, the escape check.
6. The support phase.
7. The first attacker is decided — a side that alone has `ActsFirst` in force (capability `skill-effects`) is the first attacker without a roll — then the first attacker acts, then the other side acts if it is still standing.
8. The pet's strike.
9. Skills whose timing is `RoundEnd`, the player's before the monster's.

In round 1 there is no damage over time and no restore over rounds, so steps 2 and 3 change nothing.

#### Scenario: Damage over time is settled when the next round begins

- **GIVEN** a player's `DamageOverTime` effect that lasts 3 rounds, cast in round 1
- **WHEN** the battle runs through round 4
- **THEN** the damage-over-time skill events are recorded right after the round events of rounds 2, 3 and 4, before any potion, and nowhere else

#### Scenario: The monster's poison falls first

- **GIVEN** the player and the monster both under damage over time that would bring each of them to 0 HP
- **WHEN** the next round begins
- **THEN** the monster's defeat is recorded, the player takes no damage that round, and the player wins

#### Scenario: A battle without skills is unchanged

- **GIVEN** a scripted random source and both sides without skills
- **WHEN** the battle runs
- **THEN** its events and the random numbers it consumes are the same as before this change

#### Scenario: A restore over rounds comes after the damage over time

- **GIVEN** a player under a monster's damage over time of 25 with a restore over rounds of 30 in force, at 500 of 1000 HP
- **WHEN** the next round begins
- **THEN** the damage-over-time skill event is recorded first and the restore's skill event second, both before any potion, and the player is at 505 HP

### Requirement: Existing skills carry a provisional role and cooldown

The released skills content SHALL give every skill other than `skill-601` to `skill-604` and `skill-701` to `skill-708` a role and cooldown by these rules; those twelve skills SHALL carry the roles and cooldowns of the `tier-one-job-skills` capability. A skill of the active slot type with timing `BeforeAttack`, with conditions, whose effects include `MultiHit`, `BonusDamage` or `PercentDamage` SHALL be `Attack`; every other skill SHALL be `Support`. Every level of a skill SHALL carry the same cooldown, taken from the table. Caster effects of an `Attack` skill that lasted more than 1 round SHALL last 1 round.

| Skill | Cooldown |
| --- | --- |
| `Attack` | 4 |
| `Attack` with a `Stun` or `PercentDamage` effect | 6 |
| `Support` with conditions, longest effect 1 round or less | 3 |
| `Support` with conditions, longest effect N rounds, N at least 2 | N + 3 |
| timing `AfterHit` | unchanged |
| no conditions | 0 |

#### Scenario: Released skills

- **WHEN** the released content is loaded
- **THEN** it loads without error and the skills below carry the listed values

##### Example: converted skills

| Skill | Effects | Role | Cooldown |
| --- | --- | --- | --- |
| 爆氣 (`skill-1`) | `StatChange` on the caster, 3 rounds | `Support` | 6 |
| 連擊 (`skill-21`) | `MultiHit`, `StatChange` | `Attack` | 4 |
| 瘟疫的微笑 | `BonusDamage`, `Stun` | `Attack` | 6 |
| 華爾滋 (`skill-492`) | always on | `Support` | 0 |
