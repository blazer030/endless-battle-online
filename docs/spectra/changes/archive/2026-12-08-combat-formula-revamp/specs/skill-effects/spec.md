## MODIFIED Requirements

### Requirement: Silence blocks the opponent during a battle

When a skill with a `Silence` effect activates in a battle, its chance SHALL be multiplied by (1 − the opponent's resistance, as defined by the combat formulas) and rolled after the other effect chances. On success, the opponent's skills SHALL NOT activate or roll for the effect's rounds, counting the current round, and for at least 1 round. Skills already active SHALL continue until they expire. Silence SHALL work for both the player and the monster.

#### Scenario: A player silences a monster

- **GIVEN** a player's skill with `Silence` chance 100 for 2 rounds, cast in round 1, and a monster skill at rate 100
- **WHEN** rounds 1 to 3 run
- **THEN** the monster casts no skill in rounds 1 and 2 and casts in round 3

#### Scenario: A monster silences a player

- **GIVEN** a monster skill with `Silence` chance 100 for 1 round at rate 100, cast in round 1, and a player's `RoundEnd` skill with `Chance` 100
- **WHEN** round 1 ends
- **THEN** the player's skill does not activate

#### Scenario: A failed silence roll does nothing

- **GIVEN** a skill with `Silence` chance 10 cast on an opponent whose spirit is 1 against the caster's 1000
- **WHEN** it activates and the silence roll is 11
- **THEN** the opponent's skills are not blocked

#### Scenario: Resistance lowers the silence chance

- **GIVEN** a skill with `Silence` chance 50 cast on an opponent whose spirit equals the caster's
- **WHEN** it activates
- **THEN** the silence succeeds with a 35% chance

### Requirement: Effect text is generated from the parts

The game API SHALL return, for each skill, an effect summary generated from the conditions, costs and effects of the current level and of the next level, together with the skill's description text. The description SHALL be flavour text only and SHALL NOT affect battle.

#### Scenario: Summary reflects the level's values

- **GIVEN** 爆氣 level 1 with condition `Chance` 40, cost `SkillPoints` 2 and effect `StatChange` caster attack +1% for 3 rounds
- **WHEN** the skill list is requested
- **THEN** the level 1 summary reads 機率 40%｜消耗 SP 2｜自己物理傷害 +1%，3 回合

## REMOVED Requirements

### Requirement: A stun chance can depend on comparing a stat

**Reason**: Status effects are resisted by spirit under the combat formulas; a per-skill stat comparison is no longer used. 假死 was the only skill that used it.

**Migration**: Remove `chanceByStat` from 假死 in `backend/content/skills.json`; its stun keeps its fixed chance and is reduced by the target's resistance. Content that still has `chanceByStat` is rejected at load.

#### Scenario: A stun effect with a stat adjustment is rejected

- **WHEN** a `Stun` effect has `chanceByStat`
- **THEN** loading throws a `GameContentException` that names the skill
