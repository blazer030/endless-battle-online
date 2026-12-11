## ADDED Requirements

### Requirement: Skill records carry the tier-one parts

A skill record of the admin API SHALL carry, with the same names and values as the content file: the timings `AfterMagicHit` and `AfterNormalAttackHit`; on an effect, `whileHitPointsBelow`, `trigger`, `uses`, `criticalMultiplier` and the `when` value `AnyStrikeCritical`; the effect kinds `RestoreOverTime`, `Endure`, `FreeSkillPoints`, `ActsFirst`, `BuffAmplify` and `ResetCooldown`; on a cost, `percentOfCurrent` and `maximum`; the adjustment kind `DamagePerSkillPointSpent`; and the strike source `NormalAttack`. Reading a skill and writing it back unchanged SHALL leave the content file byte-for-byte the same. A draft write SHALL be rejected by the checks that content loading applies to these parts.

#### Scenario: The new skills round-trip

- **WHEN** each of `skill-701` to `skill-708` and `skill-601` to `skill-604` is read through the admin API and written back unchanged, and the draft is published
- **THEN** `skills.json` is byte-for-byte the same as before

#### Scenario: A wrong part is rejected on write

- **WHEN** a skill is written to the draft with a `DamageReduction` effect whose `whileHitPointsBelow` is 100
- **THEN** the write is rejected as other invalid skill content is and the draft is unchanged
