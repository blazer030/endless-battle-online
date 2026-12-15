## ADDED Requirements

### Requirement: The skill form edits the mage parts

The skill form SHALL let the developer set or clear `strikeDelayRounds` on a level that has strikes, choose the `when` value `AllPreviousStrikesCritical` for a strike entry after the first, and choose the effect kinds `ArmorSubstitution`, `DamageToSkillPoints` and `ShortenCooldown` with their fields. The effect preview of the form SHALL show the generated text of these parts.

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
