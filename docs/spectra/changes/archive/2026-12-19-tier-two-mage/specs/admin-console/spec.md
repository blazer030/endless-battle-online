## ADDED Requirements

### Requirement: The skill form edits the mage parts

The skill form SHALL let the developer set or clear `strikeDelayRounds` on a level that has strikes, choose the `when` value `AllPreviousStrikesCritical` for a strike entry after the first, and choose the effect kinds `ArmorSubstitution`, `DamageToSkillPoints` and `ShortenCooldown` with their fields. The effect preview of the form SHALL show the generated text of these parts, and for a level that breaks a load rule of these parts it SHALL show the problem that saving would be refused with instead of a text. `strikeDelayRounds`, the `percent` of a `ShortenCooldown` and every `rounds` SHALL be whole-number inputs; the `percent` of a `DamageToSkillPoints` SHALL accept decimals. A skill opened in the form and saved without a change SHALL be sent as it was read, the new fields included, and changing an effect's kind SHALL NOT carry the fields of the old kind along.

#### Scenario: Lengthen the delay of 隕星

- **WHEN** the developer opens `skill-607` at level 1, changes `strikeDelayRounds` from 2 to 3 and saves
- **THEN** the saved level has `"strikeDelayRounds": 3` and the preview shows `3 回合後造成 400% 魔法傷害、任一下暴擊後 冷卻縮短 50%`

#### Scenario: Change the SP share of 魔力盾

- **WHEN** the developer opens `skill-742` at level 10, sets the `percent` of the `DamageToSkillPoints` effect to 40 and saves
- **THEN** the saved effect is `{ "kind": "DamageToSkillPoints", "percent": 40, "rounds": 4 }` and the preview shows `受到的傷害 40% 改扣 SP，4 回合`

#### Scenario: Add an armor substitution

- **WHEN** the developer adds an `ArmorSubstitution` effect with `damageType` `Magic`, `armor` `PhysicalArmor` and `rounds` 3 to a level of a support skill
- **THEN** the saved effect is `{ "kind": "ArmorSubstitution", "damageType": "Magic", "armor": "PhysicalArmor", "rounds": 3 }` and the preview shows `受到的魔法傷害改用物理護甲計算，3 回合`

#### Scenario: Make an entry wait for critical hits

- **WHEN** the developer opens `skill-741` at level 10 and looks at the second strike entry
- **THEN** its `when` shows `AllPreviousStrikesCritical`, and the preview shows `造成 4 次 75% 魔法傷害，全部暴擊後再造成 75% 魔法傷害、自己魔法暴擊 +25%，1 回合`

#### Scenario: Shorten a cooldown

- **WHEN** the developer adds a `ShortenCooldown` effect with `percent` 30 and `when` `AnyStrikeHit` to a level with strikes
- **THEN** the saved effect is `{ "kind": "ShortenCooldown", "percent": 30, "when": "AnyStrikeHit" }` and the preview shows `任一下命中後 冷卻縮短 30%`

#### Scenario: Open and save without a change

- **WHEN** the developer opens `skill-607` and then `skill-742` in the form and saves each without changing anything
- **THEN** each saved skill equals the one that was read: `strikeDelayRounds` 2 and the `ShortenCooldown` with `percent` 50 and `when` `AnyStrikeCritical` on `skill-607`, and the `ArmorSubstitution` and `DamageToSkillPoints` effects with all their fields on `skill-742` at level 10, and each preview shows the same text as before

#### Scenario: The preview names a broken part

##### Example: edits

| Edit | Preview | Save |
| --- | --- | --- |
| `skill-607`: `strikeDelayRounds` 11 | the problem of the level, no effect text | 400, draft unchanged |
| `skill-607`: cooldown 1 with `strikeDelayRounds` 2 | the problem of the level, no effect text | 400, draft unchanged |
| `skill-742` level 10: the `percent` of `DamageToSkillPoints` 100 | the problem of the level, no effect text | 400, draft unchanged |
| `skill-742` level 1: `armor` of the `ArmorSubstitution` `PhysicalArmor` | the problem of the level, no effect text | 400, draft unchanged |
| `skill-607`: the `when` of the `ShortenCooldown` cleared | the problem of the level, no effect text | 400, draft unchanged |

- **WHEN** the developer makes the edit of a row
- **THEN** the preview and the save are as in the row

#### Scenario: Changing the kind drops the old fields

- **WHEN** the developer changes the kind of the `ArmorSubstitution` effect of `skill-742` at level 1 to `DamageToSkillPoints`, sets its `percent` to 40 and saves
- **THEN** the saved effect is `{ "kind": "DamageToSkillPoints", "percent": 40, "rounds": 4 }`, with no `damageType` and no `armor`
