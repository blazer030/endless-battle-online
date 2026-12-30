# pets Specification

## Purpose

Pets are monsters the character has hatched from region eggs or received as mission rewards. The character keeps at most three, carries at most one into adventure, and raises them by feeding fruits. These requirements describe the stable that the companions screen shows and acts on; hatching (`region-eggs`) and the pets' part in battle are described elsewhere.

## Requirements

### Requirement: Pet listing

`GET /api/pets` SHALL return the character's pets with id, monster id, species name, name, personality, level, satiety, intimacy, whether carried, its individual boolean `locked` flag, age, `rarity` (the rarity of its species, `Common` when the species is no longer in the content), the time from which the pet can be fed again, the pet's computed abilities (capability `pet-combat`: maximum HP, maximum SP, the upper ends of physical damage and magic damage, physical armor, magic armor, strength, intelligence, agility, spirit, element and the eight battle ratings — hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance and status resistance — as the pet enters a fight with them), and `activationPercent`, the pet's entry chance in percent against the owner's present abilities with equipment (capability `pet-combat`, at most 60, one decimal); it SHALL also return the maximum of 50 pets and the fruit menu. The growth values of each pet are set by capability `pet-growth`. A pet SHALL NOT be reported with attack, magic, defense or spirit numbers of its own. A pet's age SHALL be the time since it was born divided by 864,000 seconds (ten days per year), rounded like PHP. A pet's personality SHALL be stored and listed; its effect is set by capability `pet-growth`.

#### Scenario: Listing a pet

- **WHEN** a character with one pet born 20 days ago requests its pets
- **THEN** the response lists that pet with age 2, the maximum 50 and eight fruits

#### Scenario: Abilities follow level and intimacy

- **GIVEN** a species with HP 200 and physical damage 40 at level 1
- **WHEN** the owner lists a pet of that species with level 11, intimacy 40, no fruit points and the `Cold` personality
- **THEN** the pet is listed with level 11, maximum HP 228 and physical damage 46

#### Scenario: Entry chance of a pet no stronger than its owner

- **WHEN** the owner lists a pet with intimacy 35 whose six compared abilities are all below the owner's
- **THEN** its `activationPercent` is 26

#### Scenario: The stable holds fifty pets

- **WHEN** a character with 49 pets obtains another pet and then one more
- **THEN** the fiftieth pet is kept and the fifty-first is refused with `PETS_FULL`

#### Scenario: Strength and battle ratings are listed

- **GIVEN** a species with strength 30 and a hit rating of 120 at the pet's level
- **WHEN** the owner lists a pet of that species with intimacy 100
- **THEN** the pet is listed with strength 30 and hit 120

#### Scenario: Rarity of a listed pet

- **WHEN** a character lists a pet of a `Rare` species and a pet whose species is no longer in the content
- **THEN** the first is listed with `rarity` `Rare` and the second with `rarity` `Common`

#### Scenario: Locks are independent of carrying

- **WHEN** the player requests their two pets after locking only the stored one
- **THEN** both pets are listed and only the stored one has `locked: true`


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: Fruit menu

The fruit menu SHALL be eight fruits: small vigor, aroma, sweet and wild fruits for 20 money, each adding 1 point to its bonus and raising intimacy by 1, and medium ones for 50 money, each adding 2 points to its bonus and raising intimacy by 2. Vigor fruits SHALL raise the physical damage bonus, aroma fruits the magic damage bonus, sweet fruits the maximum HP bonus and wild fruits the entry bonus (capability `pet-growth`). A menu entry SHALL carry its id, name, cost, `intimacy`, `bonus` (`PhysicalDamage`, `MagicDamage`, `HealthPoints` or `Entry`) and `points`.

#### Scenario: Menu entries

- **WHEN** the fruit menu is listed
- **THEN** it holds the eight fruits with their bonus, points, intimacy and cost

##### Example: fruits

| Fruit | Bonus | Points | Intimacy | Cost |
| --- | --- | --- | --- | --- |
| 初級活力果實 | PhysicalDamage | 1 | 1 | 20 |
| 初級香氣果實 | MagicDamage | 1 | 1 | 20 |
| 初級甜味果實 | HealthPoints | 1 | 1 | 20 |
| 初級野性果實 | Entry | 1 | 1 | 20 |
| 中級活力果實 | PhysicalDamage | 2 | 2 | 50 |
| 中級香氣果實 | MagicDamage | 2 | 2 | 50 |
| 中級甜味果實 | HealthPoints | 2 | 2 | 50 |
| 中級野性果實 | Entry | 2 | 2 | 50 |


<!-- @trace
source: pet-raising
updated: 2026-12-22
code:
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - README.md
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - frontend/src/game/honour.ts
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageCapTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - admin/src/content/monsters/rarity.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Support/TestPets.cs
  - backend/db/ddl/V000000037__add_pet_level_and_wins.sql
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - frontend/src/ui/companions/testing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/BattlePet.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/db/dml/V000000038__delete_pets_of_old_model.sql
  - frontend/src/game/missions.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetVigorTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - frontend/src/game/companions.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - frontend/src/api/inventoryData.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/content/encounters.json
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Domain/Battle/CombatSide.cs
  - backend/content/missions.json
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryBattleTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - docs/research/companion-table.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - frontend/src/ui/town/TownScreen.tsx
  - docs/research/item-table.md
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/content/job-skills.json
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/PetVigor.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/game/battlePlayback.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/items/ItemConverter.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStrikeTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
tests:
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/pets.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/jobBonus.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/test/skillTestPage.tsx
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/characterScreen.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/cli.test.ts
-->

---
### Requirement: Feeding a pet

Feeding SHALL be rejected, checking in this order and reporting only the first reason: `TOO_SOON` before the pet's next feed time (10 seconds after it was last fed), `NOTHING_TO_GAIN` when the fruit's bonus already holds 100 fruit points and the pet's intimacy is 100, `FULL` when satiety is 100 or more, and `NOT_ENOUGH_MONEY` when the money is below the fruit's cost. An unknown fruit SHALL be rejected with `FOOD_UNKNOWN`. Feeding SHALL NOT be rejected because of the owner's abilities, and the reason `OVER_OWNER` SHALL NOT exist. Otherwise feeding SHALL deduct the cost, add a random satiety in the fruit's range (small 10–20, medium 18–28; satiety above 100 is kept), add the fruit's points to its bonus up to the limit of 100 fruit points, add the fruit's intimacy up to the limit of 100, restart the 10-second wait, and return the updated pets and character. A fruit of which only one part can still rise — the bonus is at 100 points or the intimacy is 100, not both — SHALL be accepted, cost its full price and add satiety. Feeding SHALL NOT change any ability directly: the pet's abilities change only through the intimacy ratio and the bonuses (capability `pet-growth`).

#### Scenario: Feeding raises intimacy

- **WHEN** a pet with 30 vigor points, intimacy 40 and satiety 40 is fed a medium vigor fruit by a character with 100 money
- **THEN** the character has 50 money, the pet has 32 vigor points and intimacy 42, and its satiety rises by 18–28

#### Scenario: Feeding still works at full intimacy

- **WHEN** a pet with intimacy 100, 10 sweet points and satiety 40 is fed a small sweet fruit
- **THEN** its intimacy stays 100, it has 11 sweet points and the cost is deducted

#### Scenario: Feeding still works at a full bonus

- **WHEN** a pet with intimacy 60, 100 wild points and satiety 40 is fed a medium wild fruit
- **THEN** its intimacy is 62, it still has 100 wild points and the cost is deducted

#### Scenario: Intimacy stops at 100

- **WHEN** a pet with intimacy 99 and satiety 40 is fed a medium fruit
- **THEN** its intimacy is 100, the cost is deducted and its satiety rises

#### Scenario: Feeding is refused

- **WHEN** feeding is attempted in each refused state
- **THEN** the first applicable reason is reported and nothing changes

##### Example: refusals

| State | Reason |
| --- | --- |
| fed 5 seconds ago | TOO_SOON |
| intimacy 100, 100 vigor points, vigor fruit, satiety 40 | NOTHING_TO_GAIN |
| intimacy 100, 100 vigor points, vigor fruit, satiety 100 | NOTHING_TO_GAIN |
| intimacy 100, 100 vigor points, aroma fruit with 99 aroma points, satiety 100 | FULL |
| satiety 100 | FULL |
| 10 money, small fruit | NOT_ENOUGH_MONEY |

#### Scenario: A pet stronger than its owner can be fed

- **WHEN** a pet whose physical damage is above its owner's is fed with enough money, satiety below 100 and the wait over
- **THEN** the feeding succeeds


<!-- @trace
source: pet-raising
updated: 2026-12-22
code:
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - README.md
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - frontend/src/game/honour.ts
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - frontend/src/game/battleLog.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - frontend/src/api/adventureData.ts
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageCapTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - admin/src/content/monsters/rarity.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Support/TestPets.cs
  - backend/db/ddl/V000000037__add_pet_level_and_wins.sql
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - frontend/src/ui/companions/testing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/BattlePet.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/db/dml/V000000038__delete_pets_of_old_model.sql
  - frontend/src/game/missions.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetVigorTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - frontend/src/game/companions.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - frontend/src/api/inventoryData.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/content/encounters.json
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Domain/Battle/CombatSide.cs
  - backend/content/missions.json
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryBattleTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - docs/research/companion-table.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - frontend/src/ui/town/TownScreen.tsx
  - docs/research/item-table.md
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/content/job-skills.json
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/PetVigor.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/game/battlePlayback.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - admin/src/content/monsters/MonsterVo.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/items/ItemConverter.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - frontend/src/motion/timings.ts
  - backend/content/honour-shop.json
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStrikeTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
tests:
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/pets.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/jobBonus.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/test/skillTestPage.tsx
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/App.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/characterScreen.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/cli.test.ts
-->

---
### Requirement: Carrying and storing pets

Carrying a pet SHALL make it the only carried pet and put every other pet in the stable; storing a pet SHALL put it in the stable. An unknown pet SHALL be rejected with `PET_UNKNOWN`.

#### Scenario: Switching the carried pet

- **WHEN** pet A is carried and the character carries pet B
- **THEN** B is carried and A is in the stable

---
### Requirement: Renaming and releasing pets

Renaming a pet SHALL trim surrounding spaces and accept 1 to 12 characters counted as Unicode code points, otherwise reject with `NAME_INVALID`. Renaming SHALL preserve the lock. Releasing an unlocked pet SHALL remove it. Releasing an owned locked pet SHALL fail with HTTP 400 and `PET_LOCKED` without changing the pet or its carried status.

#### Scenario: Name length

- **WHEN** a pet is renamed
- **THEN** the trimmed name is accepted only when it has 1 to 12 characters

##### Example: names

| Name | Result |
| --- | --- |
| `  小風  ` | 小風 |
| (empty) | NAME_INVALID |
| 13 characters | NAME_INVALID |

#### Scenario: Releasing

- **WHEN** unlocked pet 4 is released
- **THEN** it is no longer listed

#### Scenario: Release requires an explicit unlock

- **WHEN** the owner requests release of a locked carried pet
- **THEN** the refusal is `PET_LOCKED` and the pet is still carried


<!-- @trace
source: pet-equipment-locks
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - admin/src/content/skills/skillFormTest.tsx
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/vite.config.ts
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - scripts/check.sh
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - scripts/check-timings.test.mjs
  - scripts/compare-test-cases.test.mjs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - scripts/compare-test-cases.mjs
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - tools/assets/src/testing/images.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
tests:
  - frontend/src/ui/title/TitleScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/assets/src/portrait.test.ts
  - admin/src/content/skills/SkillListPage.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - tools/assets/src/cli.test.ts
  - tools/assets/src/design.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/App.test.tsx
-->

---
### Requirement: A pet's level and starting intimacy are set when it is obtained

A pet SHALL get its level when it is obtained; afterwards the level SHALL change only when the pet absorbs another pet (capability `pet-growth`). A pet hatched from an egg SHALL roll its level uniformly between the lowest `minimumLevel` and the highest `maximumLevel` of the encounter rows that list its species at the egg's place, and SHALL start with intimacy 0; a roll above 150, the highest level a pet can have (capability `pet-growth`), SHALL give a level 150 pet. A pet given by a mission SHALL have the level written in the mission's `rewards.pet.level` and SHALL start with intimacy 30. A pet egg's `amount` SHALL NOT affect the hatched pet. Every new pet SHALL start with satiety 80 and a personality rolled evenly among the four.

Content loading SHALL fail with a `GameContentException` that names the mission when `rewards.pet.level` is below 1 or above 150. The mission reward response SHALL report that level.

#### Scenario: Hatching rolls inside the place's range

- **GIVEN** an egg of a place whose encounter rows list the hatched species at levels 3–5 and 4–8
- **WHEN** the egg is hatched
- **THEN** the pet's level is between 3 and 8 and its intimacy is 0

#### Scenario: A mission pet

- **GIVEN** a mission whose reward is a pet of `monster-120` with level 1
- **WHEN** the mission is completed
- **THEN** the new pet has species `monster-120`, level 1 and intimacy 30

#### Scenario: A level outside the range is refused

- **WHEN** content is loaded with a mission whose `rewards.pet.level` is 0 or 151
- **THEN** loading fails, naming that mission

#### Scenario: A roll above the highest level

- **GIVEN** an egg of a place whose encounter rows list the hatched species at levels 160–180
- **WHEN** the egg is hatched
- **THEN** the pet's level is 150


<!-- @trace
source: companion-talk-screen
updated: 2026-12-29
code:
  - frontend/src/motion/timings.ts
  - frontend/src/ui/inn/InnScreen.css
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/kit/FruitRow.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/feedback/answerOrder.ts
  - frontend/src/ui/bag/bagScreenTesting.tsx
  - frontend/src/assets/inn/counter-edge.webp
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/companions/PetFruitsPanel.tsx
  - frontend/src/ui/companions/GradePicture.tsx
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/api/schema.ts
  - frontend/src/ui/companions/ContractPanel.tsx
  - frontend/src/game/companionsTalk.ts
  - frontend/src/ui/companions/KeeperTalk.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/ui/companions/useKeeper.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/companions/pet-silhouette.webp
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Application/Pets/IPetRepository.cs
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/companions/PetFruitsPanel.css
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - frontend/src/ui/companions/NameInput.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/BackButton.tsx
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/companions/companionsScreenTesting.tsx
  - frontend/src/ui/kit/SectionHeading.tsx
  - backend/EndlessBattle.Tests/Support/InMemoryPetRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/kit/SortControl.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - frontend/src/game/petFeeding.ts
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/game/companionsPlaces.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/companions/CompanionsTopBar.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/game/inventory.ts
  - frontend/src/assets/companions/stall-gate.webp
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/game/petList.ts
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - frontend/src/ui/bag/SortButton.tsx
  - frontend/src/ui/companions/HallScreen.tsx
  - frontend/src/game/pets.ts
  - frontend/src/ui/companions/BackButton.tsx
  - frontend/src/ui/companions/HeadCard.tsx
  - frontend/src/ui/companions/PetListPanel.tsx
  - frontend/src/assets/inn/door-plate.webp
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/game/missions.ts
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/kit/PetRow.tsx
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/kit/Pets.stories.tsx
  - frontend/src/assets/companions/name-plate.webp
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/kit/RarityTag.tsx
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - frontend/src/ui/kit/SegmentedControl.tsx
  - frontend/src/ui/missions/LiseSay.tsx
  - frontend/src/ui/companions/DeploymentPanel.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/companions/RosterPanel.tsx
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/companions/PetFilterBar.tsx
  - frontend/src/game/names.ts
  - frontend/src/ui/companions/Entrance.tsx
  - frontend/src/ui/companions/PenButton.tsx
  - frontend/src/game/bag.ts
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - frontend/src/ui/BackButton.css
  - frontend/src/ui/kit/SelectionBar.tsx
  - docs/art/README.md
  - frontend/src/ui/theme.css
  - frontend/src/game/bagTalk.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
tests:
  - frontend/src/ui/companions/KeeperSay.test.tsx
  - frontend/src/game/names.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/game/bagTalk.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/petList.test.ts
  - frontend/src/ui/kit/SelectionBar.test.tsx
  - frontend/src/ui/kit/PetRow.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/ui/missions/LiseSay.test.tsx
  - frontend/src/ui/bag/BagActions.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/companions/PetList.test.tsx
  - frontend/src/ui/bag/BagEntrance.test.tsx
  - frontend/src/game/companionsPlaces.test.ts
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/companionsTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/pets.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/bag/BagUse.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/ui/companions/PetFruits.test.tsx
  - frontend/src/ui/kit/FruitRow.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/companions/NameInput.test.tsx
  - frontend/src/ui/companions/BackButton.test.tsx
  - frontend/src/ui/companions/Hall.test.tsx
  - frontend/src/ui/kit/SegmentedControl.test.tsx
  - frontend/src/ui/companions/CompanionsBackKey.test.tsx
  - frontend/src/ui/BackButton.test.tsx
-->

---
### Requirement: Winning fights with a carried pet raises intimacy

Each adventure fight the character wins while carrying a pet SHALL count one win for that pet, whether the fight was played or settled as idle time, and whether or not the pet entered the field or was still standing. At every 50 wins the pet's intimacy SHALL rise by 1, up to 100, and the count SHALL start again; the count SHALL be stored with the pet and SHALL stay with it while it is in the stable. A pet at intimacy 100 SHALL keep its count at 0. Lost fights, timeouts, escapes and mercenary fights SHALL NOT count.

#### Scenario: The fiftieth win

- **GIVEN** a carried pet with intimacy 40 and 49 counted wins
- **WHEN** the character wins a fight
- **THEN** the pet's intimacy is 41 and its count is 0

#### Scenario: Idle time counts

- **GIVEN** a carried pet with intimacy 10 and 0 counted wins
- **WHEN** a settlement of idle time reports 120 wins
- **THEN** the pet's intimacy is 12 and its count is 20

#### Scenario: A loss does not count

- **GIVEN** a carried pet with 49 counted wins
- **WHEN** the character loses a fight
- **THEN** the count stays 49


<!-- @trace
source: pet-battle-revamp
updated: 2026-12-15
code:
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - admin/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - docs/research/wog45/gaps.md
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetStrikeTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - docs/research/companion-table.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/content/encounters.json
  - frontend/src/game/inventory.ts
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/content/honour-shop.json
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetVigorTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Domain/Battle/BattlePet.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageCapTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/content/world.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/db/ddl/V000000037__add_pet_level_and_wins.sql
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/db/dml/V000000038__delete_pets_of_old_model.sql
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/content/items.json
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - docs/research/item-table.md
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/companions.ts
  - admin/src/content/monsters/rarity.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Domain/Pets/PetVigor.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Support/TestPets.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Battle/CombatSide.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryBattleTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/api/adventureData.ts
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
tests:
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/game/bag.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/api/companionData.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/honour.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Hunger lowers satiety only

A carried pet whose last feeding or hunger was more than 900 seconds ago SHALL get hungry once, however long the time was: its satiety SHALL drop by a random 8–12, not below 0, and the 900 seconds SHALL start again. Hunger SHALL NOT lower intimacy, and nothing else SHALL lower intimacy either. A pet in the stable SHALL NOT get hungry. Hunger SHALL be settled only by a settlement made for a player request, at most once for the request however many passes it runs; a settlement the schedule makes (see the `scheduled-settlement` capability) SHALL NOT settle hunger.

#### Scenario: Hungry after a long absence

- **GIVEN** a carried pet with satiety 50 and intimacy 40, last fed two hours ago
- **WHEN** the pet's hunger is settled
- **THEN** its satiety is between 38 and 42 and its intimacy is still 40

#### Scenario: The schedule does not make the pet hungry

- **GIVEN** a carried pet last fed 3600 seconds ago and a character away since then
- **WHEN** the schedule settles the character's idle time several times
- **THEN** the pet's satiety is unchanged, and the character's next request lowers it once


<!-- @trace
source: scheduled-idle-settlement
updated: 2026-12-30
code:
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AwayReportRepositoryTests.cs
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - frontend/src/ui/bag/ItemCard.tsx
  - backend/EndlessBattle.Domain/Missions/MissionRules.cs
  - backend/EndlessBattle.Tests/Support/SilentSettlementLog.cs
  - backend/db/ddl/V000000047__add_character_last_seen_at.sql
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Application/Characters/ICharacterRepository.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionBoardTests.cs
  - backend/EndlessBattle.Tests/Api/CancelledSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementGateTests.cs
  - backend/EndlessBattle.Tests/Support/RecordingLogger.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/IAwayReportRepository.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Application/Adventure/ISettlementLog.cs
  - scripts/check.sh
  - frontend/src/game/bagTalk.ts
  - frontend/vite.config.ts
  - backend/EndlessBattle.Domain/Progression/LevelUpReport.cs
  - frontend/src/ui/bag/EquipmentPage.tsx
  - backend/db/ddl/V000000049__add_pet_equipment_locks.sql
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportJson.cs
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/companions/testing.ts
  - backend/db/ddl/V000000048__create_character_away_reports_table.sql
  - backend/EndlessBattle.Tests/Support/InMemoryUnitOfWork.cs
  - backend/EndlessBattle.Tests/Domain/Economy/ShopTests.cs
  - backend/EndlessBattle.Application/Characters/PlayerPresenceService.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/petFeeding.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Api/Settlement/SettlementLog.cs
  - frontend/src/game/missions.ts
  - frontend/src/game/titleScreen.ts
  - frontend/src/ui/title/TitleScreen.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - scripts/compare-test-cases.mjs
  - frontend/src/ui/bag/PickListPanel.tsx
  - backend/EndlessBattle.Tests/Application/BalanceReportRegistrationTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/PendingAwayReportTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryContract.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AwayReportRepository.cs
  - frontend/src/game/companions.ts
  - frontend/src/ui/bag/BagTalkLayer.tsx
  - backend/EndlessBattle.Tests/Support/ManualTimerProvider.cs
  - frontend/src/game/batchSale.ts
  - backend/EndlessBattle.Tests/Api/IdleSettlementScheduleTests.cs
  - tools/assets/src/testing/images.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/missions/MissionPage.tsx
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Support/ReportContent.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AwayReportTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/companionData.ts
  - frontend/src/ui/bag/BagGrid.tsx
  - admin/src/content/skills/skillFormTest.tsx
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Support/InMemoryCharacterRepository.cs
  - frontend/src/ui/companions/PetPanel.tsx
  - backend/EndlessBattle.Application/Balance/IBalanceReportBuilder.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAwayReport.cs
  - backend/EndlessBattle.Tests/Api/ProtectionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/MySqlDatabaseFixture.cs
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/LastSeenTests.cs
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/game/missionTalk.ts
  - backend/EndlessBattle.Domain/Items/InventoryEntry.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EfUnitOfWorkTests.cs
  - backend/EndlessBattle.Tests/Api/IdleSettlementTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Api/Settlement/IdleSettlementSchedule.cs
  - backend/EndlessBattle.Tests/Support/InterruptedCharacterRepository.cs
  - backend/EndlessBattle.Application/Inventory/IInventoryRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Adventure/AwayReport.cs
  - frontend/src/ui/feedback/useActionFeedback.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/forge.ts
  - backend/EndlessBattle.Application/Adventure/IdleSettlementService.cs
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/bag/testing.ts
  - frontend/src/ui/kit/InstanceLock.tsx
  - frontend/src/ui/feedback/ActionWait.css
  - frontend/src/ui/companions/StableScreen.tsx
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/game/forgeTalk.ts
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetRulesTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterInventory.cs
  - backend/EndlessBattle.Api/Program.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAwayReportRepository.cs
  - frontend/src/game/pets.ts
  - scripts/check-timings.mjs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/api/missionData.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Rest/InnService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryReport.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Adventure/ICharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Admin/ContentReportService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/appsettings.json
  - backend/EndlessBattle.Infrastructure/Persistence/EfUnitOfWork.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/api/client.ts
  - frontend/src/ui/companions/useKeeper.ts
  - backend/EndlessBattle.Infrastructure/Persistence/InventoryRepository.cs
  - backend/EndlessBattle.Tests/Support/SampleBalanceReports.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Infrastructure/Concurrency/CharacterSettlementGate.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/game/hiddenTime.ts
  - backend/EndlessBattle.Domain/Missions/MissionBoard.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - frontend/src/ui/adventure/useAwayTalk.tsx
  - frontend/src/ui/bag/BagPage.tsx
  - scripts/check-timings.test.mjs
  - frontend/src/ui/kit/HeadCard.tsx
  - backend/EndlessBattle.Tests/Api/MissionEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/SettlementPassTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/DeliveryTests.cs
  - frontend/src/game/companionsTalk.ts
  - backend/EndlessBattle.Domain/Missions/Delivery.cs
  - frontend/src/ui/useAdventureLoop.ts
  - scripts/check-timing-test.sh
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Progression/LevelUpTotals.cs
  - backend/EndlessBattle.Tests/Support/LoggingCharacterRepository.cs
  - backend/EndlessBattle.Tests/Support/InMemoryInventoryRepository.cs
  - frontend/src/ui/companions/PetSummaryRow.tsx
  - frontend/src/game/awayCatchUp.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/PlayerPresenceFilter.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Tests/Api/SettlementLogTests.cs
  - frontend/src/ui/companions/PetFeedingPanel.tsx
  - frontend/src/ui/kit/TalkScene.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Rest/Inn.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - frontend/src/ui/feedback/WaitDots.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - scripts/compare-test-cases.test.mjs
  - frontend/src/ui/App.tsx
  - frontend/src/motion/timings.ts
tests:
  - frontend/src/ui/GameScreen.test.tsx
  - admin/src/content/skills/SkillValues.test.ts
  - frontend/src/game/adventureTalk.test.ts
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/portrait.test.ts
  - frontend/src/ui/App.test.tsx
  - tools/assets/src/design.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/awayCatchUp.test.ts
  - frontend/src/ui/adventure/AwayTalk.test.tsx
  - admin/src/content/skills/SkillListPage.test.tsx
  - frontend/src/game/missionTalk.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/title/TitleScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/game/petFeeding.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/create/CreateScreen.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/ui/bag/BagLock.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/titleScreen.test.ts
  - frontend/src/game/batchSale.test.ts
  - frontend/src/ui/companions/PetFeeding.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/assets/src/cli.test.ts
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/hiddenTime.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagPage.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/bag/BagSelling.test.tsx
  - frontend/src/ui/companions/PetPage.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: Pets from before the ability model are removed

Every pet that existed before this change SHALL be deleted when the change is deployed, carried or not, and no ability number of the old model SHALL be converted. Characters SHALL keep everything else.

#### Scenario: A character with old pets

- **GIVEN** a character who had two pets before the migration
- **WHEN** the migration has run and the character requests its pets
- **THEN** the list is empty and the maximum is 3

<!-- @trace
source: pet-battle-revamp
updated: 2026-12-15
code:
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - admin/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - docs/research/wog45/gaps.md
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - frontend/src/game/pets.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetStrikeTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - docs/research/companion-table.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Domain/Missions/MissionRewards.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/MonsterRarityConverter.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/content/encounters.json
  - frontend/src/game/inventory.ts
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/content/honour-shop.json
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleGuaranteedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetVigorTests.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Domain/Battle/BattlePet.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/EggHatchingTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleTimingTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/Items/ConsumableKind.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Support/WatchedAdventure.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OpponentHitPointsMultiplierTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Domain/Missions/MissionDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageCapTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/content/world.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - backend/db/ddl/V000000037__add_pet_level_and_wins.sql
  - backend/EndlessBattle.Application/Admin/Content/ItemEggPlaceCheck.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/db/dml/V000000038__delete_pets_of_old_model.sql
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/content/items.json
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureCompanions.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - docs/research/item-table.md
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - frontend/src/game/adventureScreen.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/companions.ts
  - admin/src/content/monsters/rarity.ts
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterHatchCheck.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Domain/Pets/PetVigor.cs
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Support/TestPets.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterRarity.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/db/dml/V000000036__remove_capture_items.sql
  - backend/EndlessBattle.Domain/Battle/CombatSide.cs
  - frontend/src/game/battlePlayback.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryBattleTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CompanionRepositoryTests.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/api/adventureData.ts
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
tests:
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/game/bag.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/companions.test.ts
  - frontend/src/api/companionData.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/honour.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Pets of a species that is no longer in the content stay listed

A saved pet whose species is no longer in the content SHALL stay in the database. The pet overview SHALL list it without stats and with an entry chance of 0 and SHALL NOT fail, and an adventure SHALL treat a carried pet of such a species as no pet, as it already does.

#### Scenario: The pet overview with a removed species

- **GIVEN** a character with a carried pet whose species id is not in the content
- **WHEN** the pet overview is requested
- **THEN** the request succeeds and that pet is listed with null stats

<!-- @trace
source: drop-content-listing-specs
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - scripts/test-rules.tsv
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Support/DeliveryMissionContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/EquipmentDropTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminOpenApiTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - admin/src/content/skills/partSkills.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - tools/content-sheet/src/testing/sampleContent.ts
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillsOfEveryShape.ts
tests:
  - tools/content-sheet/src/cli.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - tools/content-sheet/src/contentFile.test.ts
-->