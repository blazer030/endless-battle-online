## ADDED Requirements

### Requirement: Skill and job forms edit reward bonuses

The skill form SHALL offer the effect kind `RewardBonus` (labelled 獎勵加成) with a reward choice of 經驗, 金錢 and 掉落率 and a whole-number percent field, and SHALL save it as `{ kind: "RewardBonus", reward, percent, rounds: 0 }`. The job form's job bonus list SHALL offer the targets 經驗, 金錢 and 掉落率 (`Experience`, `Money`, `DropRate`), for which the kind SHALL be fixed to percent; the level bonus list SHALL NOT offer them. Saving a draft that breaks the content rules for these values SHALL be refused with HTTP 400 like other content rule violations.

#### Scenario: Adding a reward effect to a passive skill

- **WHEN** an editor adds the effect 獎勵加成 with 金錢 and 4 to an always-on passive skill and saves
- **THEN** the draft holds `{ "kind": "RewardBonus", "reward": "Money", "percent": 4, "rounds": 0 }` for that level

#### Scenario: A reward target is always a percent

- **WHEN** an editor picks the target 掉落率 in the job bonus list
- **THEN** the kind is percent and cannot be changed to a fixed value

#### Scenario: A reward effect on an active skill is refused

- **WHEN** a skill record with slot type Active and a `RewardBonus` effect is saved
- **THEN** the response is HTTP 400
