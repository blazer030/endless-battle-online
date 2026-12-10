## Purpose

Reward bonuses raise what a character earns from the adventure fights it wins: experience, money and the chance of each drop. This capability covers where the bonuses come from, how they add up and how they change each fight's rewards.

## ADDED Requirements

### Requirement: Reward bonus kinds and sources

There SHALL be three reward bonus kinds: `Experience`, `Money` and `DropRate`, each a whole number of percent. A character's bonus of one kind SHALL be the sum of: the `Percent` value of the current job's bonus whose target is that kind, if the job has one; and the `percent` of every `RewardBonus` effect of that kind on the skills equipped in the character's passive slots, at the level each skill is equipped at. A skill that is learned but not equipped SHALL NOT count. Bonuses of a job the character is not currently in SHALL NOT count. A total below −100 SHALL be treated as −100. The total SHALL have no upper limit. One settlement request SHALL use one total for all the fights it settles, taken from the job and the equipped skills at the time of the request.

#### Scenario: Job and skill add up

- **WHEN** a 術士 whose job gives Experience 5 has 博學 at level 3 (Experience 12) equipped in a passive slot
- **THEN** its Experience bonus is 17

#### Scenario: An unequipped skill gives nothing

- **WHEN** a 盜賊 has learned 尋寶 but has not equipped it
- **THEN** its DropRate bonus is only the job's 5

#### Scenario: Another job's bonus does not follow

- **WHEN** a character that was a 術士 is now a 戰士
- **THEN** its Experience bonus from job bonuses is 0

##### Example: totals

| Current job bonus | Equipped passive skills | Kind | Total |
| --- | --- | --- | --- |
| none | none | Experience | 0 |
| Experience 5 | none | Experience | 5 |
| Experience 8 | 博學 level 5 (20) | Experience | 28 |
| Experience 8 | 博學 level 5 (20) | Money | 0 |
| Money 5 | 招財 level 1 (4) | Money | 9 |
| DropRate 5 | 尋寶 level 5 (20) and another skill with DropRate 10 | DropRate | 35 |

### Requirement: Experience of a won fight adds every experience source

The experience of a won adventure fight SHALL be the monster's fixed experience multiplied by the experience multiplier and rounded half away from zero. The experience multiplier SHALL be 1 + (the Experience elixir multiplier active at the fight's start − 1, or 0 without one) + (the Experience lodging multiplier in effect at the fight's start − 1, or 0 without one) + the character's Experience bonus ÷ 100. A character with no source SHALL receive exactly the fixed experience.

#### Scenario: Lodging, job and skill

- **WHEN** a character with an Experience lodging ×1.10, a job bonus of Experience 5 and an equipped skill of Experience 10 defeats a monster with `experience` 1000
- **THEN** the fight gives 1250 experience

##### Example: experience of a won fight

| Monster experience | Elixir | Lodging | Experience bonus | Multiplier | Experience |
| --- | --- | --- | --- | --- | --- |
| 1000 | none | none | 0 | 1.00 | 1000 |
| 1000 | none | none | 5 | 1.05 | 1050 |
| 1000 | none | none | 25 | 1.25 | 1250 |
| 1000 | none | ×1.10 | 15 | 1.25 | 1250 |
| 1000 | ×1.05 | ×1.10 | 0 | 1.15 | 1150 |
| 1000 | ×1.5 | ×1.10 | 28 | 1.88 | 1880 |
| 13 | none | none | 4 | 1.04 | 14 |
| 10 | none | none | 5 | 1.05 | 11 |

### Requirement: Money of a won fight is scaled after the roll

The money of a won adventure fight SHALL be the rolled money × (100 + the character's Money bonus) ÷ 100, rounded half away from zero. The bonus SHALL NOT change how the money is rolled or how many random numbers are drawn. A Money bonus of 0 SHALL leave the rolled money unchanged.

##### Example: money

| Rolled money | Money bonus | Money |
| --- | --- | --- |
| 100 | 0 | 100 |
| 100 | 8 | 108 |
| 13 | 4 | 14 |
| 10 | 5 | 11 |
| 0 | 25 | 0 |

#### Scenario: Money bonus on a win

- **WHEN** a character with a Money bonus of 25 wins a fight whose money roll is 200
- **THEN** the fight gives 250 money

### Requirement: Drop rate bonus shrinks each drop's denominator

For a won adventure fight, each entry of the monster's drop list SHALL be rolled on its own as before, with the denominator ⌊`dropRarity` × 90 ÷ (100 + the character's DropRate bonus)⌋ computed in whole numbers. An entry whose denominator is below 1 SHALL always drop without drawing a random number. With a DropRate bonus of 0 the denominators, the random numbers drawn and the results SHALL be the same as without this capability.

##### Example: denominators

| dropRarity | DropRate bonus | Denominator | Result |
| --- | --- | --- | --- |
| 420 | 0 | 378 | 1 in 378 |
| 420 | 8 | 350 | 1 in 350 |
| 420 | 20 | 315 | 1 in 315 |
| 420 | 28 | 295 | 1 in 295 |
| 100 | 20 | 75 | 1 in 75 |
| 3 | 0 | 2 | 1 in 2 |
| 3 | 20 | 2 | 1 in 2 |
| 3 | 50 | 1 | 1 in 1 |
| 2 | 100 | 0 | always, no roll |
| 1 | 0 | 0 | always, no roll |

#### Scenario: No bonus keeps the old rolls

- **WHEN** the same fights are settled with the same random seed, once before this capability and once with a DropRate bonus of 0
- **THEN** the same items drop in the same fights

### Requirement: Rewards outside won adventure fights are not changed

Reward bonuses SHALL NOT apply to a mercenary's fights, to the partial experience of a fight that reached the round limit, to mission rewards or to experience given by items. A lost or escaped fight SHALL still give nothing.

#### Scenario: Mercenary fights ignore the player's bonuses

- **WHEN** a character with Experience 28, Money 25 and DropRate 25 has a deployed mercenary that wins a fight
- **THEN** that fight's experience, money and drops are computed as without reward bonuses

#### Scenario: Partial experience is not raised

- **WHEN** a character with an Experience bonus of 28 reaches the round limit against a monster
- **THEN** the partial experience is the same as with a bonus of 0

### Requirement: Official content gives each job line its reward

In the official content the jobs 術士, 魔導師 and 風水師 SHALL have a job bonus on `Experience`, the jobs 盜賊, 刺客 and 武術家 on `DropRate`, and the jobs 樂手, 舞者 and 獸師 on `Money`; 戰士, 狂戰士 and 騎士 SHALL have none. The content SHALL define three always-on passive skills of five levels, each with one `RewardBonus` effect: 博學 (`Experience`), 尋寶 (`DropRate`) and 招財 (`Money`), learnable by the three jobs of the matching line. In the skill content each of them SHALL come after the other passive skills its jobs can learn.

#### Scenario: A 術士 can learn 博學

- **WHEN** the skills a 術士 can learn are listed
- **THEN** 博學 is among them and 尋寶 and 招財 are not

#### Scenario: Warriors have no reward bonus

- **WHEN** a 騎士 with no reward skill equipped wins a fight
- **THEN** its experience, money and drops are the same as without this capability
