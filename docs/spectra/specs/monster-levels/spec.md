# monster-levels Specification

## Purpose

Monsters are defined once at level 1; where they are met and at which levels is listed separately, and their strength, experience and money grow with the level they are met at.

## Requirements

### Requirement: A monster is defined at level 1 and scaled by its level

A monster record in the content SHALL describe the monster at level 1 and SHALL NOT have `level`, `placeId` or `subPlaces`; loading SHALL fail, naming the monster and the field, when one of them is present. A monster met at level L SHALL have every one of the following multiplied by 1.05 raised to the power (L − 1) and rounded half away from zero, each on its own: maximum HP, maximum SP, physical damage, magic damage, physical armor, magic armor, strength, intelligence, agility, spirit, every battle rating the content gives directly, `experience` and `money`. Element, encounter rate, stability, armor penetration and critical damage SHALL NOT be multiplied. At level 1 every value SHALL equal the content's. The rule SHALL live in the Domain layer and be the only place that scales a monster.

#### Scenario: Values by level

##### Example: a monster with HP 100, physical damage 20, agility 7 and experience 13

| Level | Multiplier | HP | Physical damage | Agility | Experience |
| --- | --- | --- | --- | --- | --- |
| 1 | 1 | 100 | 20 | 7 | 13 |
| 2 | 1.05 | 105 | 21 | 7 | 14 |
| 10 | 1.5513 | 155 | 31 | 11 | 20 |
| 20 | 2.5270 | 253 | 51 | 18 | 33 |
| 100 | 125.2393 | 12524 | 2505 | 877 | 1628 |

- **WHEN** the monster is met at the level of a row
- **THEN** its values are as in the row

#### Scenario: Ratios are not scaled

- **WHEN** a monster with element 3, stability 70 and physical critical damage 150 is met at level 50
- **THEN** its element is 3, its stability 70 and its physical critical damage 150

#### Scenario: Old placement fields are rejected

- **WHEN** the content has a monster with a `level`, `placeId` or `subPlaces` field
- **THEN** loading throws a `GameContentException` that names the monster and the field


<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: Encounters are listed in their own content file

`backend/content/encounters.json` SHALL list where each monster is met: every row SHALL have `placeId`, `monsterId`, `minimumLevel` and `maximumLevel`, and `subPlace` (the 1-based index of a sub-place) when the place has sub-places. A row with `placeId` 0 SHALL be global: it SHALL count as a row of every place and every sub-place. A monster MAY have rows in several places, each with its own levels. Loading SHALL fail with a `GameContentException` naming the row's place, sub-place and monster when the place does not exist, when `subPlace` is missing or out of range in a place with sub-places, when `subPlace` is present in a place without sub-places or in a global row, when the monster does not exist, when the levels do not satisfy 1 ≤ `minimumLevel` ≤ `maximumLevel` ≤ 200, when two rows have the same place, sub-place and monster, or when any value of the monster scaled by level exceeds 2147483647 at `maximumLevel`: HP, SP, physical and magic damage, physical and magic armor, the four stats, the combat values the content gives directly, experience and money, with experience counted both without and with the area's multiplier (for a global row, the largest multiplier of any area); the error SHALL also name the value.

#### Scenario: One monster in two places

- **GIVEN** rows `{ "placeId": 1, "subPlace": 1, "monsterId": "monster-1", "minimumLevel": 1, "maximumLevel": 3 }` and `{ "placeId": 5, "subPlace": 2, "monsterId": "monster-1", "minimumLevel": 30, "maximumLevel": 34 }`
- **WHEN** the content is loaded
- **THEN** `monster-1` can be met in sub-place 1 of place 1 at levels 1 to 3 and in sub-place 2 of place 5 at levels 30 to 34

#### Scenario: Broken rows are rejected

##### Example: rejected rows

| Row | Why |
| --- | --- |
| `placeId` 99 that no place has | the place does not exist |
| place 1 has four sub-places, no `subPlace` | `subPlace` is missing |
| place 1 has four sub-places, `subPlace` 5 | `subPlace` is out of range |
| `placeId` 0 with `subPlace` 1 | a global row has a sub-place |
| `monsterId` `monster-9999` that no monster has | the monster does not exist |
| `minimumLevel` 0 | below 1 |
| `minimumLevel` 5, `maximumLevel` 4 | minimum above maximum |
| `maximumLevel` 201 | above 200 |
| the same place, sub-place and monster as another row | duplicate |
| a monster with `money` 200000 and `maximumLevel` 200 | money above 2147483647 at level 200 |

- **WHEN** the content has the row of a line of the table
- **THEN** loading throws a `GameContentException` that names the row's place, sub-place and monster


<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: An encounter picks a monster and then its level

The monsters a character can meet SHALL be decided by the encounter rows instead of fields on the monster: for a character in a sub-place, the rows of that sub-place plus the global rows; for a character with no sub-place, the rows of every sub-place of the place plus the global rows; for a mercenary, the rows of every sub-place of the place without the global rows, because mercenaries SHALL NOT meet monsters of global rows. For a character with no sub-place and for a mercenary alike, a monster with several rows SHALL count once with a level range from the lowest `minimumLevel` to the highest `maximumLevel` of its rows. The encounter-rate roll, the eligibility of mission monsters, the fallback to the whole place when no monster qualifies, and the even pick among candidates SHALL stay as they were. After the monster is picked, its level SHALL be an integer drawn evenly from its level range; when the minimum equals the maximum no random number SHALL be drawn. The monster of the fight SHALL be the picked monster scaled to that level.

#### Scenario: The level is drawn from the row's range

- **GIVEN** sub-place 1 of place 1 has one row, monster A at levels 3 to 5
- **WHEN** a character in that sub-place meets a monster 300 times
- **THEN** every monster met is A at level 3, 4 or 5, and each of the three levels occurs

#### Scenario: A fixed level draws nothing

- **GIVEN** every row has `minimumLevel` equal to `maximumLevel`
- **WHEN** a monster is picked
- **THEN** the pick consumes the same random numbers as it did before this capability existed

#### Scenario: A character with no sub-place merges the rows of a monster

- **GIVEN** place 1 has monster A in sub-place 1 at levels 1 to 2 and in sub-place 3 at levels 4 to 6, and monster B in sub-place 2 at level 3
- **WHEN** a mercenary fights in place 1
- **THEN** the candidates are A once, with levels 1 to 6, and B at level 3

#### Scenario: A global row is met everywhere

- **GIVEN** a row with `placeId` 0 for monster G at level 1
- **WHEN** a character stands in any sub-place of any place
- **THEN** G is among the monsters the character can meet
- **AND** a mercenary fighting in any place does not meet G


<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: Money is the monster's base money times its level multiplier

Every monster in the content SHALL have `money`, a non-negative integer; loading SHALL fail, naming the monster and the field, when it is missing or negative. Winning a fight SHALL give the monster's `money` scaled to the level it was met at, with no random roll; the formula that rolled money from the monster's level, damage and HP SHALL no longer be used. A mercenary's money percentage SHALL apply to this amount as before.

#### Scenario: Money by level

##### Example: a monster with `money` 40

| Level | Money |
| --- | --- |
| 1 | 40 |
| 10 | 62 |
| 20 | 101 |

- **WHEN** a character defeats the monster at the level of a row
- **THEN** the reward event has the `money` of the row, the same in every fight

#### Scenario: A monster without money is rejected

- **WHEN** the content has a monster with no `money` field
- **THEN** loading throws a `GameContentException` that names the monster and `money`


<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: An area multiplies the experience of its places

An area in `world.json` MAY have `experienceMultiplier`, a number greater than 0 and at most 100 that defaults to 1; loading SHALL fail naming the area when it is out of that range. The base experience of a fight SHALL be the monster's `experience` × its level multiplier × the multiplier of the area of the place where the fight happens, rounded half away from zero once.

#### Scenario: A stronger area gives more

- **GIVEN** a monster with `experience` 100 met at level 1 in a place whose area has `experienceMultiplier` 1.5
- **WHEN** the character defeats it with no other multiplier active
- **THEN** the reward event has `experience` 150

#### Scenario: Level and area multiply together

- **GIVEN** a monster with `experience` 13 met at level 10 in a place whose area has `experienceMultiplier` 1.5
- **WHEN** the character defeats it with no other multiplier active
- **THEN** the reward event has `experience` 30 (13 × 1.5513 × 1.5 = 30.25)


<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: A place has its own drops

A place in `world.json` MAY have `drops`, a list with the same fields and the same checks as a monster's `drops`, empty when absent. After a won fight the monster's own drops SHALL be rolled first and the drops of the place where the fight happened second, each entry on its own with the same rule and the same mercenary factor as monster drops; the results SHALL be one list in that order. An NPC encounter SHALL roll neither.

#### Scenario: Both tables drop

- **GIVEN** a monster whose only drop always drops item A, in a place whose only drop always drops item B
- **WHEN** a character defeats the monster
- **THEN** the reward event's drops are A then B

#### Scenario: A monster without drops still gives the place's

- **GIVEN** a monster with no drops in a place whose only drop always drops item B
- **WHEN** a character defeats the monster
- **THEN** the reward event's drops are B

#### Scenario: A place drop naming a missing item is rejected

- **WHEN** a place's `drops` names an item that does not exist
- **THEN** loading throws a `GameContentException` that names the place


<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: Monster skill levels rise with the monster's level

The level at which a monster uses a skill SHALL be the `level` of its row in `monster-skills.json` plus (monster level − 1) ÷ 10 rounded down, and SHALL NOT exceed the number of levels the skill has.

#### Scenario: Skill level by monster level

##### Example: a row with `level` 2 for a skill that has 5 levels

| Monster level | Skill level used |
| --- | --- |
| 1 | 2 |
| 10 | 2 |
| 11 | 3 |
| 25 | 4 |
| 60 | 5 |

- **WHEN** the monster is met at the level of a row and casts the skill
- **THEN** the skill event carries the skill level of the row


<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: The balance report fights monsters at the middle of their range

For each place the balance report SHALL fight every monster its reference character can meet there — the character stands in the place's first sub-place, or in no sub-place when the place has none — scaled to the level (minimum + maximum) ÷ 2 rounded down of that monster's level range merged over all of its rows in the place.

#### Scenario: Middle level

- **GIVEN** a place whose only monster has rows at levels 3 to 4 and 6 to 8
- **WHEN** the report is produced
- **THEN** that place's matchups fight the monster at level 5

#### Scenario: Global rows and other sub-places widen the range

- **GIVEN** a place with sub-places 1 and 2, and a monster with a global row at levels 1 to 2 and a row in sub-place 2 of that place at levels 5 to 9
- **WHEN** the report is produced with its reference character standing in sub-place 1
- **THEN** that place's matchups fight the monster at level 5, because the range is merged over the global row and every sub-place's rows, unlike an adventure, where a character in a sub-place only merges that sub-place's rows with the global rows


<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->

---
### Requirement: Existing content keeps its strength

The official content SHALL be converted so that every monster that could be met before can be met in the same places and sub-places at level 1 with the same HP, damage, armor, stats, experience and drops, and every monster that could not be met still cannot: one row with `minimumLevel` 1 and `maximumLevel` 1 for each of its sub-places, one row per sub-place of its place when it listed none, one global row when its place was 0, and no row when its place is not in `world.json`. Its `money` SHALL be the average of the removed formula for that monster at its level before the conversion: the midpoint of each of the two rolls (whose bounds the formula truncated toward zero to integers) multiplied together and by 0.4, rounded half away from zero, and 0 when the monster's damage and magic damage add up to 0.

#### Scenario: A converted monster

- **GIVEN** the monster 史萊姆 (`monster-1`) that was in sub-place 1 of place 1 before the conversion
- **WHEN** the official content is loaded
- **THEN** `encounters.json` has exactly one row for `monster-1`, in place 1, sub-place 1, levels 1 to 1, and the monster record has no `level`, `placeId` or `subPlaces`

#### Scenario: Money is the removed formula's average

- **WHEN** every monster's `money` is compared with the removed formula's average, worked out directly from the monster's level, HP, damage and magic damage before the conversion without sampling
- **THEN** every monster's `money` equals that average rounded half away from zero

#### Scenario: Fights are the same as before

- **WHEN** the same seeded adventures are run with the content before and after the conversion, with the random numbers the removed money formula drew taken out of the sequence
- **THEN** every fight has the same monster, outcome, rounds, experience and drops

<!-- @trace
source: monster-levels
updated: 2026-12-13
code:
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/shared/parse.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/encounterRepository.ts
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/game/world.ts
  - admin/src/content/world/PlaceListPage.tsx
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/world/testData.ts
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/resources.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - admin/src/content/world/WorldVo.ts
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/openapi/EndlessBattle.Api_admin.json
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/bagStats.test.ts
-->