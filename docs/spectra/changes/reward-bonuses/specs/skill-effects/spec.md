## ADDED Requirements

### Requirement: Reward bonus effect

The effect kinds SHALL include `RewardBonus` with a `reward` (`Experience`, `Money` or `DropRate`) and a `percent` that is a whole number of at least 1; its `rounds` SHALL be 0. A `RewardBonus` effect SHALL only be accepted on a Passive skill and only on a level without conditions (always on). The effect SHALL take no part in a battle: it SHALL NOT change any value of either side, SHALL NOT produce a battle event, and silence SHALL NOT affect it. What it does to rewards is defined by the `reward-bonuses` capability. Content loading SHALL fail, naming the skill and level, when a `RewardBonus` effect is on an Active skill, on a level with conditions, has an unknown `reward`, or has a `percent` below 1 or not a whole number. The generated effect text SHALL be `經驗 +N%`, `金錢 +N%` or `掉落率 +N%`.

#### Scenario: Effect text of a reward skill

- **WHEN** the summary of an always-on passive level with `{ "kind": "RewardBonus", "reward": "Experience", "percent": 12, "rounds": 0 }` is generated
- **THEN** the trigger row is 常駐 and the effect row is 經驗 +12%

#### Scenario: A battle ignores the effect

- **WHEN** the same battle is resolved with the same random seed, with and without a `RewardBonus` skill equipped
- **THEN** the battle events are the same

##### Example: accepted and rejected

| Skill and level | Result |
| --- | --- |
| Passive, no conditions, `reward` `Money`, `percent` 4 | loads |
| Passive, no conditions, `reward` `DropRate`, `percent` 0 | loading fails |
| Passive, condition `Chance` 50, `reward` `Money`, `percent` 4 | loading fails |
| Active, `reward` `Experience`, `percent` 4 | loading fails |
| Passive, no conditions, `reward` `Luck`, `percent` 4 | loading fails |
