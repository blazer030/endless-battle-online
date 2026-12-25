## MODIFIED Requirements

### Requirement: Existing skills carry a provisional role and cooldown

The released skills content SHALL give every skill other than `skill-601` to `skill-607`, `skill-701` to `skill-708`, `skill-711` to `skill-713`, `skill-721` to `skill-723`, `skill-731` to `skill-733`, `skill-741` to `skill-743`, `skill-751` to `skill-753`, `skill-761` to `skill-763`, `skill-771` to `skill-773`, `skill-781` to `skill-783`, `skill-791` to `skill-793`, `skill-801` to `skill-803` and `skill-1001` to `skill-1087` a role and cooldown by these rules; those skills SHALL carry the roles and cooldowns of the capabilities that define them (`tier-one-job-skills`, `tier-two-swordsman-skills`, `tier-two-knight-skills`, `tier-two-assassin-skills`, `tier-two-mage-skills`, `tier-two-bard-skills`, `tier-two-priest-skills`, `tier-two-fighter-skills`, `tier-two-elemental-swordsman`, `tier-two-hexer-skills`, `tier-two-tamer-skills`, `central-continent-monsters`, `magic-kingdom-monsters`, `wild-frontier-monsters`, `doom-kingdom-monsters` and `restricted-zone-monsters`). A skill of the active slot type with timing `BeforeAttack`, with conditions, whose effects include `MultiHit`, `BonusDamage` or `PercentDamage` SHALL be `Attack`; every other skill SHALL be `Support`. Every level of a skill SHALL carry the same cooldown, taken from the table. Caster effects of an `Attack` skill that lasted more than 1 round SHALL last 1 round.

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
