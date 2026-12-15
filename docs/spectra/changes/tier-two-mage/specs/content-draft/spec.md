## ADDED Requirements

### Requirement: Skill records carry the mage parts

A skill record of the admin SHALL carry, with the same names as the content file, the level field `strikeDelayRounds`, the `when` value `AllPreviousStrikesCritical` of a strike entry, and the effect kinds `ArmorSubstitution` (`damageType`, `armor`, `rounds`), `DamageToSkillPoints` (`percent`, `rounds`) and `ShortenCooldown` (`percent`, `when`). Reading a skill and writing it back unchanged SHALL leave its content the same. A write that breaks a load rule of these parts SHALL be rejected with status 400 and the loader's message, and SHALL leave the draft unchanged.

#### Scenario: Round trip

- **WHEN** the admin reads `skill-741`, `skill-742`, `skill-743` and `skill-607` of the released content and writes each back unchanged
- **THEN** the draft's records of the four skills equal the released ones

#### Scenario: A broken part is rejected

##### Example: writes

| Written skill | Response |
| --- | --- |
| a support level with `DamageToSkillPoints` of `percent` 0 | 400 |
| a level with strikes, cooldown 1 and `strikeDelayRounds` 2 | 400 |
| a support level with `ArmorSubstitution` `Physical` and `armor` `PhysicalArmor` | 400 |

- **WHEN** the admin writes the skill of a row
- **THEN** the response is 400 with a message naming the skill and the level, and the draft is unchanged
