## MODIFIED Requirements

### Requirement: Missions, monsters and recipes use the extended rules

The official content SHALL hold none of the original missions, regular or daily, none of the original monsters that belong to a mission, none of the original NPCs and none of `recipe-174` to `recipe-196`, the 23 recipes with a mission prerequisite (capability `magic-kingdom-monsters`, 「The official content has no mission」). What the import wrote for those records from the original data (several kill targets, pet objectives, skill conditions, NPCs with a cleaned message, mission monsters that are not a kill target, recipe prerequisites, pet rewards) is therefore not in the official content; the rules for such records stay with the `missions`, `mission-objectives`, `monster-encounters` and `recipe-prerequisites` capabilities, and `gaps.md` SHALL keep what it lists about the original missions, monsters and recipes. The official content SHALL have no mission with `requiredSkill`, no mission with a pet reward and no recipe with `requiredMissionId`.

No other original monster SHALL be in the official content either: the monsters of every place are the redesigned monsters of the `central-continent-monsters`, `magic-kingdom-monsters`, `wild-frontier-monsters`, `doom-kingdom-monsters` and `restricted-zone-monsters` capabilities. Every other original recipe SHALL be imported, apart from the depot cabinet recipes `recipe-168` to `recipe-170`, which left the content with the depot, and `recipe-163`, `recipe-171` and `recipe-173`, whose results the `unused-materials` capability removed. The original values of content already imported SHALL NOT change, apart from the equipment drops that the `equipment-drops` capability removes. A pet reward's `level` SHALL be a pet level from 1 to 200 rather than the original ability multiplier, and `gaps.md` SHALL list the original multipliers as not imported.

#### Scenario: No original monster is in the official content

- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** the content has no monster whose id number is below 1001, and the rows of place 20, the place without sub-places, name only `monster-1204` to `monster-1211`

#### Scenario: The records of the original missions are not in the official content

- **GIVEN** the original mission 202 with two kill targets, the original mission 85 asking for the pet 206, the original NPC 268 瑪琳 of mission 135, the original monster 434 of mission 267 and the original recipe 174 requiring mission 317
- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** loading succeeds, the content has no `mission-202`, `mission-85`, `mission-135`, `mission-267` or `mission-317`, no `monster-268` or `monster-434`, and none of `recipe-174` to `recipe-196`

#### Scenario: No official mission has a skill condition, a pet reward or a locked recipe

- **WHEN** `JsonGameContent.Load` reads `backend/content`
- **THEN** no mission has `requiredSkill`, no mission has `rewards.pet`, and no recipe has `requiredMissionId`

#### Scenario: gaps.md keeps its notes on the original missions

- **WHEN** `docs/research/wog45/gaps.md` is read
- **THEN** it still lists the skill condition under mission 325 and the multiplier 530 under mission 312, as before the missions left the content

#### Scenario: A pet reward level above 200 is refused

- **WHEN** content is loaded with a mission whose `rewards.pet.level` is 530
- **THEN** loading fails with a `GameContentException` naming that mission
