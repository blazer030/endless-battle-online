# pet-growth Specification

## Purpose

How a pet is raised beyond intimacy: the four fruit bonuses and the personality bonus, and how a pet gains levels by absorbing other pets.

## Requirements

### Requirement: Fruits accumulate four bonuses

Each pet SHALL hold four fruit bonuses counted in points from 0 to 100, where one point is 0.1%: vigor fruits raise the physical damage bonus, aroma fruits the magic damage bonus, sweet fruits the maximum HP bonus and wild fruits the entry bonus. A small fruit SHALL add 1 point and a medium fruit 2 points to its bonus, and a bonus SHALL never exceed 100 points; points above 100 are discarded. A newly obtained pet SHALL start with all four bonuses at 0.

#### Scenario: A fruit raises its own bonus only

- **WHEN** a pet with 10 vigor points is fed a medium vigor fruit
- **THEN** its vigor points are 12 and the other three bonuses are unchanged

#### Scenario: A bonus stops at 100 points

- **WHEN** a pet with 99 sweet points is fed a medium sweet fruit
- **THEN** its sweet points are 100

##### Example: points per fruit

| Fruit | Bonus | Points before | Points after |
| --- | --- | --- | --- |
| 初級活力果實 | physical damage | 0 | 1 |
| 中級香氣果實 | magic damage | 40 | 42 |
| 中級甜味果實 | maximum HP | 99 | 100 |
| 初級野性果實 | entry | 100 | 100 |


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
### Requirement: Personality gives one fixed bonus

A pet's personality SHALL add a fixed 100 points to one of the four bonuses, on top of the fruit points and outside their 100-point limit: `Aggressive` to physical damage, `Cold` to magic damage, `Ironwall` to maximum HP and `Desperate` to entry. Personality SHALL have no other effect in battle.

#### Scenario: Personality stacks with fruits

- **WHEN** an `Aggressive` pet has 100 vigor points
- **THEN** its physical damage bonus totals 200 points, which is 20%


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
### Requirement: Bonuses change the pet's battle values

A pet's total bonus for a value SHALL be its fruit points plus its personality points for that value, 0 to 200, at 0.1% per point. The physical damage, magic damage and maximum HP bonuses SHALL multiply the pet's computed abilities, and the entry bonus SHALL be added to the pet's entry chance before the strength factor, both as capability `pet-combat` sets. The strength factor SHALL use the physical and magic damage after these bonuses.

#### Scenario: Damage and HP bonuses

- **WHEN** a pet whose values before bonuses are physical damage 200, magic damage 150 and maximum HP 3000 has 50 vigor points, 0 aroma points, 100 sweet points and the `Ironwall` personality
- **THEN** its physical damage is 210, its magic damage is 150 and its maximum HP is 3600

#### Scenario: Entry bonus is added in percentage points

- **WHEN** a `Desperate` pet with intimacy 50 and 40 wild points is no stronger than its owner
- **THEN** its entry chance is 44%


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
### Requirement: A pet gains experience only by absorbing another pet

A pet SHALL gain experience only when other pets of the same character are fed to it, one or several in one request. Fights (played, catch-up, offline or a mercenary's) SHALL NOT change a pet's level or experience. Every pet that is fed SHALL be removed from the stable for good, and for each of them the pet that absorbs it SHALL gain `100 × the absorbed pet's level × its rarity multiplier` experience, where the multiplier is 1 for Common, 2 for Uncommon, 4 for Rare and 10 for Legendary, taken from the rarity of the absorbed pet's species. The absorbed pet's own experience, bonuses, intimacy and personality SHALL NOT carry over. Absorbing SHALL NOT depend on satiety, SHALL have no wait, SHALL cost no money and SHALL NOT change intimacy.

#### Scenario: Absorbing removes the other pet and gives its worth

- **WHEN** a level 1 pet with 0 experience absorbs a level 1 Common pet
- **THEN** the absorbed pet is gone and the absorbing pet is level 2 with 0 experience

#### Scenario: Fights give a pet no experience

- **WHEN** a character wins a fight while carrying a level 3 pet with 50 experience
- **THEN** the pet is still level 3 with 50 experience

##### Example: worth of an absorbed pet

| Absorbed pet's level | Species rarity | Experience given |
| --- | --- | --- |
| 1 | Common | 100 |
| 5 | Common | 500 |
| 5 | Uncommon | 1000 |
| 30 | Rare | 12000 |
| 150 | Legendary | 150000 |

#### Scenario: Several pets in one feeding

- **WHEN** a level 1 pet with 0 experience absorbs a level 1 Common pet and a level 2 Common pet in one request
- **THEN** both absorbed pets are gone and the absorbing pet is level 3 with 0 experience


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
### Requirement: Pet levels and the experience they need

The experience a pet needs to go from level L to L+1 SHALL be `100 × L`. When a pet's experience reaches the amount needed, the pet SHALL go up one level and keep the remainder, repeating while the remainder is still enough and the pet is below level 150. A pet's highest level SHALL be 150, below the highest level a monster can have (200); a pet that reaches level 150 SHALL hold 0 experience and the rest SHALL be discarded. A pet's level SHALL NOT be limited by its owner's level.

#### Scenario: Gaining a level keeps the remainder

- **WHEN** a level 2 pet with 150 experience gains 100 experience
- **THEN** it is level 3 with 50 experience

#### Scenario: Several levels from one absorbed pet

- **WHEN** a level 1 pet with 0 experience absorbs a level 5 Uncommon pet
- **THEN** it is level 5 with 0 experience

#### Scenario: Reaching level 150 discards the rest

- **WHEN** a level 149 pet with 0 experience gains 50000 experience
- **THEN** it is level 150 with 0 experience

#### Scenario: A pet may pass its owner

- **WHEN** a level 2 character's level 2 pet with 0 experience absorbs a level 3 Common pet
- **THEN** the pet is level 3 with 100 experience

##### Example: experience needed

| Level | Needed for the next level |
| --- | --- |
| 1 | 100 |
| 2 | 200 |
| 10 | 1000 |
| 50 | 5000 |
| 149 | 14900 |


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
### Requirement: Absorbing a pet is refused in four cases

`POST /api/pets/absorb` SHALL take the absorbing pet's id and `absorbedPetIds`, the ids of the pets fed to it; an id repeated in the list SHALL count once, and a request without any absorbed id SHALL be an invalid request. The server SHALL check four cases in order (ownership, self-feeding, protected materials, maximum level) and report only the first failure: `PET_UNKNOWN` when the absorbing id or any absorbed id is not a pet of the character, `SAME_PET` when the absorbing pet is among the absorbed ones, `PET_CARRIED` when any absorbed pet is the carried one, otherwise `PET_LOCKED` when any absorbed pet is locked, and `MAX_LEVEL` when the absorbing pet is already level 150. A rejected request SHALL change nothing: no pet is removed and no experience is gained. A carried or locked pet SHALL be allowed to absorb eligible pets. On success every absorbed pet is removed, the absorbing pet gains the sum of their worths (what is left over at level 150 is discarded), and the response SHALL be the updated pet listing.

#### Scenario: A carried pet cannot be fed away

- **WHEN** a character asks its stored pet to absorb its carried pet
- **THEN** the request is rejected with `PET_CARRIED` and both pets are unchanged

#### Scenario: A level 150 pet absorbs nothing

- **WHEN** a level 150 pet is asked to absorb a level 1 pet
- **THEN** the request is rejected with `MAX_LEVEL` and the level 1 pet is still in the stable

#### Scenario: One bad pet refuses the whole feeding

- **WHEN** a character asks stored pet A to absorb stored pet B and the carried pet in one request
- **THEN** the request is rejected with `PET_CARRIED`, B is still in the stable and A has gained no experience

#### Scenario: A repeated id counts once

- **WHEN** a level 1 pet with 0 experience is asked to absorb the same level 1 Common pet listed twice
- **THEN** the absorbed pet is gone and the absorbing pet is level 2 with 0 experience

##### Example: refusals

| Absorbing pet | Absorbed pets | Reason |
| --- | --- | --- |
| not the character's | stored pet | PET_UNKNOWN |
| stored pet A | stored pet B and one that is not the character's | PET_UNKNOWN |
| stored pet A | the same pet A | SAME_PET |
| stored pet A | stored pet B and the carried pet | PET_CARRIED |
| stored pet A | locked pet B and the carried pet | PET_CARRIED |
| level 150 pet | locked stored pet B | PET_LOCKED |
| level 150 pet | unlocked stored pet B | MAX_LEVEL |

#### Scenario: A locked material prevents the entire feeding

- **WHEN** the player submits an unlocked pet B and a locked stored pet C for absorption by A
- **THEN** the response is HTTP 400 with `PET_LOCKED`, B and C remain, and A gains no experience

#### Scenario: A locked recipient can gain experience

- **WHEN** a locked level 1 pet with 0 experience absorbs one unlocked stored level 1 Common pet
- **THEN** the recipient reaches level 2 with its lock intact and the material disappears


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
### Requirement: Pet listing carries growth values

Each pet returned by `GET /api/pets` SHALL also carry its level, experience, the experience needed for the next level (0 at level 150), the highest level of 150, the experience it would give when absorbed, and its four bonuses — physical damage, magic damage, maximum HP and entry — each as total points (fruit plus personality) together with the fruit points alone. These values SHALL be computed in the domain; the client SHALL NOT recompute them, except for the level and experience a pet would reach after absorbing the pets chosen for it, which the client previews with the rule of requirement "Pet levels and the experience they need".

#### Scenario: Growth values of a pet

- **WHEN** a character lists a level 8 `Cold` pet of an Uncommon species with 300 experience and 40 aroma points
- **THEN** the pet has level 8, experience 300, next-level experience 800, highest level 150, absorb worth 1600, magic damage bonus 140 points with 40 fruit points, and the other three bonuses 0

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