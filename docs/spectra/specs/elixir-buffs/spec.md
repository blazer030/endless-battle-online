# elixir-buffs Specification

## Purpose

Elixirs are consumable items that multiply one battle quantity (experience, job proficiency, attack, magic attack, defense or magic defense) for a limited time. This capability defines how drinking an elixir starts a bonus, how bonuses of the same kind replace each other and combine with lodging, and what the client receives about the active bonuses.

## Requirements

### Requirement: Drinking an elixir starts a bonus

Using an elixir item SHALL consume one of it and SHALL start a bonus of the elixir's kind and multiplier that applies to battles starting at or after the moment of use and before the moment of use plus the elixir's seconds. Before the bonus is saved, the elapsed adventure time SHALL be settled under the bonuses that were active until then. The moment of use SHALL be the same time the settlement ran up to, so the first battle after the settlement starts inside the bonus. The bonus SHALL record the item that was drunk.

#### Scenario: Elixir applies only to later battles

- **WHEN** a player drinks an experience elixir with multiplier 1.5 and 7200 seconds while battles before that moment are still unsettled
- **THEN** those earlier battles are settled without the new multiplier, and battles starting in the next 7200 seconds gain 1.5 times experience

#### Scenario: Use records the item

- **WHEN** a player drinks item `item-2257` (神力秘藥LV1, Attack ×1.05, 7200 seconds) at 2026-11-12T08:00:00Z
- **THEN** the saved Attack bonus has multiplier 1.05, starts at 2026-11-12T08:00:00Z, ends at 2026-11-12T10:00:00Z and records item `item-2257`

#### Scenario: Clock moves between settling and saving the bonus

- **WHEN** the settlement of an elixir use runs up to 2026-11-12T08:00:00.000Z and the clock reads 2026-11-12T08:00:00.050Z when the bonus is created
- **THEN** the bonus starts at 2026-11-12T08:00:00.000Z, and a battle starting at the settled time gains the multiplier


<!-- @trace
source: backlog-cleanup
updated: 2026-12-02
code:
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/tsconfig.node.json
  - scripts/deploy-nas.sh
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - frontend/src/ui/title/Seal.tsx
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContainerStartupTests.cs
  - docker-compose.yml
  - scripts/smoke-compose.sh
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - README.md
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/Dockerfile
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/vite-plugins/slimContentManifest.ts
  - backend/EndlessBattle.Tests/Support/FakeClock.cs
  - frontend/nginx.conf
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Domain/World/PlaceRecovery.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.Partial.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Support/ContainerStartup.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecoveryTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/vite.config.ts
tests:
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/format.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/vite-plugins/slimContentManifest.test.ts
-->

---
### Requirement: One bonus per kind

A character SHALL have at most one elixir bonus per kind. Drinking an elixir of a kind that already has a bonus, active or expired, SHALL replace that bonus's multiplier, start, end and recorded item; remaining time SHALL NOT carry over. Elixirs of different kinds SHALL be active at the same time.

#### Scenario: Same kind replaces

- **WHEN** a character with an Attack bonus ending in 30 minutes drinks another Attack elixir of 7200 seconds
- **THEN** the character has one Attack bonus that ends 7200 seconds after the second drink and records the second item

#### Scenario: Different kinds coexist

- **WHEN** a character with an active Attack bonus drinks an Experience elixir
- **THEN** both the Attack and the Experience bonuses are active

---
### Requirement: Elixir and lodging of the same kind multiply

For a battle starting at time t, the multiplier of a kind SHALL be the active elixir multiplier of that kind (1 when none) multiplied by the active lodging multiplier when the lodging's room grants the same kind (1 otherwise). Attack, Magic, Defense and MagicDefense SHALL multiply attack, magic attack, defense and magic defense respectively, rounded like PHP `round`; Experience SHALL multiply gained experience. JobExperience SHALL multiply the proficiency points a level-up adds (see the `job-proficiency-levels` capability) and nothing else. The JobExperience multiplier of a level-up SHALL be judged at the start time of the adventure battle that caused it, at the fight time of the mercenary fight that caused it, and at the request time for a level-up caused by a mission reward or an experience capsule.

#### Scenario: Elixir and lodging stack

- **WHEN** a battle starts while an Experience elixir ×1.05 and an Experience lodging ×1.10 are both active
- **THEN** the battle's experience multiplier is 1.155

#### Scenario: JobExperience multiplies the proficiency of a level-up

- **WHEN** a character gains one level from a battle that started while a JobExperience bonus was active
- **THEN** the current job gains the multiplied points

##### Example: proficiency of one level-up

| Active JobExperience bonuses | Proficiency added |
| --- | --- |
| none | 400 |
| lodging ×1.10 | 440 |
| elixir ×1.5 | 600 |
| elixir ×1.5 and lodging ×1.10 | 660 |

#### Scenario: An elixir that ended before the battle

- **WHEN** a JobExperience elixir ×1.5 ended before the battle that causes a level-up started
- **THEN** the level-up adds 400 proficiency

#### Scenario: A level-up from an experience capsule

- **WHEN** a character uses an experience capsule that gains one level while a JobExperience elixir ×1.5 is active
- **THEN** the current job gains 600 proficiency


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
### Requirement: Active bonus list

`GET /api/characters/me/buffs` SHALL return the character's elixir bonuses whose end time is after the current time, ordered by kind (Experience, JobExperience, Attack, Magic, Defense, MagicDefense). Each entry SHALL contain `kind`, `multiplier`, `startsAt`, `endsAt`, `itemId` and `itemName`. `itemId` and `itemName` SHALL be null when no item is recorded or the recorded item no longer exists in the content. The `buff` field of the `POST /api/inventory/use` response SHALL have the same shape. Without a character the endpoint SHALL return 404.

#### Scenario: Expired bonuses are not listed

- **WHEN** a character has an Attack bonus that ended a minute ago and an Experience bonus that ends in an hour
- **THEN** the list contains only the Experience bonus

#### Scenario: Entry carries the item

- **WHEN** a character drank the Experience elixir `test-exp-elixir` (測試經驗密藥 in the test content) and requests the list
- **THEN** the Experience entry has `itemId` `test-exp-elixir`, `itemName` `測試經驗密藥` and its `startsAt` and `endsAt`

#### Scenario: Bonus without a recorded item

- **WHEN** a stored Experience bonus has no recorded item
- **THEN** its entry has `itemId` null and `itemName` null

#### Scenario: Recorded item removed from the content

- **WHEN** a stored Experience bonus records `removed-item`, which the game content no longer has
- **THEN** its entry has `itemId` null and `itemName` null

---
### Requirement: Lodging response carries its start

The `lodging` object of `GET /api/inn` and of the `POST /api/inn/book` response SHALL contain `roomId`, `startsAt` and `endsAt`.

#### Scenario: Lodging start and end

- **WHEN** a character books a room at 2026-11-12T08:00:00Z and requests `GET /api/inn`
- **THEN** `lodging.startsAt` is 2026-11-12T08:00:00Z and `lodging.endsAt` is 2026-11-12T16:00:00Z