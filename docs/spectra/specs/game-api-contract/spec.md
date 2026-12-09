# game-api-contract Specification

## Purpose

The game API contract defines how the game client and the API exchange player data: field names are complete words rather than abbreviations, stored content and player data keep their existing formats behind the server, and the client converts every response into its own value objects before screens or game logic use it. This keeps a change to the API's shape confined to the conversion layer on each side.

## Requirements

### Requirement: Complete field names in the game API

Responses and requests of every game endpoint under `/api/` SHALL use complete words for field names and enumeration values. The following names SHALL replace the abbreviated names, and the abbreviated names SHALL NOT appear in those responses:

| Abbreviated | Complete |
| --- | --- |
| `str` | `strength` |
| `smart` | `intelligence` |
| `agi` | `agility` |
| `at` | `physicalAttack` |
| `mat` | `magicAttack` |
| `df` | `physicalArmor` |
| `mdf` | `magicArmor` |
| `hp` | `healthPoints` |
| `hpMax` | `maxHealthPoints` |
| `sp` | `manaPoints` |
| `spMax` | `maxManaPoints` |
| `exp` | `experience` |
| `nextExp` | `nextLevelExperience` |
| `supplyHp` | `supplyHealthPoints` |
| `supplySp` | `supplyManaPoints` |
| `expPercent` | `experiencePercent` |

The same substitution SHALL apply where an abbreviation is part of a longer name (for example `playerHp` becomes `playerHealthPoints`, `potionHpPercent` becomes `potionHealthPointsPercent`, `spCost` becomes `manaPointsCost`). Level ranges SHALL use `minimum` and `maximum` instead of `min` and `max`. The stat that the content files call `spirit` SHALL be `spirit`, and no response SHALL contain `life`, `vitality`, `charisma` or `faith`. Buff kinds SHALL be `Experience`, `JobExperience`, `Attack`, `Magic`, `Defense` and `MagicDefense`; `Exp` and `JobExp` SHALL NOT appear. No response field SHALL be named `jobExp` or `jobExperience`: a reward event SHALL NOT carry job experience, a `levelUp` event SHALL carry `proficiency` (the proficiency points that level added to the current job after the limit), `jobName` (the current job's name), `proficiencyLevelBefore` and `proficiencyLevelAfter` (that job's proficiency level, 0 to 5, before and after that level) and `masterySkillName` (the name of that job's mastery skill when that level took the job from below proficiency level 5 to 5 and the job has one; otherwise null), all computed in the Domain, the advance summary SHALL carry `proficiency`, and each entry of the character's `proficiencies` SHALL carry `jobId` and `proficiency` only. Field names that denote a time (`atSeconds`, `at`, `endsAt`, `expiresAt`) are not abbreviations and SHALL stay as they are.

#### Scenario: Character stats use complete names

- **WHEN** a signed-in client requests `GET /api/characters/me`
- **THEN** the character object has `healthPoints`, `manaPoints`, `experience` and `nextLevelExperience`, its `baseMaxHealthPoints` and `baseMaxManaPoints` give the maximums without equipment, its `stats` object has `strength`, `intelligence`, `agility`, `spirit`, `physicalDamage`, `magicDamage`, `physicalArmor`, `magicArmor`, `hit`, `evasion`, `physicalCritical`, `magicCritical`, `physicalCriticalResistance`, `magicCriticalResistance`, `magicResistance`, `statusResistance`, `maxHealthPoints` and `maxManaPoints`, and none of the abbreviated names appear

##### Example: new character

- **GIVEN** a character created as 戰士 (`job-6`)
- **WHEN** the client requests `GET /api/characters/me`
- **THEN** `baseStats` is `{"strength":15,"intelligence":10,"agility":10,"spirit":10}`, `healthPoints` and `baseMaxHealthPoints` are 350, and `manaPoints` and `baseMaxManaPoints` are 60

#### Scenario: Level-up events use complete names

- **WHEN** a signed-in client advances an adventure in which the character gained a level
- **THEN** the `levelUp` event's `growth` object has `strength`, `intelligence`, `agility` and `spirit`, and the event has `maxHealthPointsGrowth`, `maxManaPointsGrowth`, `proficiency`, `jobName`, `proficiencyLevelBefore`, `proficiencyLevelAfter` and `masterySkillName`

#### Scenario: A level-up event that completes the job

- **GIVEN** a 戰士 whose proficiency is 49,800 (level 4, total 50,000) and whose mastery skill is 不屈
- **WHEN** an advance reports two `levelUp` events from one battle
- **THEN** the first has `proficiency` 200, `proficiencyLevelBefore` 4, `proficiencyLevelAfter` 5 and `masterySkillName` 不屈, and the second has `proficiency` 0, `proficiencyLevelBefore` 5, `proficiencyLevelAfter` 5 and `masterySkillName` null; both have `jobName` 戰士

#### Scenario: Battle events use complete names

- **WHEN** a signed-in client advances an adventure that produced at least one fight
- **THEN** each encounter event has `monsterHealthPoints`, `monsterMaxHealthPoints`, `playerHealthPoints`, `playerMaxHealthPoints`, `playerManaPoints` and `playerMaxManaPoints`, each reward event has `experience` and no `jobExperience`, and the summary has `experience` and `proficiency` and no `jobExperience`

#### Scenario: Item bonuses use complete names

- **WHEN** a signed-in client requests `GET /api/inventory` holding a weapon whose content bonus is 8 attack
- **THEN** that item's `bonus` object has `physicalAttack` 8 and has neither an `at` nor an `attack` field

#### Scenario: World level ranges use complete names

- **WHEN** a signed-in client requests `GET /api/world`
- **THEN** each place's `recommended` object has `minimum` and `maximum`

#### Scenario: Supply items use complete names

- **WHEN** a signed-in client requests `GET /api/inventory` holding a supply item that restores 50 health points and 25 mana points
- **THEN** that item has `supplyHealthPoints` 50 and `supplyManaPoints` 25, and has no `supplyHp` or `supplySp` field

#### Scenario: Mission rewards use complete names

- **WHEN** a signed-in client requests `GET /api/missions` and when it completes a mission
- **THEN** each mission's `rewards` object and the completion response have `experience` and no `exp` field

#### Scenario: Mercenary catalogue uses complete names

- **WHEN** a signed-in client requests `GET /api/mercenaries`
- **THEN** each catalogue entry has `experiencePercent` equal to the mercenary's experience share in `mercenaries.json`, and has no `expPercent` field

#### Scenario: Buff kinds use complete names

- **WHEN** a signed-in client requests `GET /api/inn`
- **THEN** the room that grants experience has `kind` `Experience` and the room that grants job experience has `kind` `JobExperience`

#### Scenario: Character proficiencies carry no skill points

- **WHEN** a signed-in client requests `GET /api/characters/me`
- **THEN** each entry of `proficiencies` has `jobId` and `proficiency` and no `skillPoints`


<!-- @trace
source: proficiency-from-level-ups
updated: 2026-12-09
code:
  - frontend/src/api/characterData.ts
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/bagText.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Progression/JobProficiency.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLearningTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Application/Characters/LevelUpProficiencyService.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpReportTests.cs
  - frontend/src/ui/feedback/LevelUpPopup.tsx
  - backend/EndlessBattle.Domain/Jobs/ProficiencyRules.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/Skills/SkillLearning.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/levelUpPopup.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Api/MercenaryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/ui/theme.css
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/LevelUpProficiencyServiceTests.cs
  - backend/db/ddl/V000000031__drop_job_skill_points.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs
  - frontend/src/assets/adventure/log-level-up.webp
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryJobProficiencyRepository.cs
  - frontend/src/api/missionData.ts
  - frontend/src/game/missions.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Application/Missions/MissionCompletion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobProficiencyRepositoryTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Infrastructure/Persistence/JobProficiencyRepository.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - frontend/src/game/proficiency.ts
  - frontend/src/ui/feedback/LevelUpPopup.css
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Jobs/ProficiencyStep.cs
  - frontend/src/game/battleLog.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterJobProficiency.cs
  - backend/EndlessBattle.Infrastructure/Content/RemovedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - README.md
  - backend/EndlessBattle.Tests/Api/CharacterResponseTests.cs
  - admin/src/content/items/itemLabels.ts
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/items/ItemVo.ts
tests:
  - frontend/src/game/levelUpPopup.test.ts
  - frontend/src/ui/feedback/LevelUpPopup.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
-->

---
### Requirement: Stat reason codes name the stat in full

A reason code that reports a stat below a requirement SHALL be `STAT_TOO_LOW:<stat>`, where `<stat>` is one of `strength`, `intelligence`, `agility` and `spirit`.

#### Scenario: Job change blocked by a stat

- **WHEN** a signed-in client posts `POST /api/jobs/change` for an advanced job that requires 50 strength while the character's base strength is 20
- **THEN** the API responds 400 and the `reasons` list contains `STAT_TOO_LOW:strength`

#### Scenario: Equipping blocked by a stat

- **WHEN** a signed-in client equips an item that requires more spirit than the character's base spirit
- **THEN** the API responds 400 and the `reasons` list contains `STAT_TOO_LOW:spirit`


<!-- @trace
source: stats-seven-to-four
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemVo.ts
  - backend/db/ddl/V000000030__drop_removed_character_stats_columns.sql
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/db/dml/V000000028__convert_characters_to_four_stats.sql
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - admin/src/content/jobs/JobVo.ts
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - admin/src/content/shared/stats.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/db/ddl/V000000029__drop_removed_character_stats.sql
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/game/bag.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Forge/StoneMergeTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/game/inventory.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/db/ddl/V000000027__character_stats_to_four.sql
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - admin/src/report/ReportPage.tsx
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/HotelTests.cs
  - backend/content/skills.json
  - frontend/src/game/honour.ts
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/api/characterData.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Api/ErrorCodeFormatTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/items/testData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - frontend/src/game/stats.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/errorText.ts
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/jobBook.ts
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecords.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/publicData.test.ts
  - admin/src/report/compare.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/stats.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/errorText.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/honour.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
-->

---
### Requirement: Stored formats stay readable

Renaming fields SHALL NOT change the format of stored data beyond what the `character-stats` capability defines. Content files under `backend/content/` SHALL keep their abbreviated keys for attack, magic attack, defense, magic defense, health points and mana points. Enhancement data and buff kinds already stored for a player SHALL stay readable: buff kinds SHALL read back with the same values and SHALL be written with the same codes as before, and enhancement data SHALL read back and be written as the `character-stats` capability defines.

#### Scenario: Existing content loads unchanged

- **WHEN** the API starts with the current `backend/content/` files
- **THEN** content loading succeeds and each monster's attack, magic attack, defense, magic defense, health points and mana points equal the `at`, `mat`, `df`, `mdf`, `hp` and `sp` values in `monsters.json`

#### Scenario: Previously stored refine bonus reads back

- **WHEN** an inventory row's stored refine bonus is `{"str":2,"smart":0,"life":0,"vit":0,"agi":0,"au":0,"be":0,"at":3,"mat":0,"df":0,"mdf":0,"hpMax":0}`
- **THEN** that item's refine bonus reads back as strength 2 and attack 3

#### Scenario: Previously stored buff kind reads back

- **WHEN** a character has a stored buff whose kind is `Exp`
- **THEN** `GET /api/characters/me/buffs` returns that buff with `kind` `Experience`, and drinking another experience elixir stores the kind as `Exp`


<!-- @trace
source: stats-seven-to-four
updated: 2026-12-07
code:
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemVo.ts
  - backend/db/ddl/V000000030__drop_removed_character_stats_columns.sql
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/db/dml/V000000028__convert_characters_to_four_stats.sql
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - admin/src/content/jobs/JobVo.ts
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - admin/src/content/shared/stats.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/db/ddl/V000000029__drop_removed_character_stats.sql
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/game/bag.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Forge/StoneMergeTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - frontend/src/game/inventory.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/BaseStatsTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/db/ddl/V000000027__character_stats_to_four.sql
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/ui/bag/StatsPanel.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - admin/src/report/ReportPage.tsx
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/HotelTests.cs
  - backend/content/skills.json
  - frontend/src/game/honour.ts
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/api/characterData.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Api/ErrorCodeFormatTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/items/testData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - frontend/src/game/stats.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/errorText.ts
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/jobBook.ts
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecords.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/publicData.test.ts
  - admin/src/report/compare.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/stats.test.ts
  - frontend/src/game/inventory.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/errorText.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/honour.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
-->

---
### Requirement: Battle events carry monster names

Battle events that refer to a monster SHALL carry the monster's display name alongside its id: the encounter event SHALL have `monsterName`, the capture event SHALL have `capturedMonsterName` (null when nothing was captured), and the mission progress event SHALL have `monsterName`. The client SHALL show these names in the battle log without another request.

#### Scenario: Encounter names the monster

- **WHEN** a signed-in client advances an adventure and the character met the monster `monster-1` named 史萊姆
- **THEN** the encounter event has `monsterId` `monster-1` and `monsterName` 史萊姆, and the battle log shows 遭遇 史萊姆！


<!-- @trace
source: game-api-dto-vo
updated: 2026-11-12
code:
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Rest/HotelTests.cs
  - frontend/src/ui/App.tsx
  - frontend/src/ui/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InnEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - frontend/src/ui/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - backend/EndlessBattle.Tests/Api/ApiHostStartupTests.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - frontend/src/api/publicData.ts
  - frontend/src/api/worldData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/game/world.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Progression/ExperienceCurveTests.cs
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Domain/World/LevelRange.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - frontend/src/ui/MissionsScreen.tsx
  - frontend/src/ui/WorldPanel.tsx
  - frontend/src/ui/SettingsPanel.tsx
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Battle/EscapeRules.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - scripts/smoke-compose.sh
  - backend/EndlessBattle.Domain/Jobs/JobChange.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/api/parse.ts
  - frontend/src/ui/MercenaryPage.tsx
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/characterData.ts
  - frontend/src/ui/PetsPage.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - frontend/src/game/stats.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/BagScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Economy/DepotRulesTests.cs
  - backend/EndlessBattle.Tests/Api/ContentEndpointsTests.cs
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/TestItems.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/report/ReportPage.tsx
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/game/battlePlayback.ts
  - frontend/src/game/publicNames.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Api/Endpoints/ContentEndpoints.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/ui/InnPage.tsx
  - frontend/src/ui/SkillsScreen.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/ui/bagWidgets.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - scripts/deploy-nas.sh
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/game/types.ts
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Adventure/RestRules.cs
  - frontend/src/game/mercenaries.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/game/refreshSignals.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Domain/Progression/ExperienceCurve.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
tests:
  - frontend/src/ui/WorldPanel.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/stats.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/ui/MissionsScreen.test.tsx
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/ui/InnPage.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/api/parse.test.ts
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/CharacterScreen.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/SettingsPanel.test.tsx
  - frontend/src/game/settings.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/game/missions.test.ts
  - admin/src/report/compare.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: Content catalogue endpoint removed

`GET /api/content` SHALL NOT exist. Screens SHALL take monster names from battle events, and sex, element, birthplace and job names from `/api/public/settings` and `/api/public/jobs`.

#### Scenario: Catalogue request

- **WHEN** a client requests `GET /api/content`
- **THEN** the API responds 404

#### Scenario: Character page names come from public data

- **WHEN** the character page is shown for a character with sex 2, element 3 and birth 4
- **THEN** it shows the sex, element and birthplace names that `/api/public/settings` lists for ids 2, 3 and 4

#### Scenario: Mission requirement names the job

- **WHEN** the mission board shows a mission limited to the job `job-6`
- **THEN** its requirement line shows the name that `/api/public/jobs` lists for `job-6`


<!-- @trace
source: game-api-dto-vo
updated: 2026-11-12
code:
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/creationDraft.ts
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Rest/HotelTests.cs
  - frontend/src/ui/App.tsx
  - frontend/src/ui/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InnEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - frontend/src/ui/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Characters/BaseStats.cs
  - backend/EndlessBattle.Tests/Api/ApiHostStartupTests.cs
  - backend/EndlessBattle.Tests/Application/EconomyServiceTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - frontend/src/api/publicData.ts
  - frontend/src/api/worldData.ts
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/game/world.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Progression/ExperienceCurveTests.cs
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Domain/World/LevelRange.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - frontend/src/ui/MissionsScreen.tsx
  - frontend/src/ui/WorldPanel.tsx
  - frontend/src/ui/SettingsPanel.tsx
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Battle/EscapeRules.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - scripts/smoke-compose.sh
  - backend/EndlessBattle.Domain/Jobs/JobChange.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/ui/useAdventureLoop.ts
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/api/parse.ts
  - frontend/src/ui/MercenaryPage.tsx
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/characterData.ts
  - frontend/src/ui/PetsPage.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - frontend/src/game/stats.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/BagScreen.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Api/Endpoints/ShopEndpoints.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Economy/DepotRulesTests.cs
  - backend/EndlessBattle.Tests/Api/ContentEndpointsTests.cs
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Domain/Battle/PotionRules.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/TestItems.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/report/ReportPage.tsx
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/game/battlePlayback.ts
  - frontend/src/game/publicNames.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Api/Endpoints/ContentEndpoints.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/ui/InnPage.tsx
  - frontend/src/ui/SkillsScreen.tsx
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/ui/bagWidgets.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - scripts/deploy-nas.sh
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/game/types.ts
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/create/CreateScreen.tsx
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Adventure/RestRules.cs
  - frontend/src/game/mercenaries.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/game/refreshSignals.ts
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - backend/EndlessBattle.Domain/Progression/ExperienceCurve.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
tests:
  - frontend/src/ui/WorldPanel.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/stats.test.ts
  - frontend/src/game/refreshSignals.test.ts
  - frontend/src/ui/MissionsScreen.test.tsx
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/ui/InnPage.test.tsx
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/api/parse.test.ts
  - frontend/src/game/creationDraft.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/CharacterScreen.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/world.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/SettingsPanel.test.tsx
  - frontend/src/game/settings.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/game/missions.test.ts
  - admin/src/report/compare.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/create/CreateSubmit.test.tsx
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: Client converts responses before use

The game client SHALL convert each response of every game endpoint under `/api/` into its own value objects before any screen or game-state code reads it. Screens and game-state code SHALL NOT use the types generated from the OpenAPI document. Time values SHALL be converted to dates. A response missing a required field, or holding a value of the wrong type, SHALL reject the request with a parse error that names the field's path; the screen SHALL treat it like any other failed request. Fields the client does not know SHALL be ignored.

#### Scenario: Missing field is reported with its path

- **WHEN** `GET /api/characters/me` responds 200 with a body whose `stats` object lacks `strength`
- **THEN** the client rejects the request with a parse error whose path is `character.stats.strength`

#### Scenario: Unknown field is ignored

- **WHEN** `GET /api/world` responds 200 with an extra field on a place that the client does not know
- **THEN** the client returns the world map and the extra field does not appear on the converted place

#### Scenario: Missing field in an embedded inventory names its path

- **WHEN** `POST /api/forge/refine` responds 200 with a body whose `inventory.bag[0]` lacks `capacity`
- **THEN** the client rejects the request with a parse error whose path is `forge.inventory.bag[0].capacity`

#### Scenario: Buff end time becomes a date

- **WHEN** `GET /api/characters/me/buffs` responds with a buff whose `endsAt` is `2026-11-12T08:30:00Z`
- **THEN** the converted buff's end time is the date 2026-11-12 08:30 UTC

<!-- @trace
source: game-resources-dto-vo
updated: 2026-11-12
code:
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryDefinition.cs
  - backend/EndlessBattle.Infrastructure/Persistence/BuffRepository.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Support/TestItems.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - frontend/src/ui/ForgePage.tsx
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DailyMissionsTests.cs
  - backend/EndlessBattle.Tests/Api/InnEndpointsTests.cs
  - frontend/src/game/forge.ts
  - frontend/src/game/inn.ts
  - frontend/src/ui/BagScreen.css
  - frontend/src/ui/InnPage.tsx
  - frontend/src/ui/MercenaryPage.tsx
  - frontend/src/ui/MissionsScreen.tsx
  - frontend/src/api/forgeData.ts
  - frontend/src/api/missionData.ts
  - frontend/src/game/mercenaries.ts
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Application/Missions/MissionCompletion.cs
  - frontend/src/ui/bagWidgets.tsx
  - backend/EndlessBattle.Domain/Missions/DailyMissions.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - frontend/src/ui/BagScreen.tsx
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - frontend/src/ui/PetsPage.tsx
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/MercenaryEndpoints.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/eslint.config.js
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/ui/HonourPage.tsx
  - frontend/src/ui/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Infrastructure/BuffKindCodes.cs
  - backend/EndlessBattle.Tests/Api/MercenaryEndpointsTests.cs
  - frontend/src/game/buffs.ts
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/BuffRepositoryTests.cs
  - frontend/src/game/types.ts
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/api/client.ts
  - frontend/src/api/schema.ts
  - frontend/src/api/lodgingData.ts
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
tests:
  - frontend/src/api/client.test.ts
  - frontend/src/game/mercenaries.test.ts
  - frontend/src/game/pets.test.ts
  - frontend/src/api/lodgingData.test.ts
  - frontend/src/api/forgeData.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/game/buffs.test.ts
  - frontend/src/ui/CompanionsScreen.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/BagScreen.test.tsx
  - frontend/src/ui/MissionsScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/InnPage.test.tsx
  - frontend/src/ui/CharacterScreen.test.tsx
-->

---
### Requirement: Error responses carry only reason codes

Every error response of the game API (`/api/...`) with status 400, 401, 404 or 409 SHALL be a ProblemDetails body with `status` and a non-empty `reasons` list of reason codes, and SHALL NOT contain `detail`; its `title`, when present, SHALL NOT be a sentence meant for players. Every reason code SHALL be upper-case words joined by underscores, optionally followed by `:` and a parameter that keeps its own spelling. A request missing a required field, or whose body cannot be read, SHALL respond 400 with the reason `REQUEST_INVALID`. A request without a valid access token (missing, expired or malformed) to an endpoint that needs one SHALL respond 401 with `AUTHENTICATION_REQUIRED`, distinct from `AUTHENTICATION_FAILED` for a wrong username or password at sign-in. A request from an account without a character, to an endpoint that needs one, SHALL respond 404 with `CHARACTER_NOT_FOUND`. A path or HTTP method the API does not have is outside this rule and responds 404 or 405 without a body. A write that collides with another request changing the same data SHALL respond 409 with `CONCURRENT_UPDATE`. The game front end SHALL choose the text it shows from the reason codes; a screen without its own line for a code SHALL show the shared text for it, and 發生錯誤，請稍後再試 for a code the shared text does not know (screens where a keeper speaks, such as the inn, companions, honour hall and mission board, keep their own failure lines).

#### Scenario: Missing field

- **WHEN** a signed-in client posts `{}` to `POST /api/skills/learn`
- **THEN** the API responds 400 with `reasons` equal to `["REQUEST_INVALID"]` and no `detail`

#### Scenario: Unreadable body

- **WHEN** a signed-in client posts a body that is not JSON to `POST /api/inventory/equip`
- **THEN** the API responds 400 with `reasons` equal to `["REQUEST_INVALID"]`

#### Scenario: No access token

- **WHEN** a client requests `GET /api/inventory` without an access token
- **THEN** the API responds 401 with `reasons` equal to `["AUTHENTICATION_REQUIRED"]`

#### Scenario: No character yet

- **WHEN** a signed-in account without a character requests `GET /api/inventory`
- **THEN** the API responds 404 with `reasons` equal to `["CHARACTER_NOT_FOUND"]` and no `detail`

#### Scenario: Unknown code in the front end

- **WHEN** the bag's equip request responds 400 with `reasons` equal to `["SOMETHING_NEW"]`
- **THEN** the bag shows 發生錯誤，請稍後再試

##### Example: reason code spelling

| Before | After |
| --- | --- |
| `bagFull` | `BAG_FULL` |
| `subPlaceOutOfRange` | `SUB_PLACE_OUT_OF_RANGE` |
| `full` | `FULL` |
| `statTooLow:strength` | `STAT_TOO_LOW:strength` |
| `missingTool:item-1378` | `MISSING_TOOL:item-1378` |

---
### Requirement: Job list and skill overview report conditions as status

Successful game API responses SHALL NOT carry reason codes. `GET /api/jobs` SHALL report, for each job, `current`, `met` on each entry of `proficiencyRequirements` (the character's proficiency level in that job is at least the entry's `level`), `met` on each entry of `statRequirements` (the base stat is at least `minimum`), and `eligible`, which SHALL be `true` only when the job is not current and every condition is met; it SHALL NOT have `reasons`. `GET /api/skills` SHALL report, for each skill, `taughtByCurrentJob`, `met` on `prerequisite` when the skill has one, and on `next` (absent at the maximum level) `enoughMoney` and `canLearn`, which SHALL be `true` only when the skill is learned or taught by the current job, its prerequisite is met, and money is enough; `next` SHALL NOT have `enoughProficiency` or `enoughSkillPoints`; `next` SHALL NOT have `reasons`. Changing job or learning a skill that does not meet these conditions SHALL still fail with the reason codes in the error response.

#### Scenario: A job reports which conditions are met

- **GIVEN** a character whose base strength is 20, and an advanced job that requires a job at a proficiency level the character has reached and another job at a level it has not, and a strength requirement of 50
- **WHEN** the client requests `GET /api/jobs`
- **THEN** that job's first proficiency requirement has `met` true and its second `met` false, its strength requirement has `met` false, `eligible` is false, and it has no `reasons`, `levelMet` or `parentProficiencyMet`

#### Scenario: The current job is not eligible

- **WHEN** the client requests `GET /api/jobs`
- **THEN** the character's current job has `current` true and `eligible` false

#### Scenario: A skill's next level reports money

- **GIVEN** a skill taught by the current job without a prerequisite, whose next level costs more money than the character has
- **WHEN** the client requests `GET /api/skills`
- **THEN** that skill has `taughtByCurrentJob` true, and `next` has `enoughMoney` false, `canLearn` false, no `enoughProficiency` and no `reasons`

#### Scenario: A skill reports its prerequisite

- **GIVEN** a skill whose prerequisite is 爆氣 level 3, and a character with 爆氣 level 2
- **WHEN** the client requests `GET /api/skills`
- **THEN** that skill's `prerequisite` has `met` false and `next.canLearn` is false

<!-- @trace
source: proficiency-from-level-ups
updated: 2026-12-09
code:
  - frontend/src/api/characterData.ts
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/bagText.ts
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Progression/JobProficiency.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLearningTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Application/Characters/LevelUpProficiencyService.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpReportTests.cs
  - frontend/src/ui/feedback/LevelUpPopup.tsx
  - backend/EndlessBattle.Domain/Jobs/ProficiencyRules.cs
  - frontend/src/ui/adventure/OfflineSummaryPopup.css
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Domain/Skills/SkillLearning.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/levelUpPopup.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Api/MercenaryEndpointsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/ui/theme.css
  - scripts/import-wog45.py
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/LevelUpProficiencyServiceTests.cs
  - backend/db/ddl/V000000031__drop_job_skill_points.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/skills.ts
  - frontend/src/ui/adventure/AdventureLog.tsx
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/IJobProficiencyRepository.cs
  - frontend/src/assets/adventure/log-level-up.webp
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Support/InMemoryJobProficiencyRepository.cs
  - frontend/src/api/missionData.ts
  - frontend/src/game/missions.ts
  - frontend/src/ui/adventure/OfflineSummaryPopup.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Application/Missions/MissionCompletion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobProficiencyRepositoryTests.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Infrastructure/Persistence/JobProficiencyRepository.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/adventure/AdventureLog.css
  - frontend/src/game/proficiency.ts
  - frontend/src/ui/feedback/LevelUpPopup.css
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Jobs/ProficiencyStep.cs
  - frontend/src/game/battleLog.ts
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterJobProficiency.cs
  - backend/EndlessBattle.Infrastructure/Content/RemovedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - README.md
  - backend/EndlessBattle.Tests/Api/CharacterResponseTests.cs
  - admin/src/content/items/itemLabels.ts
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/items/ItemVo.ts
tests:
  - frontend/src/game/levelUpPopup.test.ts
  - frontend/src/ui/feedback/LevelUpPopup.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/bag.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/adventure/AdventureLog.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/test/fixtures.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/client.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
-->