# skill-strikes Specification

## Purpose

Attack skills can carry strikes of their own: a list of entries, each saying which value it is computed from, how hard and how often it hits, and what type of damage it deals. This capability defines the content shape, the load checks, how such a strike is resolved in battle and how it is described to the player.

## Requirements

### Requirement: Attack skill levels can define a strike

A skill level in the content SHALL accept an optional `strikes` list of one or more entries, resolved in the order they are written. Each entry SHALL have `source` (`PhysicalDamage`, `MagicDamage`, `BothDamage`, `NormalAttack`, `Strength`, `Intelligence`, `Agility` or `Spirit`), `percent` (a number greater than 0 and at most 10000, decimals allowed), `damageType` (`Physical`, `Magic` or `True`), `judgedAs` (`Physical` or `Magic`) and an optional `hits` (an integer of 1 or more; 1 when omitted). The hits of a level SHALL be the sum of the hits of its entries and SHALL be at most 20. The judged side of an entry SHALL be the side of its source when the source is `PhysicalDamage` (physical) or `MagicDamage` (magic), and `judgedAs` when the source is a base stat. An entry whose source is `NormalAttack` SHALL have neither `damageType` nor `judgedAs`: its damage type and judged side SHALL be those of the caster's normal attack. An entry whose source is `BothDamage` SHALL have `physicalPercent` and `magicPercent` (each a number greater than 0 and at most 10000, decimals allowed) instead of `percent`, and neither `damageType` nor `judgedAs`: each of its hits SHALL have a physical part and a magic part. An entry of any other source SHALL have neither `physicalPercent` nor `magicPercent`. A level without `strikes` SHALL behave as before this capability existed. The skills imported from the original game SHALL NOT define strikes; the skills of the `tier-one-job-skills` capability MAY.

#### Scenario: A single strike is loaded with its values

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 150, "damageType": "True" }]`
- **THEN** the loaded level has one entry computed from physical damage at 150%, one hit, true damage, judged as physical

#### Scenario: A stat source names its judged side

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "Spirit", "percent": 200, "hits": 2, "damageType": "Magic", "judgedAs": "Magic" }]`
- **THEN** the loaded level has one entry computed from spirit at 200%, two hits, magic damage, judged as magic

#### Scenario: Entries keep their order and their own values

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 80, "hits": 2, "damageType": "Physical" }, { "source": "PhysicalDamage", "percent": 200, "damageType": "True" }]`
- **THEN** the loaded level has two entries in that order, the first with two hits at 80% of physical type and the second with one hit at 200% of true type, three hits in all

#### Scenario: A normal-attack source is loaded without a type

- **WHEN** the content has a skill of timing `AfterNormalAttackHit` whose level 1 has `"strikes": [{ "source": "NormalAttack", "percent": 20 }]`
- **THEN** the loaded level has one entry computed from the caster's normal attack at 20%, one hit

#### Scenario: Only the new skills have strikes

- **WHEN** the official content is loaded
- **THEN** the skills `skill-607`, `skill-701`, `skill-703`, `skill-705`, `skill-708`, `skill-711`, `skill-721`, `skill-731`, `skill-741`, `skill-751`, `skill-761`, `skill-771`, `skill-781`, `skill-791`, `skill-801` and the six monster attack skills `skill-1001`, `skill-1002`, `skill-1006`, `skill-1008`, `skill-1009` and `skill-1011` have strikes at every level and no other skill has strikes

#### Scenario: A two-sided source is loaded with its two percentages

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]`
- **THEN** the loaded level has one entry of source `BothDamage` with physical percent 90 and magic percent 120, one hit


<!-- @trace
source: central-continent-monsters
updated: 2026-12-23
code:
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterMinimumLevelTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationTests.cs
  - backend/content/monster-skills.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/assets/placeholders/job-icons.svg
  - backend/EndlessBattle.Tests/Infrastructure/PetRepositoryTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportStarsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/ui/character/RegistrationCard.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Infrastructure/Content/DropFileEntry.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/World/StarExperienceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/assets/adventure/star-lock.webp
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - docs/art/prompts/demo/MonsterCodexTrial.md
  - backend/EndlessBattle.Tests/Content/CentralContinentOldDrops.json
  - frontend/src/ui/character/JobRowButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetAlwaysActsTests.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/adventure/AdventureMap.css
  - backend/EndlessBattle.Tests/Application/LiberateOnceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Pets/PetGrowth.cs
  - admin/src/content/skills/skillLabels.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/EndlessBattle.Domain/World/AreaStarRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenaryRules.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Application/World/IAreaPassRepository.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/World/AreaKeysTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationPlaceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/companions.ts
  - admin/src/content/shared/elements.ts
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetEntryChanceTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/PetRepository.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/companions/StablePage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Api/Endpoints/PetEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Application/World/CurrentAreaStarsReader.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/src/render/contentAssets.ts
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/World/EncounterStarRules.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsScopeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Domain/World/AreaKeys.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/LiberationRecordTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/World/PlaceMoveTests.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsRepositoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Missions/KillCounter.cs
  - backend/EndlessBattle.Tests/Api/WorldLiberationTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Tests/Support/EditedTestContent.cs
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceRecommendationStarsTests.cs
  - backend/EndlessBattle.Domain/World/AreaStar.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Domain/World/PlaceMove.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetGrowthTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.css
  - backend/EndlessBattle.Domain/Pets/PetRules.cs
  - backend/EndlessBattle.Domain/Pets/PetEntryChance.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/World/IAreaStarsRepository.cs
  - frontend/src/api/schema.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/AreaPassRepository.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/db/ddl/V000000043__add_character_area_stars.sql
  - admin/src/content/shared/drops.ts
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/TestContent/world.json
  - backend/balance-baseline/report.json
  - frontend/src/assets/adventure/star-next.webp
  - frontend/src/ui/create/CreateScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AllyConditionTests.cs
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Support/EndlessBattleApiFactory.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/content/items.json
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaStar.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbilitiesTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - frontend/src/ui/companions/AbsorbConfirmPopup.tsx
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/ui/adventure/LiberationSlip.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Support/TestInventoryServices.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - backend/EndlessBattle.Tests/Domain/World/LiberationTrackingTests.cs
  - backend/EndlessBattle.Tests/Api/ChangeAreaStarsTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/CompleteLiberationTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterPet.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - tools/assets/src/missing.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - frontend/src/ui/adventure/AreaStarCapsule.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - backend/EndlessBattle.Tests/Api/StarWorld.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - backend/EndlessBattle.Infrastructure/Persistence/Models/CharacterAreaPass.cs
  - backend/EndlessBattle.Tests/Api/AdventureStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/AreaStarsTests.cs
  - backend/EndlessBattle.Tests/Application/InnServiceTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/LiberationTargetsContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - admin/src/report/compare.ts
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/AreaPassRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/encounters/testData.ts
  - admin/src/content/world/PlaceListPage.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Api/Endpoints/HonourEndpoints.cs
  - frontend/src/assets/adventure/star-off.webp
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Api/AreaStarsResponseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterStarsContentTests.cs
  - backend/content/job-skills.json
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Application/MercenaryDeployAnywhereTests.cs
  - backend/EndlessBattle.Domain/World/AreaStars.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - docs/art/prompts/demo/JobIcons.md
  - backend/db/ddl/V000000042__drop_character_area_passes.sql
  - frontend/src/ui/companions/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - frontend/src/game/world.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Infrastructure/AreaStarsContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - docs/art/prompts/demo/MonsterCentral.md
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - backend/EndlessBattle.Tests/Api/LiberationProgressTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Support/InMemoryAreaPassRepository.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/DropLevelBoundsTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/World/LiberationPlace.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Infrastructure/Persistence/AreaStarsRepository.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetStatChangeTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/items/ItemConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - frontend/src/ui/adventure/LiberationSlip.css
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - backend/EndlessBattle.Application/Adventure/AdvanceResult.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/LiberationDefinitionTests.cs
  - backend/EndlessBattle.Domain/World/PlaceConditions.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/worldData.ts
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryRateTests.cs
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/create/JobBook.tsx
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - frontend/src/ui/create/CreateScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/PetEntryEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetAbsorbTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - tools/assets/src/preview.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AllyCleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Pets/CarriedPet.cs
  - frontend/src/api/companionData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Domain/World/LiberationTracker.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - backend/EndlessBattle.Domain/World/LiberationMission.cs
  - frontend/src/game/pets.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - docs/art/README.md
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Tests/Api/UnrestrictedPlacesTests.cs
  - backend/EndlessBattle.Tests/Support/InMemoryAreaStarsRepository.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/game/offlineSummary.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetFallClearsEffectsTests.cs
  - tools/content-sheet/src/tables.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - backend/EndlessBattle.Domain/Pets/PetAbilities.cs
  - backend/EndlessBattle.Domain/Pets/Pet.cs
  - backend/EndlessBattle.Application/Balance/BalanceReport.cs
  - backend/EndlessBattle.Tests/Api/WorldStarsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TamerPartsEdgeTests.cs
  - frontend/src/assets/adventure/star-on.webp
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Tests/Support/CallbackRandomFactory.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenaryRulesTests.cs
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/useAdventureLoop.ts
  - README.md
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Domain/World/Recommendation.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - docs/art/prompts/demo/MonsterRest.md
  - frontend/src/ui/town/TownScreen.tsx
  - admin/src/content/world/AreaStarFields.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/honour/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Items/ItemCategory.cs
  - backend/EndlessBattle.Domain/Missions/ActiveMission.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/db/ddl/V000000041__add_pet_growth_columns.sql
  - docs/art/prompts/demo/AssetsJ.md
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/DropRollerTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
tests:
  - frontend/src/api/skillData.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/inventory.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/battleLog.test.ts
  - tools/assets/src/missing.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/ui/adventure/LiberationSlip.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/LocationStars.test.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/world.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - admin/src/content/encounters/EncounterPages.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/bagText.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - admin/src/report/compare.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AreaStars.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/game/pets.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/companionData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/jobBonus.test.ts
-->

---
### Requirement: Strike settings are checked at load

Content loading SHALL fail with a `GameContentException` that names the skill and the level when `strikes` is on a skill whose role is not `Attack` and whose timing is not `AfterNormalAttackHit`, when a skill whose timing is `AfterNormalAttackHit` has a level without `strikes`, when some levels of a skill have `strikes` and others do not, when `strikes` is an empty list, when a level has a `strike` key (the single-object form is not accepted), when an entry's `source`, `damageType` or `judgedAs` is not one of the allowed values, when its source is not `BothDamage` and its `percent` is not greater than 0 or is greater than 10000, when its `hits` is not an integer of 1 or more, when the hits of the level add up to more than 20, when an entry's source is a base stat and `judgedAs` is missing, when its source is `PhysicalDamage` or `MagicDamage` and `judgedAs` is present, when its source is `NormalAttack` or `BothDamage` and `damageType` or `judgedAs` is present, when its source is neither `NormalAttack` nor `BothDamage` and `damageType` is missing, when its source is `BothDamage` and `percent` is present, when its source is `BothDamage` and `physicalPercent` or `magicPercent` is missing, is not greater than 0 or is greater than 10000, when its source is not `BothDamage` and `physicalPercent` or `magicPercent` is present, or when the same level also has a `MultiHit` effect. The levels of a skill MAY differ in how many entries they have.

#### Scenario: Rejected strikes

##### Example: each line is a separate content file

| Strikes or skill | Loading |
| --- | --- |
| a `Support` skill of timing `BeforeAttack` with strikes | fails, names the skill |
| a skill of timing `AfterNormalAttackHit` with a level without strikes | fails, names the skill |
| an entry with `"source": "NormalAttack"` and `"damageType": "Physical"` | fails, names the skill and level |
| level 1 has strikes, level 2 has none | fails, names the skill |
| `"strikes": []` | fails, names the skill and level |
| `"strike": { ... }` instead of `strikes` | fails, names the skill and level |
| an entry with `"source": "Luck"` | fails, names the skill and level |
| an entry with `"percent": 0` | fails, names the skill and level |
| an entry with `"percent": 10001` | fails, names the skill and level |
| an entry with `"hits": 0` | fails, names the skill and level |
| two entries with `"hits": 20` and `"hits": 1` | fails, names the skill and level |
| an entry with `"source": "Spirit"` without `judgedAs` | fails, names the skill and level |
| an entry with `"source": "MagicDamage"` and `"judgedAs": "Physical"` | fails, names the skill and level |
| a level with strikes and a `MultiHit` effect | fails, names the skill and level |

#### Scenario: Accepted strikes

##### Example: each line is a separate content file

| Strikes | Loading |
| --- | --- |
| one entry with `"hits": 20` | succeeds |
| level 1 has one entry, level 2 has three entries | succeeds |
| a `Support` skill of timing `AfterNormalAttackHit` with one entry of source `NormalAttack` at every level | succeeds |

#### Scenario: Wrong fields on a two-sided entry are rejected

##### Example: rejected two-sided entries

| Entry | Why it is rejected |
| --- | --- |
| `{ "source": "BothDamage", "physicalPercent": 90 }` | `magicPercent` is missing |
| `{ "source": "BothDamage", "physicalPercent": 0, "magicPercent": 90 }` | `physicalPercent` is not greater than 0 |
| `{ "source": "BothDamage", "percent": 90, "physicalPercent": 90, "magicPercent": 90 }` | `percent` is present |
| `{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 90, "damageType": "Physical" }` | `damageType` is present |
| `{ "source": "PhysicalDamage", "percent": 90, "magicPercent": 90, "damageType": "Physical" }` | `magicPercent` on another source |

- **WHEN** the content has an attack skill whose level 1 has the entry of a row
- **THEN** loading throws a `GameContentException` that names the skill and level 1


<!-- @trace
source: critical-curve-and-both-strikes
updated: 2026-12-13
code:
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/render/portraitFigure.ts
  - backend/content/monsters.json
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/skills/SkillVo.ts
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - admin/src/content/monsters/MonsterListPage.tsx
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - admin/src/content/shared/parse.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - admin/src/content/world/PlaceListPage.tsx
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: A strike replaces the normal attack of that action

When an attack skill activates and its level has strikes, the attack of that action SHALL be those strikes instead of the normal attack: the entries SHALL be resolved in order, each entry SHALL make its `hits` hits, each hit SHALL have exactly one part resolved on its own with the source, percent, damage type and judged side of its own entry (a hit of an entry whose source is `NormalAttack` or `BothDamage` SHALL instead have the parts that source defines, inside the same hit), and the hits SHALL stop as soon as the defender has 0 HP, leaving any later entries unresolved. Each hit SHALL be its own attack event and all the hits of the level SHALL be spread evenly within one action, as the hits of a multi-hit are. An attack skill whose level has no strikes SHALL be followed by the normal attack with the skill's effects, as before. A level with `strikeDelayRounds` is the exception: its strikes SHALL NOT be thrown in that action, and the action SHALL go on as that of an attack skill whose level has no strikes (「A level's strikes can be delayed」). The rule SHALL be the same for the player, for pets, for monsters and for skills carried by weapons. A hit of a monster's strikes SHALL be aimed at the pet or at the player as a hit of its normal attack is (capability `pet-combat`).

#### Scenario: A strike of three hits

- **GIVEN** a player whose first attack skill has one entry with 3 hits and activates, against a monster that survives all of them
- **WHEN** the player acts
- **THEN** the round has the skill event followed by three attack events of one part each, and no normal attack is made in that action

#### Scenario: Entries of different settings

##### Example: two light hits, then a true hit

- **GIVEN** a player whose attack skill has the entries { PhysicalDamage, 80%, 2 hits, Physical } and { PhysicalDamage, 200%, True }, against a monster that survives
- **WHEN** the skill activates
- **THEN** the action has three attack events in that order: the first two with a part of damageType Physical computed at 80%, the third with a part of damageType True computed at 200%

#### Scenario: The hits stop when the defender falls

- **GIVEN** strikes of two entries whose first hit brings the monster to 0 HP
- **WHEN** the player acts
- **THEN** one attack event is recorded and the battle ends

#### Scenario: An attack skill without strikes keeps the normal attack

- **GIVEN** a 吟遊詩人 whose attack skill has a `BonusDamage` effect and no strikes
- **WHEN** the skill activates
- **THEN** the action is a normal attack with a physical part and a magic part and the bonus damage added

#### Scenario: A monster's strikes

- **GIVEN** a monster whose attack skill has one entry of 2 hits computed from magic damage
- **WHEN** the skill activates on the monster's action
- **THEN** the monster makes two hits of one part each and makes no normal attack in that action


<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: A strike's damage is computed from its source

The rules of this requirement and of the two that follow SHALL be applied to each hit with the settings of its own entry; "a strike" below means one entry. For a source of `PhysicalDamage` or `MagicDamage`, the minimum and the maximum of a hit SHALL be the caster's current minimum and maximum of that damage (with every effect in force on the caster, including the activated skill's own effects on the caster) each multiplied by `percent` ÷ 100 and rounded half away from zero; when the caster has no damage of that kind (multiplier 0) both SHALL be 0. For a base stat source, the maximum SHALL be the caster's value of that stat in battle × `percent` ÷ 100, rounded half away from zero, and the minimum SHALL be the maximum × the caster's stability, rounded half away from zero; effects that change physical or magic damage SHALL NOT change it. A hit that is not critical SHALL be rolled uniformly between the minimum and the maximum, inclusive. A critical hit SHALL NOT be rolled: it SHALL be the maximum × the critical damage of the judged side, rounded half away from zero. `BonusDamage` effects in force on the caster SHALL be added before defense when their attack kind is the judged side or `Any`; an `Any` bonus SHALL be added whole.

#### Scenario: Physical damage at 150%

##### Example: 戰士

- **GIVEN** a caster with physical damage 158 to 210 and a strike of `PhysicalDamage` at 150%
- **WHEN** a hit is not critical
- **THEN** it is rolled between 237 and 315
- **AND** a critical hit with physical critical damage 150% is 473 before defense

#### Scenario: A support buff applies to its own side only

- **GIVEN** a caster with physical damage 158 to 210, magic damage 53 to 70 and a support effect in force that raises physical damage by 20%
- **WHEN** it makes a strike of `MagicDamage` at 100%
- **THEN** the hit is rolled between 53 and 70

#### Scenario: A stat source

##### Example: spirit at 200%

- **GIVEN** a caster with spirit 80 and stability 70, under an effect that raises magic damage by 30%, and a strike of `Spirit` at 200%
- **WHEN** a hit is not critical
- **THEN** it is rolled between 112 and 160

#### Scenario: A source the caster has no damage for

- **GIVEN** a caster whose job has magic multiplier 0 and a strike of `MagicDamage` at 150% of type `Magic`
- **WHEN** a hit lands
- **THEN** the defender loses 1 HP


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Hit and critical follow the judged side

A hit judged as physical SHALL be checked for hit with the caster's hit rating against the defender's evasion rating (with the hit percentage points of skills, as a physical part of a normal attack is), and for a critical with the caster's physical critical rating against the defender's physical critical resistance, using physical critical damage. A hit judged as magic SHALL always hit and SHALL be checked for a critical with the magic critical rating against the magic critical resistance, using magic critical damage. The damage type SHALL NOT change these checks. A skill with the `AfterHit` timing SHALL trigger after a hit judged as physical lands, whatever its damage type, and SHALL NOT trigger after a hit judged as magic; with entries of different judged sides this SHALL be decided hit by hit.

#### Scenario: A physical-judged true strike can miss

- **GIVEN** a strike of `PhysicalDamage` with damage type `True` and a hit roll that fails
- **WHEN** the hit is resolved
- **THEN** the part is reported as missed with damage 0

#### Scenario: A magic-judged physical strike always hits

- **GIVEN** a strike of `MagicDamage` with damage type `Physical` against a defender with evasion rating 100000
- **WHEN** the hit is resolved
- **THEN** no hit roll is made, the part hits and its critical check uses the magic critical rating

#### Scenario: A stat source follows judgedAs

- **GIVEN** a strike of `Agility` with `judgedAs` `Physical`
- **WHEN** the hit is resolved
- **THEN** a hit roll is made and the critical check uses the physical critical rating


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Defense follows the damage type

A hit that lands SHALL be multiplied by the element multiplier as a part of a normal attack is, whatever its damage type. A hit of damage type `Physical` SHALL then be reduced by the defender's physical armor (less the caster's armor penetration) and by the defender's damage-reduction effects against physical damage, and SHALL NOT be checked for magic resistance. A hit of damage type `Magic` SHALL be reduced by the defender's magic armor (less the caster's armor penetration), SHALL be checked for magic resistance and halved when it triggers, and SHALL be reduced by the defender's damage-reduction effects against magic damage. A hit of damage type `True` SHALL NOT be changed by armor, magic resistance or damage-reduction effects. A hit that lands SHALL deal at least 1.

#### Scenario: Physical damage dealt as true damage

##### Example: against heavy armor

- **GIVEN** a strike of `PhysicalDamage` at 150% with damage type `True` that rolls 300, no element advantage, against a defender with physical armor 100000 and a 50% reduction of physical damage in force
- **WHEN** the hit lands
- **THEN** the defender loses 300 HP

#### Scenario: Physical damage dealt as magic damage

- **GIVEN** a strike of `PhysicalDamage` with damage type `Magic` against a defender with physical armor 100000 and magic armor 0
- **WHEN** the hit lands
- **THEN** the damage is not reduced by armor, a magic resistance check is made, and the hit is halved when the check triggers

#### Scenario: Magic damage dealt as physical damage

- **GIVEN** a strike of `MagicDamage` with damage type `Physical` against a defender with magic resistance rating 100000
- **WHEN** the hit lands
- **THEN** it is reduced by physical armor and no magic resistance check is made


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Effect text describes the strike

The effect summary of a level with strikes SHALL list, before its other effects, one line describing them. The phrase of one entry SHALL be `造成 <percent>% <source name>` when the damage type is the side of a damage source, `造成 <percent>% <source name>的<type name>` when a damage source is dealt as another type, and `造成<stat name> <percent>% 的<type name>` for a base stat source, where the source names are `物理傷害` and `魔法傷害`, the stat names are `力量`, `智力`, `敏捷` and `精神`, and the type names are `物理傷害`, `魔法傷害` and `真實傷害`. An entry with more than one hit SHALL begin `造成 <hits> 次 ` instead of `造成 ` (a base stat source then reads `造成 <hits> 次<stat name> <percent>% 的<type name>`). With more than one entry the line SHALL be the phrases in order, the second and later ones prefixed with `再`, joined by `，`. The judged side SHALL NOT be written. Percentages SHALL be written without trailing zeros.

#### Scenario: Strike lines

##### Example: one line per level

| Strikes | Line |
| --- | --- |
| `PhysicalDamage`, 150%, 1 hit, `Physical` | `造成 150% 物理傷害` |
| `PhysicalDamage`, 150%, 1 hit, `True` | `造成 150% 物理傷害的真實傷害` |
| `MagicDamage`, 150%, 1 hit, `Physical` | `造成 150% 魔法傷害的物理傷害` |
| `Spirit`, 200%, 1 hit, `Magic`, judged as magic | `造成精神 200% 的魔法傷害` |
| `PhysicalDamage`, 80%, 3 hits, `Physical` | `造成 3 次 80% 物理傷害` |
| `Spirit`, 200%, 2 hits, `Magic` | `造成 2 次精神 200% 的魔法傷害` |
| `PhysicalDamage` 80% 2 hits `Physical`, then `PhysicalDamage` 200% 1 hit `True` | `造成 2 次 80% 物理傷害，再造成 200% 物理傷害的真實傷害` |


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: A level with a strike needs no effect

The strikes of a level SHALL count as an effect of that level. The rule that every level has at least one effect SHALL therefore be met by a level that has strikes and an empty `effects` list, and the rule that a skill whose effects are all restores does not activate while the resources it restores are full SHALL NOT hold back a level that has strikes, because its strikes are not a restore: such a level SHALL activate under its other conditions and deliver its strikes. The effect summary of a level with strikes and no other effects SHALL be the strike line alone. The same rules SHALL apply to monster skills and to the admin draft checks.

#### Scenario: A level with only strikes loads and strikes

- **WHEN** an Attack skill whose every level has `strikes` and an empty `effects` list is loaded, and its conditions hold in battle
- **THEN** content loading succeeds, and the action delivers the strikes with no normal attack

##### Example: strikes only

- **GIVEN** an Attack skill whose level 1 has `strikes` [{ source PhysicalDamage, percent 150, damageType True }] and `effects` []
- **WHEN** it activates for an attacker at full HP and SP
- **THEN** the action has one attack event with one part of damageType True, and the level's effect summary is `造成 150% 物理傷害的真實傷害`

#### Scenario: Strikes with a restore still strike at full health

- **WHEN** a level has strikes and one effect that restores HP, and the caster's HP is full
- **THEN** the skill activates and the strikes are delivered

#### Scenario: A level without strikes still needs an effect

- **WHEN** a skill level has neither strikes nor any effect
- **THEN** content loading fails with a `GameContentException` that names the skill and the level

<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Strike entries can carry adjustments

An entry of a level's `strikes` list SHALL accept an optional `modifiers` list. Each modifier SHALL have a `kind` and the fields of its kind, and MAY have `chance`, an integer from 1 to 100. An omitted `modifiers` and an empty list SHALL mean the same. Content loading SHALL fail with a `GameContentException` that names the skill and the level when a modifier breaks a rule of the table or of the list below it.

| `kind` | Fields | Allowed values |
| --- | --- | --- |
| `DamageMultiplier` | `percent` | greater than 0, at most 10000, decimals allowed |
| `HitRate` | `amount` | −100 to 100, not 0, decimals allowed |
| `CriticalChance` | `amount` | −100 to 100, not 0, decimals allowed |
| `AlwaysHit` | none | |
| `AlwaysCritical` | none | |
| `IgnoreArmor` | `percent` | 1 to 100, decimals allowed |

- A `kind` SHALL appear at most once in one entry.
- `HitRate` and `AlwaysHit` SHALL NOT be on an entry whose judged side is magic.
- `IgnoreArmor` SHALL NOT be on an entry whose damage type is `True`.
- An unknown `kind`, a missing or out-of-range field, a field of another kind, an unknown key and a `null` element SHALL be rejected.

#### Scenario: Modifiers are loaded in order

- **GIVEN** an entry `PhysicalDamage` 200% `Physical` with `modifiers` `AlwaysCritical` and then `DamageMultiplier` 150 with `chance` 50
- **WHEN** the content is loaded
- **THEN** the entry has those two modifiers in that order, the second with chance 50 and the first with none

#### Scenario: An entry without modifiers

- **WHEN** an entry has no `modifiers` key, or `"modifiers": []`
- **THEN** it loads with no modifiers

#### Scenario: Rejected modifiers

- **WHEN** the content holds an attack skill whose level 2 has the entry in the left column
- **THEN** loading fails and the message names the skill and level 2

##### Example: rejected entries

| Entry | Why |
| --- | --- |
| `modifiers` `[{ "kind": "Pierce" }]` | unknown kind |
| `DamageMultiplier` with `percent` 0 | percent must be greater than 0 |
| `DamageMultiplier` with `percent` 10001 | percent is at most 10000 |
| `DamageMultiplier` without `percent` | the field is required |
| `HitRate` with `amount` 0 | an amount of 0 changes nothing |
| `HitRate` with `amount` 101 | amount is at most 100 |
| `CriticalChance` with `amount` −101 | amount is at least −100 |
| `IgnoreArmor` with `percent` 0 | percent is at least 1 |
| `IgnoreArmor` with `percent` 101 | percent is at most 100 |
| `AlwaysHit` with `amount` 5 | a field of another kind |
| `AlwaysCritical` with `chance` 0 | chance is 1 to 100 |
| `AlwaysCritical` with `chance` 101 | chance is 1 to 100 |
| `AlwaysCritical` twice | a kind appears once |
| source `MagicDamage` with `HitRate` −10 | a magic-judged hit always lands |
| source `Spirit`, `judgedAs` `Magic`, with `AlwaysHit` | a magic-judged hit always lands |
| damage type `True` with `IgnoreArmor` 50 | true damage is not reduced by armor |
| `modifiers` `[null]` | null element |
| `{ "kind": "HitRate", "amont": -10 }` | unknown key |

#### Scenario: Accepted modifiers

##### Example: accepted entries

| Entry | Result |
| --- | --- |
| source `Strength`, `judgedAs` `Physical`, with `HitRate` −100 | loads |
| `DamageMultiplier` 10000, `IgnoreArmor` 100, `CriticalChance` 100, `AlwaysHit`, `AlwaysCritical` with `chance` 100, all on one physical entry | loads |
| source `PhysicalDamage`, damage type `True`, with `AlwaysHit` | loads |


<!-- @trace
source: strike-adjustments-and-hit-effects
updated: 2026-12-11
code:
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/api/schema.ts
  - frontend/src/game/battleLog.ts
  - frontend/src/game/stageModel.ts
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
-->

---
### Requirement: Adjustments change the hits of their entry

Every hit of an entry SHALL be resolved with the modifiers of that entry and SHALL NOT be changed by the modifiers of another entry. Before a hit is resolved, each modifier of its entry that has a `chance` SHALL be rolled once, in list order, and SHALL apply to this hit only when the roll succeeds; a modifier without `chance` SHALL always apply and SHALL draw no random number. The rolls SHALL be drawn before the hit roll. A modifier that applies SHALL act as follows:

- `DamageMultiplier`: the minimum and the maximum of the hit (after the entry's `percent`) SHALL each be multiplied by `percent` ÷ 100 and rounded half away from zero. Bonus damage SHALL NOT be multiplied.
- `HitRate`: `amount` SHALL be added to the percentage points of the hit chance, which SHALL still be limited to 10–100.
- `CriticalChance`: `amount` SHALL be added to the percentage points of the critical chance, which SHALL still be limited to 100.
- `AlwaysHit`: the hit SHALL land and no hit roll SHALL be drawn.
- `AlwaysCritical`: the hit, when it lands, SHALL be critical whatever the cap and the defender's critical resistance, and no critical roll SHALL be drawn.
- `IgnoreArmor`: when the defender's armor of the kind the damage type is reduced by is greater than 0, it SHALL be multiplied by (1 − `percent` ÷ 100) and rounded half away from zero before armor penetration is subtracted; an armor of 0 or less SHALL be unchanged.

A strike list in which no entry has modifiers SHALL be resolved exactly as before this requirement existed, drawing the same random numbers.

#### Scenario: A damage multiplier scales the range

- **GIVEN** a caster with physical damage 100 to 200 and an entry `PhysicalDamage` 80% with `DamageMultiplier` 150
- **WHEN** a hit is not critical
- **THEN** it is rolled between 120 and 240

#### Scenario: A modifier with a chance is rolled per hit

- **GIVEN** an entry of 2 hits with `DamageMultiplier` 150 and `chance` 50, and rolls where the first chance roll succeeds and the second fails
- **WHEN** the two hits are resolved
- **THEN** the first hit uses the multiplied range and the second the plain range
- **AND** each hit drew its chance roll before its hit roll

#### Scenario: Hit rate points

##### Example: hit chance of a physical-judged hit

| Chance without the modifier | `HitRate` amount | Chance of the hit |
| --- | --- | --- |
| 90 | −10 | 80 |
| 90 | −100 | 10 |
| 95 | 10 | 100 |

#### Scenario: Critical chance points

##### Example: critical chance of a hit

| Chance without the modifier | `CriticalChance` amount | Chance of the hit |
| --- | --- | --- |
| 26.4 | 10 | 36.4 |
| 70 | 10 | 80 |
| 95 | 10 | 100 |
| 26.4 | −100 | 0 |

#### Scenario: Always hit and always critical draw no roll

- **GIVEN** a physical-judged entry with `AlwaysHit` and `AlwaysCritical`, against a defender the caster would hit 10% of the time
- **WHEN** a hit is resolved
- **THEN** it lands and is critical
- **AND** the random numbers drawn are those of a hit without a hit roll and without a critical roll

#### Scenario: Always critical on a hit that misses

- **GIVEN** a physical-judged entry with `AlwaysCritical` and a hit roll that fails
- **WHEN** the hit is resolved
- **THEN** it misses and deals 0

#### Scenario: Ignoring armor

##### Example: the armor the hit is reduced by

| Defender's armor of that kind | `IgnoreArmor` percent | Armor used, before penetration |
| --- | --- | --- |
| 100 | 30 | 70 |
| 100 | 100 | 0 |
| 15 | 50 | 8 |
| 0 | 50 | 0 |
| −50 | 50 | −50 |

#### Scenario: Modifiers stay on their own entry

- **GIVEN** a list of two entries, the first with `AlwaysCritical`, the second without modifiers
- **WHEN** the action is resolved
- **THEN** the hits of the first entry are critical and the hits of the second roll their critical chance as usual

#### Scenario: A list without modifiers is unchanged

- **GIVEN** the strike list `PhysicalDamage` 80% 2 hits then `PhysicalDamage` 200% `True`, with no modifiers, and a fixed sequence of random numbers
- **WHEN** the action is resolved
- **THEN** the attack events and the random numbers drawn are the same as before this requirement existed


<!-- @trace
source: critical-curve-and-both-strikes
updated: 2026-12-13
code:
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/render/portraitFigure.ts
  - backend/content/monsters.json
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/skills/SkillVo.ts
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - admin/src/content/monsters/MonsterListPage.tsx
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - admin/src/content/shared/parse.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - admin/src/content/world/PlaceListPage.tsx
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: Strike entries can carry effects on hit

An entry of a level's `strikes` list SHALL accept an optional `onHit` list of effects. Each element SHALL be an effect of any kind allowed in a level's `effects` except `MultiHit`, written with the same fields, and SHALL NOT have `when`. An omitted `onHit` and an empty list SHALL mean the same. Content loading SHALL apply to each element the checks it applies to an effect of a level, and SHALL fail with a `GameContentException` that names the skill and the level for a `MultiHit`, a `when`, a `null` element or an effect that fails those checks.

The effects of an entry's `onHit` SHALL be triggered once per activation, by the first hit of that entry that lands; later hits of the entry SHALL NOT trigger them again, and an entry of which no hit lands SHALL NOT trigger them. A hit lands when it hits, whether it was resolved against the player or against the player's pet. The trigger SHALL happen right after the attack event of that hit and before any after-hit skill of that hit, also when that hit defeats the defender.

When triggered, each effect SHALL come into force at once: an effect with its own chance SHALL be rolled then, `Silence` SHALL be rolled then, and effects resolved once (`Restore`, `PercentDamage`, `ReduceSkillPoints`) SHALL be resolved then; a `Restore` by percentage of damage SHALL use the damage of the triggering hit. Effects in force SHALL count for the later hits of the same action. An `onHit` effect of a monster's entry that acts on the opponent SHALL fall on the target of the triggering hit, which is the monster's target of that round, the player or the player's pet, and on that one only (capability `pet-combat`): for the later hits of the action it SHALL count for those resolved against the same target, and SHALL NOT count for the hits resolved against the player after the pet fell.

#### Scenario: The first hit breaks armor for the later hits

- **GIVEN** an entry of 3 hits whose `onHit` lowers the opponent's physical armor by 20% for 3 rounds, an opponent with physical armor 100, and all three hits landing
- **WHEN** the action is resolved
- **THEN** the first hit is reduced by armor 100 and the second and third by armor 80

#### Scenario: Only the first landing hit triggers

- **GIVEN** an entry of 3 hits whose `onHit` restores 10 HP, a caster missing 100 HP, the first hit missing and the other two landing
- **WHEN** the action is resolved
- **THEN** the caster is restored 10 HP once, at the time of the second hit

#### Scenario: No hit lands

- **GIVEN** an entry whose `onHit` stuns the opponent, and every hit of the entry missing
- **WHEN** the action is resolved
- **THEN** the stun is not in force

#### Scenario: Armor broken on the pet does not count for a hit on the player

- **GIVEN** a monster's entry of 3 hits whose `onHit` lowers the opponent's physical armor by 20% for 3 rounds, a pet that acts this round and a player with physical armor 100 each, the first hit landing on the pet and the second bringing the pet to 0 HP
- **WHEN** the action is resolved
- **THEN** the first hit is reduced by armor 100, the second by armor 80, and the third is resolved against the player and reduced by armor 100

#### Scenario: Each entry triggers its own effects

- **GIVEN** a list of two entries, each with an `onHit`, the hit of the first missing and the hit of the second landing
- **WHEN** the action is resolved
- **THEN** only the effects of the second entry are in force

#### Scenario: A hit on the pet triggers

- **GIVEN** a monster's entry with an `onHit` and a hit that is resolved against the player's pet and lands
- **WHEN** the action is resolved
- **THEN** the effects are triggered by that hit

#### Scenario: Restore by damage uses the triggering hit

- **GIVEN** an entry whose `onHit` restores HP by 50% of damage, a caster missing 1000 HP, and a first landing hit of 300 damage
- **WHEN** the hit is resolved
- **THEN** the caster is restored 150 HP

#### Scenario: Rejected effects on hit

##### Example: rejected entries

| `onHit` | Why |
| --- | --- |
| `[{ "kind": "MultiHit", "attackKind": "Physical", "hits": 2, "rounds": 1 }]` | not allowed on hit |
| a `StatChange` with `"when": "AnyStrikeHit"` | `when` belongs to a level's effects |
| a `StatChange` with none of `percent`, `amount` and `scaling` | the effect's own check |
| `[null]` | null element |


<!-- @trace
source: pet-battle-revamp
updated: 2026-12-15
code:
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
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
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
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
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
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
  - frontend/src/test/honourContent.ts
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
### Requirement: Level effects can wait for the strikes

An effect in the `effects` list of a level that has strikes SHALL accept an optional `when`: `AnyStrikeHit`, `AllStrikesHit` or `AnyStrikeCritical`. An effect without `when` SHALL behave as before this requirement existed. Content loading SHALL fail with a `GameContentException` that names the skill and the level for any other value of `when`, and for a `when` on a level without strikes.

An effect with `when` SHALL NOT be in force during the action that activates its skill: it SHALL NOT be rolled, resolved or counted at activation and SHALL NOT change any hit of that action. After the last hit thrown in that action — also when the action stopped because the defender fell — its condition SHALL be decided: `AnyStrikeHit` holds when at least one hit of the action landed; `AllStrikesHit` holds when every hit of the level's list was thrown and landed; `AnyStrikeCritical` holds when at least one hit of the action landed as a critical hit. When the condition holds the effect SHALL come into force as an `onHit` effect does when triggered; a `Restore` by percentage of damage SHALL use the sum of the damage of the hits that landed in the action. When it does not hold the effect SHALL do nothing. In a level with `strikeDelayRounds` the condition SHALL instead be decided after the last delayed hit thrown, from the delayed hits (「A level's strikes can be delayed」).

#### Scenario: A buff after every hit landed

- **GIVEN** a level with strikes of 2 hits and a `StatChange` on the caster, physical damage +50% for 3 rounds, `when` `AllStrikesHit`

##### Example: outcomes

| Hits | Buff after the action |
| --- | --- |
| both land | in force |
| first lands, second misses | not in force |
| first defeats the defender | not in force |

#### Scenario: Any hit is enough

- **GIVEN** a level with strikes of 3 hits and a `StatChange` on the opponent with `when` `AnyStrikeHit`, the first two hits missing and the third landing
- **WHEN** the action is resolved
- **THEN** the effect is in force after the third hit

#### Scenario: A critical hit is needed

- **GIVEN** a level with strikes of 2 hits and a `StatChange` on the caster with `when` `AnyStrikeCritical`

##### Example: outcomes

| Hits | Effect after the action |
| --- | --- |
| first lands without a critical, second lands as a critical | in force |
| both land without a critical | not in force |
| both miss | not in force |

#### Scenario: No hit lands

- **GIVEN** a level with strikes of 2 hits and a `StatChange` on the opponent with `when` `AnyStrikeHit`, both hits missing
- **WHEN** the action is resolved
- **THEN** the effect is not in force and its chance is not rolled

#### Scenario: The effect's own chance is rolled after the hits

- **GIVEN** a level with one strike and a `StatChange` on the caster with `chance` 50 and `when` `AnyStrikeHit`, the hit landing and the chance roll succeeding
- **WHEN** the action is resolved
- **THEN** the effect is in force, and its chance roll was drawn after the hit was resolved

#### Scenario: The waiting effect does not count for its own action

- **GIVEN** a level with strikes of 2 hits and a `StatChange` on the caster, physical damage +50%, `when` `AnyStrikeHit`
- **WHEN** the two hits are resolved
- **THEN** both use the caster's damage without the +50%

#### Scenario: Restore by damage uses the whole action

- **GIVEN** a level with strikes of 3 hits and a `Restore` of HP by 10% of damage with `when` `AnyStrikeHit`, a caster missing 1000 HP, and hits of 200, miss and 300
- **WHEN** the action is resolved
- **THEN** the caster is restored 50 HP after the third hit

#### Scenario: Rejected timings

##### Example: rejected levels

| Level | Why |
| --- | --- |
| an effect with `"when": "OnCast"` | unknown value |
| an effect with `"when": "AfterStrikes"` | unknown value |
| a level without strikes with an effect `"when": "AllStrikesHit"` | there are no strikes to wait for |
| a support skill with an effect `"when": "AnyStrikeHit"` | there are no strikes to wait for |


<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: Triggered effects last their rounds

An effect that comes into force from an entry's `onHit` or from a level effect with `when` SHALL last for its `rounds`, counted as for an effect of a support skill activated in the current round (rounds 0 and 1 both last to the end of the current round). It SHALL NOT end when the action ends, even when it acts on the caster, and the load check that limits an attack skill's effects on the caster to rounds 0 or 1 SHALL NOT apply to it. A skill SHALL NOT activate again while it would still be lasting: the rounds a level lasts SHALL be the largest rounds among its `effects` (with or without `when`) and the `onHit` effects of its entries, whether or not they were triggered, and at least 1. A layered damage over time in an `onHit` list (capability `skill-effects`, "Damage over time can build up in layers") SHALL NOT be counted among them: it keeps its own rounds on the combatant it afflicts and SHALL NOT keep its skill lasting.

#### Scenario: A buff from an attack skill outlives the action

- **GIVEN** a level with one strike and a `StatChange` on the caster, physical damage +50% for 3 rounds, `when` `AnyStrikeHit`, activated in round 1 by the side that acts first, its hit landing
- **WHEN** the battle goes on
- **THEN** the caster's attacks of rounds 2 and 3 have the +50% and its attack of round 4 does not

#### Scenario: An armor break lasts its rounds

- **GIVEN** an entry whose `onHit` lowers the opponent's physical armor by 20% for 2 rounds, triggered in round 1
- **WHEN** the battle goes on
- **THEN** the opponent's armor is lowered in rounds 1 and 2 and back in round 3

#### Scenario: A lasting attack skill loads

- **WHEN** an attack skill has a level effect on the caster with rounds 3 and `when` `AnyStrikeHit`, and an entry whose `onHit` has a `DamageReduction` with rounds 2
- **THEN** it loads

#### Scenario: Not activated again while lasting

- **GIVEN** an attack skill with cooldown 1 whose entry has an `onHit` effect of 3 rounds, activated in round 1 with every hit missing
- **WHEN** rounds 2 and 3 come
- **THEN** the skill is not activated in rounds 2 and 3 and can be activated in round 4

#### Scenario: A layered damage over time is not counted

##### Example: when the skill can activate again

| Level, activated in round 1 | Next round it can activate |
| --- | --- |
| cooldown 1, one entry whose `onHit` is a layered `DamageOverTime` of 4 rounds | 3 |
| cooldown 1, one entry whose `onHit` is a `DamageOverTime` of 4 rounds without `layers` | 5 |
| cooldown 1, one entry whose `onHit` has a layered `DamageOverTime` of 4 rounds and a `StatChange` on the opponent of 3 rounds | 4 |

- **WHEN** the battle goes on after the activation of a row
- **THEN** the skill is not activated before the round of the row and can be activated in it


<!-- @trace
source: tier-two-hexer
updated: 2026-12-21
code:
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/content/missions.json
  - frontend/src/ui/character/JobChangedPopup.tsx
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/db/dml/V000000040__remove_old_poison_skill.sql
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPremiseTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/render/contentAssets.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/LayeredDamageOverTimeTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsBesideOthersTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - README.md
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SkillActivationChanceTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/jobPages.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DamageOverTimeBoostTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/HexerPartsForMonstersTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/game/battleLog.ts
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - frontend/src/ui/character/JobRowButton.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - tools/content-sheet/src/cli.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/test/skillTestPage.tsx
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/api/skillData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: Triggered effects resolved at once are reported as skill events

When effects that come into force from an `onHit` or from a level effect with `when` restore HP or SP, damage the opponent or reduce the opponent's SP by an amount greater than 0, the battle SHALL record one skill event for that trigger, of the activated skill, at the time of the triggering hit (for `when`, of the last hit thrown) and taking no time of its own, with no costs and with `triggered` true. A trigger whose amounts are all 0 SHALL record no event. The skill event of the game API SHALL carry `triggered`, a boolean that is false for every other skill event.

#### Scenario: A heal on hit is reported

- **GIVEN** an entry whose `onHit` restores 150 HP to a caster missing 1000 HP, triggered by a hit at 12.5 seconds
- **WHEN** the events of the battle are read
- **THEN** after the attack event of that hit there is a skill event of the skill at 12.5 seconds with heal 150, costs 0 and `triggered` true

#### Scenario: Nothing to restore

- **GIVEN** an entry whose `onHit` restores HP to a caster at full HP
- **WHEN** the hit lands
- **THEN** no skill event is recorded for the trigger

#### Scenario: Activation events are not triggered

- **WHEN** a skill is activated
- **THEN** the skill event of its activation has `triggered` false


<!-- @trace
source: strike-adjustments-and-hit-effects
updated: 2026-12-11
code:
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/api/schema.ts
  - frontend/src/game/battleLog.ts
  - frontend/src/game/stageModel.ts
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
-->

---
### Requirement: Effect text describes adjustments and triggered effects

The strike line of the effect summary SHALL write the modifiers of an entry after that entry's phrase, inside full-width parentheses, in list order, joined by `、`: `傷害 ×<percent ÷ 100>`, `命中率 <signed amount>%`, `暴擊率 <signed amount>%`, `必定命中`, `必定暴擊`, `無視 <percent>% 護甲` (`無視護甲` when the percent is 100); a modifier with a chance SHALL be followed by `（機率 <chance>%）`. Numbers SHALL be written without trailing zeros and signed amounts as the summary writes other signed values. An entry without modifiers SHALL be written as before.

The summary SHALL then list, after the strike line and before the level's other effects, one part per `onHit` effect in entry order and list order: the effect's usual text prefixed with `命中後 ` when the list has one entry and with `第 <n> 筆命中後 ` (n counted from 1) when it has more. A level effect with `when` SHALL be written in its usual place as its usual text prefixed with `任一下命中後 ` (`AnyStrikeHit`) or `全部命中後 ` (`AllStrikesHit`).

#### Scenario: Lines with adjustments

##### Example: strike lines

| Strikes | Line |
| --- | --- |
| `PhysicalDamage` 150% with `AlwaysCritical` | `造成 150% 物理傷害（必定暴擊）` |
| `PhysicalDamage` 80% 2 hits with `HitRate` −10 | `造成 2 次 80% 物理傷害（命中率 -10%）` |
| `MagicDamage` 100% with `DamageMultiplier` 150 chance 50 | `造成 100% 魔法傷害（傷害 ×1.5（機率 50%））` |
| `PhysicalDamage` 100% with `IgnoreArmor` 30 and `CriticalChance` 10 | `造成 100% 物理傷害（無視 30% 護甲、暴擊率 +10%）` |
| `PhysicalDamage` 100% with `IgnoreArmor` 100 and `AlwaysHit` | `造成 100% 物理傷害（無視護甲、必定命中）` |
| `PhysicalDamage` 80% 2 hits with `HitRate` −10, then `PhysicalDamage` 200% with `AlwaysCritical` | `造成 2 次 80% 物理傷害（命中率 -10%），再造成 200% 物理傷害（必定暴擊）` |

#### Scenario: Effects on hit and waiting effects

- **GIVEN** a level whose only entry is `PhysicalDamage` 100% with an `onHit` `StatChange` on the opponent, physical armor −20% for 3 rounds, and whose effects are a `StatChange` on the caster, physical damage +50% for 3 rounds with `chance` 50 and `when` `AllStrikesHit`
- **WHEN** the summary is generated
- **THEN** its effect parts are, in order, `造成 100% 物理傷害`, `命中後 對手物理護甲 -20%，3 回合` and `全部命中後 自己物理傷害 +50%（機率 50%），3 回合`, the last two built from the text the summary already writes for those effects

#### Scenario: Effects on hit of several entries

- **GIVEN** a list of two entries where only the second has an `onHit` effect
- **WHEN** the summary is generated
- **THEN** that effect's part begins with `第 2 筆命中後 `

<!-- @trace
source: strike-adjustments-and-hit-effects
updated: 2026-12-11
code:
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/battleEvents.ts
  - admin/src/api/schema.ts
  - frontend/src/game/battleLog.ts
  - frontend/src/game/stageModel.ts
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
-->

---
### Requirement: An effect can keep the skill off cooldown

An effect of kind `ResetCooldown` SHALL be allowed only in the `effects` list of a level that has strikes and a cooldown of 1 or more, and SHALL have a `when`; it SHALL have no other field than `kind` and `when`. When its `when` holds after the action, the cooldown that the activation started SHALL be cleared, so that the skill can be chosen at its caster's next action; when it does not hold, the cooldown SHALL count as usual. In a level with `strikeDelayRounds` its `when` SHALL instead be decided at the landing of the delayed strikes, not after the action of the activation (「A level's strikes can be delayed」). Content loading SHALL fail with a `GameContentException` that names the skill and the level when a `ResetCooldown` has no `when`, is in an `onHit` list, is in a level without strikes, has `rounds`, `chance`, `trigger` or `whileHitPointsBelow`, or is in a level where another effect, in `effects` or in an `onHit` list, has `rounds` of 2 or more (such a skill would stay lasting and could not be chosen again anyway).

#### Scenario: A critical hit keeps the skill ready

- **GIVEN** an attack skill with cooldown 4, strikes of 2 hits and `ResetCooldown` with `when` `AnyStrikeCritical`, activated in round 1

##### Example: when the skill can be chosen again

| Hits in round 1 | Next round in which it can be chosen |
| --- | --- |
| one lands as a critical hit | 2 |
| both land without a critical hit | 6 |
| both miss | 6 |


<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: Damage can grow with the skill points spent

A strike entry SHALL accept an adjustment of kind `DamagePerSkillPointSpent` with `percent` (a number greater than 0) and no `chance`. The damage of each hit of that entry SHALL be multiplied by 1 + S × `percent` ÷ 100, where S is the sum of the amounts of the `SkillPoints` costs computed for this activation; S SHALL be the computed amount also when the costs were not deducted because of `FreeSkillPoints`, and SHALL be 0 when the skill has no `SkillPoints` cost, as when a weapon carries it. The multiplier SHALL combine with other `DamageMultiplier` adjustments by multiplication. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `percent` is not greater than 0 or the adjustment has `chance` or `amount`.

#### Scenario: The hit grows with the cost

##### Example: magic damage 200 to 200, percent 1.4, cost 10% of the current SP with a maximum of 50

| SP at activation | SP spent | Multiplier | Damage before defense |
| --- | --- | --- | --- |
| 430 | 43 | 1.602 | 320 |
| 800 | 50 | 1.7 | 340 |
| 15 | 2 | 1.028 | 206 |

#### Scenario: A weapon's copy has nothing to spend

- **WHEN** the skill is activated as a weapon's skill, which has no SP cost
- **THEN** the multiplier is 1


<!-- @trace
source: tier-one-job-skills
updated: 2026-12-12
code:
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/ui/character/SkillsPage.tsx
  - tools/assets/src/process.ts
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - frontend/src/assets/character/skill-disc-active.webp
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/game/skills.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - docs/art/README.md
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/content/job-skills.json
  - docs/art/prompts/demo/SkillIcons.md
  - frontend/src/api/adventureData.ts
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/assets/character/skill-disc-passive.webp
  - frontend/src/ui/Mastery.css
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/api/schema.ts
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/ui/adventure/AdventureStatus.css
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - frontend/src/ui/character/JobPages.css
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/ui/stage/screenImages.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/content/skills.json
  - frontend/src/game/battleEvents.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/battleLog.ts
tests:
  - frontend/src/game/skills.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/api/adventureData.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - tools/content-sheet/src/cli.test.ts
-->

---
### Requirement: Skills can follow the caster's normal attack

A skill SHALL accept the timing `AfterNormalAttackHit`. Such a skill SHALL have the role `Support` and strikes at every level. It SHALL be tried right after a normal attack of its caster lands and leaves the defender standing: a hit of an attack skill SHALL count as a normal attack only when its strike entry has `countsAsNormalAttack` true (see 「A strike entry can count as a normal attack」), a hit thrown by a skill of this timing SHALL NOT count as a normal attack, and a normal attack of the caster's pet SHALL count for the pet's own skills of this timing and not for the caster's. A skill without conditions SHALL always activate; a skill with conditions SHALL follow the activation rules of a skill with timing `AfterHit`. On activation a skill event of the skill with `triggered` true and `triggerKind` `FollowUp` SHALL be recorded at the time of the normal attack, and the hits of its strikes SHALL be thrown at once as hits of a skill's strikes are: each with its own hit and critical rolls, its entry's adjustments and `onHit` effects, and the level's effects with `when`. These hits SHALL try the caster's skills of timing `AfterHit` and `AfterMagicHit` as other hits do. An entry of source `NormalAttack` SHALL compute each hit as the caster's normal attack is computed, with the damage before defense multiplied by `percent` ÷ 100.

#### Scenario: One extra hit after a normal attack that lands

- **GIVEN** a caster whose normal attack is physical with physical damage 100 to 100, and an always-on skill of timing `AfterNormalAttackHit` with one strike of source `NormalAttack` at 20%
- **WHEN** the caster's normal attack lands and the extra hit lands without a critical
- **THEN** a skill event with `triggerKind` `FollowUp` follows the attack event, and then an attack event of 20 physical damage before defense

#### Scenario: A miss starts nothing

- **WHEN** the caster's normal attack misses
- **THEN** the skill is not tried and no random number is used for it

#### Scenario: The extra hit rolls for itself

- **WHEN** the caster's normal attack lands as a critical hit and the extra hit's own critical roll fails
- **THEN** the extra hit is not critical

#### Scenario: An attack skill is not followed

- **WHEN** the caster's action is an attack skill whose strike entries do not have `countsAsNormalAttack` true and its hits land
- **THEN** the skill is not tried

#### Scenario: The extra hit is not followed again

- **WHEN** the extra hit lands
- **THEN** no further extra hit is thrown in that action

#### Scenario: A stun from the extra hit

- **GIVEN** the strike has the `onHit` effect `Stun` with chance 50 for 1 round, the caster acts first and the extra hit lands
- **WHEN** the opponent comes to act in the same round
- **THEN** the opponent's stun roll is made at 50% before its action, as for any `Stun` effect in force


<!-- @trace
source: tier-two-fighter
updated: 2026-12-20
code:
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - README.md
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/content/skills.json
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/content/monster-skills.json
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/content/monsters.json
  - backend/balance-baseline/report.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/missions.json
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
tests:
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/skills.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: A two-sided entry deals physical and magic damage in one hit

A hit of an entry whose source is `BothDamage` SHALL be one attack event with two parts, the physical part first and the magic part second, whatever the caster's normal attack is. The physical part's minimum and maximum before defense SHALL be the caster's physical damage minimum and maximum × `physicalPercent` ÷ 100, and the magic part's SHALL be the caster's magic damage minimum and maximum × `magicPercent` ÷ 100, each rounded half away from zero; a side the caster has no damage for SHALL be computed from 0. Everything else about the hit — the hit roll of the physical part and the magic part always landing, each part's own critical roll and critical damage, element, bonus damage, armor, magic resistance, the entry's adjustments, its `onHit` effects, the level's effects with `when`, and the skills of timing `AfterHit` and `AfterMagicHit` it tries — SHALL be as for a hit of source `NormalAttack` thrown by a caster whose normal attack strikes both sides. The `DamageMultiplier` and `DamagePerSkillPointSpent` adjustments SHALL multiply both parts. The rule SHALL be the same for the player, for monsters and for skills carried by weapons.

#### Scenario: One hit carries both parts

##### Example: a two-sided hit

- **GIVEN** a caster whose normal attack is physical only, with physical damage 100 to 200 and magic damage 50 to 100, and an attack skill whose level has `"strikes": [{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }]`
- **WHEN** the skill activates and its hit lands on a defender with no armor
- **THEN** the action has one attack event with a physical part rolled from 90 to 180 and a magic part rolled from 60 to 120

#### Scenario: The physical part can miss while the magic part lands

- **WHEN** the hit roll of a two-sided hit fails
- **THEN** the physical part deals no damage, the magic part still lands and is rolled for its own critical, and the hit counts as landed for the level's effects with `when`

#### Scenario: Several hits each carry both parts

- **WHEN** an entry of source `BothDamage` has `hits` 2
- **THEN** the action has two attack events, each with a physical part and a magic part, and the hits of the level count as 2


<!-- @trace
source: critical-curve-and-both-strikes
updated: 2026-12-13
code:
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/render/portraitFigure.ts
  - backend/content/monsters.json
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/skills/SkillVo.ts
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - admin/src/content/monsters/MonsterListPage.tsx
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - admin/src/content/shared/parse.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - admin/src/content/world/PlaceListPage.tsx
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: Effect text describes a two-sided entry

In the line that describes the strikes of a level, the phrase of an entry whose source is `BothDamage` SHALL be `造成 <physicalPercent>% 物理傷害與 <magicPercent>% 魔法傷害`, beginning `造成 <hits> 次 ` instead of `造成 ` when the entry has more than one hit. Percentages SHALL be written without trailing zeros, and the phrase SHALL be joined with other entries as the other phrases are.

#### Scenario: Text of a two-sided entry

##### Example: two-sided phrases

| Entry | Phrase |
| --- | --- |
| `{ "source": "BothDamage", "physicalPercent": 90, "magicPercent": 120 }` | `造成 90% 物理傷害與 120% 魔法傷害` |
| `{ "source": "BothDamage", "physicalPercent": 62.5, "magicPercent": 40, "hits": 2 }` | `造成 2 次 62.5% 物理傷害與 40% 魔法傷害` |

- **WHEN** the effect summary of a level whose only entry is the entry of a row is produced
- **THEN** its strike line is the phrase of the row

<!-- @trace
source: critical-curve-and-both-strikes
updated: 2026-12-13
code:
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - frontend/src/render/portraitFigure.ts
  - backend/content/monsters.json
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/shared/DropList.tsx
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - frontend/src/game/world.ts
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - admin/src/content/skills/SkillVo.ts
  - admin/src/content/monsters/MonsterFormModal.tsx
  - admin/src/content/encounters/testData.ts
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - frontend/src/api/worldData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/World/WorldService.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - admin/src/content/monsters/MonsterListPage.tsx
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - admin/src/content/shared/parse.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - admin/src/content/encounters/EncounterVo.ts
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - admin/src/content/world/PlaceListPage.tsx
tests:
  - frontend/src/ui/bag/BagScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/test/fixtures.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/worldData.test.ts
  - frontend/src/render/portraitFigure.test.ts
  - admin/src/content/world/WorldPages.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: A strike entry can wait for the earlier entries

An entry of a level's `strikes` list SHALL accept an optional `when` whose value is `AllPreviousStrikesHit` or `AllPreviousStrikesCritical`. An entry with `AllPreviousStrikesHit` SHALL be thrown only when every hit of every earlier entry thrown in the same activation landed. An entry with `AllPreviousStrikesCritical` SHALL be thrown only when every hit of every earlier entry thrown in the same activation landed as a critical hit; a hit of two parts SHALL count as a critical hit when at least one part that landed is a critical. Otherwise the entry SHALL be skipped: no hit roll, no miss, no event. A skipped entry SHALL NOT count as a miss, and it SHALL keep a level effect's `AllStrikesHit` from holding: `AllStrikesHit` holds only when every hit of the level's list was thrown and landed (「Level effects can wait for the strikes」), whichever value skipped the entry; `AnyStrikeHit` and `AnyStrikeCritical` SHALL be decided on the hits that were thrown. Content loading SHALL fail with a `GameContentException` that names the skill and the level for any other value and for a `when` on the first entry. The strike line of the effect summary SHALL write an entry with `AllPreviousStrikesHit` as `全部命中後再造成 <its usual phrase>` and an entry with `AllPreviousStrikesCritical` as `全部暴擊後再造成 <its usual phrase>`. Both values SHALL behave the same in a monster's skill and in the skill a pet carries.

#### Scenario: Thrown or skipped

##### Example: two entries of 1 hit, then a third with `when`

| First | Second | Third |
| --- | --- | --- |
| hit | hit | thrown |
| hit | miss | skipped |
| miss | hit | skipped |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the third entry is thrown or skipped as in the row

#### Scenario: AllStrikesHit with an entry skipped after a miss

- **GIVEN** a level with two entries, the second with `when` `AllPreviousStrikesHit`, and a level effect with `when` `AllStrikesHit`
- **WHEN** the first entry misses
- **THEN** the second is skipped and the level effect does not come into force
- **AND** when the first and the second both land, the level effect comes into force

#### Scenario: Load check

- **WHEN** the first entry of a level has `when` `AllPreviousStrikesHit`
- **THEN** loading throws a `GameContentException` that names the skill and the level

#### Scenario: Summary line

- **WHEN** the summary is generated for entries `PhysicalDamage` 150% 1 hit, `PhysicalDamage` 150% 1 hit, and `PhysicalDamage` 75% 1 hit with `when` `AllPreviousStrikesHit`
- **THEN** the strike line is `造成 150% 物理傷害，再造成 150% 物理傷害，全部命中後再造成 75% 物理傷害`

#### Scenario: Thrown or skipped by critical hits

##### Example: an entry of 4 hits, then a second entry with `when` `AllPreviousStrikesCritical`

| The four hits | Second entry |
| --- | --- |
| all four land as critical hits | thrown |
| three land as critical hits, one lands without a critical | skipped |
| three land as critical hits, one misses | skipped |
| none is a critical hit | skipped |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the second entry is thrown or skipped as in the row, and a skipped entry draws no random number and records no event

#### Scenario: An entry skipped for want of critical hits keeps AllStrikesHit from holding

- **GIVEN** a level whose first entry has 4 hits and whose second entry has `when` `AllPreviousStrikesCritical`, and a level effect with `when` `AllStrikesHit`

##### Example: the four hits all land

| The four hits | Second entry | Level effect with `AllStrikesHit` |
| --- | --- | --- |
| all four are critical, and the fifth hit lands | thrown | comes into force |
| all four are critical, and the fifth hit misses | thrown | does not come into force |
| three are critical, one lands without a critical | skipped | does not come into force |

- **WHEN** the skill is activated with the outcomes of a row
- **THEN** the second entry and the level effect are as in the row, and a level effect with `when` `AnyStrikeHit` comes into force in every row

#### Scenario: A two-sided hit counts with one critical part

- **GIVEN** a level whose first entry is of source `BothDamage` with 1 hit and whose second entry has `when` `AllPreviousStrikesCritical`
- **WHEN** the physical part lands without a critical and the magic part lands as a critical
- **THEN** the second entry is thrown

#### Scenario: Summary line for the critical condition

- **WHEN** the summary is generated for entries `MagicDamage` 75% of 4 hits and `MagicDamage` 75% of 1 hit with `when` `AllPreviousStrikesCritical`
- **THEN** the strike line is `造成 4 次 75% 魔法傷害，全部暴擊後再造成 75% 魔法傷害`

#### Scenario: A monster's entry waits for critical hits

- **GIVEN** a monster whose attack skill has an entry of 2 hits and a second entry with `when` `AllPreviousStrikesCritical`
- **WHEN** both hits land on the player as critical hits
- **THEN** the second entry is thrown at the player


<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: A damage adjustment can depend on the opponent's HP

A `DamageMultiplier` modifier SHALL accept an optional `opponentHitPointsBelow`, a number from 1 to 99. Such a modifier SHALL apply to a hit only when, just before that hit is resolved, the opposing combatant's HP × 100 is below `opponentHitPointsBelow` × its maximum HP; each hit of an entry with several hits SHALL be judged on its own. For a monster's hit the opposing combatant SHALL be the one the hit is aimed at: the pet's HP SHALL be read when the hit is aimed at the pet (capability `pet-combat`). The modifier SHALL behave the same in a monster's skill. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `opponentHitPointsBelow` is below 1 or above 99, is on a modifier of another kind, or is on a modifier that also has `chance`. The strike line of the effect summary SHALL write such a modifier as `對手 HP 低於 <value>% 時傷害 ×<percent ÷ 100>`.

#### Scenario: The multiplier counts only below the threshold

- **GIVEN** a caster with physical damage 100 to 100 whose skill has one entry `PhysicalDamage` 200% `Physical` with `DamageMultiplier` 130 and `opponentHitPointsBelow` 30, and the hit lands without a critical

##### Example: damage before armor

| Opponent HP / maximum HP | Damage |
| --- | --- |
| 300 / 1000 | 200 |
| 299 / 1000 | 260 |
| 1000 / 1000 | 200 |

- **WHEN** the skill is activated against the opponent of a row
- **THEN** the hit's damage before armor is the value of the row

#### Scenario: Each hit is judged on its own

- **GIVEN** the same caster with an entry `PhysicalDamage` 100% `Physical` of 2 hits with `DamageMultiplier` 150 and `opponentHitPointsBelow` 50, an opponent with armor 0, maximum HP 1000 and 550 HP, and both hits land without a critical
- **WHEN** the skill is activated
- **THEN** the first hit deals 100 and the second 150

#### Scenario: Placements that are refused

##### Example: modifiers

| Modifier | Result |
| --- | --- |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 0 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 100 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 30 and `chance` 50 | refused |
| `IgnoreArmor` 30 with `opponentHitPointsBelow` 30 | refused |
| `DamageMultiplier` 130 with `opponentHitPointsBelow` 30 | loads |

- **WHEN** the content is loaded with the modifier of a row
- **THEN** the result is as the row says

#### Scenario: The strike line names the condition

- **WHEN** the summary is generated for an entry `PhysicalDamage` 210% with `AlwaysCritical` and `DamageMultiplier` 130 with `opponentHitPointsBelow` 30
- **THEN** the strike line is `造成 210% 物理傷害（必定暴擊、對手 HP 低於 30% 時傷害 ×1.3）`

<!-- @trace
source: pet-battle-revamp
updated: 2026-12-15
code:
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - backend/db/ddl/V000000039__drop_pet_ability_columns.sql
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/ContentRecordBody.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureRun.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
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
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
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
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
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
  - frontend/src/test/honourContent.ts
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
### Requirement: A damage adjustment can depend on the two sides' HP shares

A `DamageMultiplier` modifier SHALL accept an optional `opponentHitPointsShareAboveOwn`, whose only accepted value is true. Such a modifier SHALL apply to a hit only when, just before that hit is resolved, the opposing combatant's HP × the caster's maximum HP is greater than the caster's HP × the opposing combatant's maximum HP; equal shares SHALL NOT count. Each hit of an entry with several hits SHALL be judged on its own. The two combatants that are read SHALL be the one that throws the hit and the one the hit is aimed at, as `opponentHitPointsBelow` reads its opponent: for a monster's hit the opposing combatant SHALL be the monster's target of that hit, so the pet's HP and maximum HP SHALL be read when the hit is aimed at the pet (capability `pet-combat`); in a pet's skill the caster SHALL be the pet and the opposing combatant the monster, and the hero's HP SHALL NOT be read. The modifier SHALL behave the same in a monster's skill and in a pet's skill. Content loading SHALL fail with a `GameContentException` that names the skill and the level when `opponentHitPointsShareAboveOwn` is false, is on a modifier of another kind, or is on a modifier that also has `chance` or `opponentHitPointsBelow`. The strike line of the effect summary SHALL write such a modifier as `對手 HP 比例高於自己時傷害 ×<percent ÷ 100>`.

#### Scenario: The multiplier counts only against a healthier opponent

- **GIVEN** a caster with magic damage 100 to 100, maximum HP 1000 and 400 HP, whose skill has one entry `MagicDamage` 200% `Magic` with `DamageMultiplier` 125 and `opponentHitPointsShareAboveOwn` true, and the hit is not a critical

##### Example: damage before armor

| Opponent HP / maximum HP | Damage |
| --- | --- |
| 4000 / 10000 | 200 |
| 4001 / 10000 | 250 |
| 300 / 1000 | 200 |
| 1000 / 1000 | 250 |

- **WHEN** the skill is activated against the opponent of a row
- **THEN** the hit's damage before armor is the value of the row

#### Scenario: Each hit is judged on its own

- **GIVEN** a caster with physical damage 100 to 100 at 500 of 1000 HP, an entry `PhysicalDamage` 100% `Physical` of 2 hits with `DamageMultiplier` 150 and `opponentHitPointsShareAboveOwn` true, an opponent with armor 0, maximum HP 1000 and 600 HP, and both hits land without a critical
- **WHEN** the skill is activated
- **THEN** the first hit deals 150 and the second, against an opponent at 450 HP, deals 100

#### Scenario: A monster's skill uses the same rule

- **GIVEN** a monster at 500 of 1000 HP whose skill entry has `DamageMultiplier` 150 with `opponentHitPointsShareAboveOwn` true, and a character at 600 of 1000 HP
- **WHEN** the monster's skill hits the character
- **THEN** the multiplier applies to that hit

#### Scenario: A monster's hit reads the combatant it is aimed at

- **GIVEN** a monster at 500 of 1000 HP whose skill entry has `DamageMultiplier` 150 with `opponentHitPointsShareAboveOwn` true, a hero at 300 of 1000 HP and a pet on the field at 1000 of 1000 HP

##### Example: the monster's target of the round

| Target | The multiplier |
| --- | --- |
| the pet | applies |
| the hero | does not apply |

- **WHEN** the monster's skill hits the target of a row
- **THEN** the multiplier is as the row says

#### Scenario: A pet's skill compares the pet with the monster

- **GIVEN** a pet at 300 of 1000 HP whose skill entry has `DamageMultiplier` 150 with `opponentHitPointsShareAboveOwn` true, a hero at 900 of 1000 HP and a monster at 490 of 1000 HP
- **WHEN** the pet's skill hits the monster
- **THEN** the multiplier applies to that hit

#### Scenario: Placements that are refused

##### Example: modifiers

| Modifier | Result |
| --- | --- |
| `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` false | refused |
| `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` true and `chance` 50 | refused |
| `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` true and `opponentHitPointsBelow` 30 | refused |
| `IgnoreArmor` 30 with `opponentHitPointsShareAboveOwn` true | refused |
| `DamageMultiplier` 125 with `opponentHitPointsShareAboveOwn` true | loads |

- **WHEN** the content is loaded with the modifier of a row
- **THEN** the result is as the row says

#### Scenario: The strike line names the condition

- **WHEN** the summary is generated for an entry `MagicDamage` 170% `Magic` with `DamageMultiplier` 125 and `opponentHitPointsShareAboveOwn` true
- **THEN** the strike line is `造成 170% 魔法傷害（對手 HP 比例高於自己時傷害 ×1.25）`

<!-- @trace
source: tier-two-priest
updated: 2026-12-18
code:
  - frontend/src/ui/character/testing.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/content/monster-skills.json
  - admin/src/content/skills/SkillVo.ts
  - backend/content/missions.json
  - admin/src/content/skills/SkillStrikeFields.tsx
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - frontend/src/api/schema.ts
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/content/monsters.json
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/content/skills.json
  - backend/balance-baseline/report.json
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/battleEvents.ts
  - README.md
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - admin/src/api/schema.ts
  - admin/src/content/skills/skillEffectRows.ts
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
-->

---
### Requirement: A level's strikes can be delayed

A level that has strikes SHALL accept an optional `strikeDelayRounds`, an integer from 1 to 10. A level without the field SHALL behave as before this requirement existed.

When a level with `strikeDelayRounds` N is activated in round R, the skill event SHALL be recorded, the costs paid and the cooldown started as for any attack skill, and the strikes SHALL NOT be thrown in that action: as an exception to 「A strike replaces the normal attack of that action」, the action SHALL go on as the action of an attack skill whose level has no strikes, so the caster makes the attack of its normal attack, and the level's effects without `when` SHALL come into force at the activation as those of a level without strikes do. That attack belongs to an action in which an attack skill activated: as with any attack skill whose level has no strikes, its hits SHALL NOT count as a normal attack — no skill of timing `AfterNormalAttackHit` is tried and no effect with `trigger` `NormalAttackHit` comes into force — and no other attack skill SHALL be tried in that action. The caster SHALL act as usual in the rounds that follow.

While the strikes of an activation are waiting to land, the same skill SHALL NOT activate again: when it is tried it SHALL be skipped as a skill on cooldown is — no condition checked, no random number drawn, no cost paid — and the next attack skill SHALL be tried.

The strikes SHALL be thrown at the beginning of round R + N, in step 2 of the round order (capability `battle-turn-flow`) after the restores over rounds and before the countdown of step 3: the player's pending strikes first, then the pet's, then the monster's; pending strikes of several skills of one combatant SHALL be thrown in the order the skills were activated. Every entry and every hit SHALL be resolved as a hit of a skill's strike is resolved in an action — source, judged side, hit and critical, adjustments, `when` of an entry, defense, magic resistance, `DamageReduction`, `DamageCap`, `onHit` effects, skills that follow a magic hit, `stacking`, `extension`, `Reflect`, `Execute`, `Endure` and the `Rescue` check after each hit (capability `skill-effects`, 「Restoring once when HP falls low」) — with the values both combatants have at that moment. Because the landing comes before the countdown, an effect of either side whose last round was round R + N − 1 SHALL still apply to the delayed hits and SHALL NOT apply to the hits made later in round R + N. A `DamagePerSkillPointSpent` adjustment SHALL use the SP paid at the activation. The battle SHALL end at once when the player or the monster is brought to 0 HP, also when a `Reflect` brings the caster to 0 HP. A pet brought to 0 HP by a monster's delayed strikes SHALL leave the fight without ending the battle, as it does under damage over time, and the hits not yet thrown SHALL be thrown at the player.

The delayed strikes are not an action: they SHALL be thrown also when the caster is stunned or silenced at that moment, SHALL NOT count as a normal attack, SHALL NOT be followed by a skill that follows a normal attack, and a `GuaranteedStrike` in force SHALL neither apply to them nor be used up by them.

As an exception to 「Level effects can wait for the strikes」 and 「An effect can keep the skill off cooldown」, the level's effects with `when` — `ResetCooldown` and `ShortenCooldown` included — SHALL be decided after the last delayed hit thrown, not after the action of the activation, and a `Restore` by percentage of damage SHALL use the sum of the damage of the delayed hits that landed. An effect that comes into force at the landing, from an `onHit` list or from a `when`, SHALL last for its `rounds` counted from the round of the landing, as 「Triggered effects last their rounds」 counts them from the current round. From the landing on, the level SHALL count as lasting as a level activated in the round of the landing does (the largest `rounds` among its effects with `when` and its `onHit` effects, whether or not they were triggered, and at least 1), so the skill SHALL NOT activate again in the round of the landing.

The player's and the pet's delayed strikes SHALL be thrown at the monster. A monster's delayed strikes SHALL be thrown at the combatant that was its target in the round of the activation; when that was the pet and the pet has left the fight, they SHALL be thrown at the player. A pet that leaves the fight SHALL lose its pending strikes. Pending strikes SHALL be dropped when the battle ends before they are due.

The landing SHALL be recorded as a skill event of the skill with `triggered` true and `triggerKind` `Delayed`, followed by one attack event for each hit thrown, and SHALL take one action of battle time.

Content loading SHALL fail with a `GameContentException` that names the skill and the level when `strikeDelayRounds` is below 1 or above 10, is on a level without strikes, is on a skill whose timing is `AfterNormalAttackHit`, or is greater than the level's cooldown. Content loading SHALL accept a `ResetCooldown` or a `ShortenCooldown` effect in a level with `strikeDelayRounds`. Saving a draft in the admin and the admin's effect preview SHALL apply the same checks. The strike line of the effect summary SHALL begin with `<N> 回合後` for such a level.

#### Scenario: The strikes land two rounds later

- **GIVEN** a player with magic damage 100 to 100 whose attack skill has `Chance` 100, cooldown 10, `strikeDelayRounds` 2 and one entry `MagicDamage` 400% `Magic`, and a monster with magic armor 0 that survives
- **WHEN** rounds 1 to 3 run and the delayed hit is neither critical nor resisted
- **THEN** round 1 has the skill event of the activation followed by the player's attack, round 2 has the player's normal attack and no event of the skill, and round 3 has, right after the round event and before any potion, a skill event with `triggerKind` `Delayed` followed by an attack event of 400 damage, and later the player's normal attack

#### Scenario: The attack of the activation is not a normal attack

- **GIVEN** a player with an always-on skill of timing `AfterNormalAttackHit` and an attack skill with `strikeDelayRounds` 2 and `Chance` 100 in slot 1, and a second attack skill with `Chance` 100 in slot 2
- **WHEN** the delayed skill activates in round 1 and the player's attack lands in rounds 1 and 2
- **THEN** round 1 has no skill event with `triggerKind` `FollowUp` and no event of the slot 2 skill, and round 2 has the slot 2 skill's event

#### Scenario: The same skill waits for its strikes to land

- **GIVEN** a player with an always-on `ReduceCooldown` `Attack` 5 on `NormalAttackHit` and one attack skill with `Chance` 100, cooldown 3 and `strikeDelayRounds` 3, activated in round 1, whose normal attack lands in round 2
- **WHEN** rounds 3 and 4 run
- **THEN** in round 3 the skill does not activate, pays no cost, and the player makes a normal attack; the strikes land at the beginning of round 4; and the skill activates again at the player's action of round 5

#### Scenario: Order at the beginning of the round

- **GIVEN** a player's damage over time and restore over rounds in force, and the player's delayed strikes due in this round
- **WHEN** the round begins
- **THEN** the damage-over-time skill event is recorded first, the restore's skill event second and the `Delayed` skill event third

#### Scenario: Two skills due in the same round

- **GIVEN** a player whose slot 1 attack skill with `strikeDelayRounds` 2 failed its `Chance` roll in round 1 and activated in round 2, and whose slot 2 attack skill with `strikeDelayRounds` 3 activated in round 1
- **WHEN** round 4 begins
- **THEN** the `Delayed` skill event of the slot 2 skill and its attack events are recorded before those of the slot 1 skill

#### Scenario: The landing can end the battle

- **GIVEN** a monster with 300 HP and the player's delayed hit of 400 after armor due in this round
- **WHEN** the round begins
- **THEN** the monster's defeat is recorded after the attack event and no later step of the round runs

#### Scenario: A reflection of the landing can fell the caster

- **GIVEN** a player at 50 HP with physical armor 0 whose delayed physical hit of 400 before armor is due in this round, and a monster with 1000 HP and a `Reflect` of 100 percent in force
- **WHEN** the round begins
- **THEN** the attack event is followed by the monster's `Reflected` skill event, the player's defeat is recorded and no later step of the round runs

#### Scenario: A monster's landing that fells the pet

- **GIVEN** a monster whose delayed strikes of 2 hits were activated while its target was the pet, and a pet that the first hit brings to 0 HP
- **WHEN** the round in which they are due begins
- **THEN** the pet's defeat is recorded, the battle goes on, the second hit is thrown at the player, and the later steps of the round run

#### Scenario: A delayed hit sets off the opponent's rescue

- **GIVEN** a monster with maximum HP 1000 at 300 HP holding an always-on `Rescue` below 25 percent that restores 40 percent with `uses` 1, and a player's delayed strikes of 2 hits of 100 after armor each due in this round
- **WHEN** the round begins
- **THEN** the first attack event leaves the monster at 200 HP, the monster's `Rescued` skill event with heal 400 follows it, and the second attack event leaves the monster at 500 HP

#### Scenario: A battle that ends first drops the strikes

- **GIVEN** a player who activated the skill in round 1 and defeats the monster in round 2
- **WHEN** the next battle starts
- **THEN** no `Delayed` skill event is recorded in either battle

#### Scenario: A stunned or silenced caster's strikes still land

##### Example: the caster's state in the round the strikes are due

| State | Delayed strikes |
| --- | --- |
| stunned in that round | thrown |
| silenced in that round | thrown |
| neither | thrown |

- **WHEN** the round of a row begins
- **THEN** the strikes are thrown as the row says

#### Scenario: A guaranteed strike is neither applied nor used up

- **GIVEN** a player holding an always-on `GuaranteedStrike` with both values true, whose delayed hit judged as physical is due in round 3, against a monster the player's physical hits would always miss, and the monster's physical hit missed the player in round 2 after the player's action
- **WHEN** round 3 runs
- **THEN** the delayed hit misses, and the player's normal attack of round 3 lands as a critical

#### Scenario: No skill follows a delayed hit

- **GIVEN** a player with an always-on skill of timing `AfterNormalAttackHit` whose delayed hit lands at the beginning of round 3
- **WHEN** round 3 begins
- **THEN** no skill event with `triggerKind` `FollowUp` is recorded before the player's action of round 3

#### Scenario: Effects that wait are decided at the landing

- **GIVEN** a level with `strikeDelayRounds` 2, one entry and a `StatChange` on the opponent's physical armor of −20 percent with `rounds` 2 and `when` `AnyStrikeHit`, activated in round 1
- **WHEN** the delayed hit lands in round 3
- **THEN** the effect is not in force in rounds 1 and 2, is in force for the hits made later in round 3 and for those of round 4, and is not in force in round 5

#### Scenario: An effect on hit of a delayed entry

- **GIVEN** a level with `strikeDelayRounds` 2 and one entry of 2 hits whose `onHit` lowers the opponent's magic armor by 20 percent with `rounds` 1, activated in round 1
- **WHEN** both delayed hits land in round 3
- **THEN** the second delayed hit and the caster's attack of round 3 are computed against the lowered armor, and the caster's attack of round 4 is not

#### Scenario: The values of the landing round are used

- **GIVEN** a player with magic damage 100 to 100 who activates a level with `strikeDelayRounds` 2 and one entry `MagicDamage` 400% in round 1, and a support skill that raises the caster's magic damage by 50% for 3 rounds whose `Chance` roll fails in round 1 and passes in round 2
- **WHEN** the delayed hit lands in round 3 without a critical
- **THEN** its damage before armor is 600

#### Scenario: An effect in its last round still counts at the landing

- **GIVEN** a monster whose `DamageReduction` of 50 percent with `rounds` 2 was activated in round 1, and a player whose delayed hit of 400 after armor is due in round 3
- **WHEN** round 3 runs
- **THEN** the delayed hit deals 200, and the player's hit later in round 3 is not reduced

#### Scenario: The SP paid at the activation is used

- **GIVEN** a player with magic damage 100 to 100 whose level costs 50 SP and has `strikeDelayRounds` 2 and one entry `MagicDamage` 100% with `DamagePerSkillPointSpent` 1, activated in round 1, and whose SP changes in round 2
- **WHEN** the delayed hit lands in round 3 without a critical
- **THEN** its damage before armor is 150

#### Scenario: The monster's target

##### Example: a monster's delayed strikes activated while its target was the pet

| The pet when the strikes are due | Thrown at |
| --- | --- |
| still in the fight | the pet |
| has left the fight | the player |

- **WHEN** the strikes are due
- **THEN** they are thrown at the combatant of the row

#### Scenario: A pet that falls loses its pending strikes

- **GIVEN** a pet whose carried skill has `strikeDelayRounds` 2, activated in round 1
- **WHEN** the pet falls in round 2
- **THEN** no `Delayed` skill event of the pet is recorded in round 3

#### Scenario: Load checks

##### Example: levels

| Level | Result |
| --- | --- |
| strikes, cooldown 10, `strikeDelayRounds` 2 | loads |
| strikes, cooldown 2, `strikeDelayRounds` 2 | loads |
| strikes, cooldown 4, `strikeDelayRounds` 2 and `ResetCooldown` with `when` `AnyStrikeCritical` | loads |
| strikes, cooldown 1, `strikeDelayRounds` 2 | refused |
| strikes, `strikeDelayRounds` 0 | refused |
| strikes, `strikeDelayRounds` 11 | refused |
| no strikes, `strikeDelayRounds` 2 | refused |
| a skill with timing `AfterNormalAttackHit`, `strikeDelayRounds` 1 | refused |

- **WHEN** the content is loaded with the level of a row
- **THEN** the result is as the row says, and a refusal names the skill and the level

#### Scenario: Summary line

- **WHEN** the summary is generated for a level with `strikeDelayRounds` 2 and one entry `MagicDamage` 400% `Magic`
- **THEN** the strike line is `2 回合後造成 400% 魔法傷害`


<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: An effect can shorten the skill's cooldown

An effect of kind `ShortenCooldown` SHALL have `percent`, an integer from 1 to 99, and a `when`, and SHALL be allowed only in the `effects` list of a level that has strikes and a cooldown of 1 or more; it SHALL have no other field than `kind`, `percent` and `when`. The shortened cooldown SHALL be the level's cooldown × (100 − `percent`) ÷ 100, rounded half away from zero. When the effect's `when` holds after the hits it waits for — the hits of the action, or the delayed hits of a level with `strikeDelayRounds` — the remaining cooldown of the skill SHALL go down by the level's cooldown minus the shortened cooldown, not below 0, at which the skill is off cooldown. With no other change to its cooldown, a skill activated in round R SHALL therefore be able to activate again from round R + the shortened cooldown + 1. What a `ReduceCooldown` took off the remaining cooldown before, and what it takes off afterwards, SHALL be kept. When the `when` does not hold, the cooldown SHALL count as usual. When a level has several `ShortenCooldown` effects, each one whose `when` holds SHALL take its own amount off the remaining cooldown, one after another in the order of the `effects` list, so that their reductions add up. A `ResetCooldown` or a `ShortenCooldown` in a level with `strikeDelayRounds` SHALL be decided at the landing (「A level's strikes can be delayed」), and the skill SHALL NOT activate again in the round of the landing. The effect SHALL behave the same in a monster's skill and in the skill a pet carries.

Content loading SHALL fail with a `GameContentException` that names the skill and the level when a `ShortenCooldown` has no `when`, has a `percent` below 1 or above 99, is in an `onHit` list, is in a level without strikes or with cooldown 0, has `rounds`, `chance`, `trigger`, `whileHitPointsBelow`, `extension` or `openingRounds`, or is in a level that also has a `ResetCooldown`. Saving a draft in the admin and the admin's effect preview SHALL apply the same checks. The effect summary SHALL write it as `冷卻縮短 <percent>%` after the prefix of its `when`.

#### Scenario: A critical hit shortens the cooldown

##### Example: activated in round 1 with `ShortenCooldown` and `when` `AnyStrikeCritical`

| Cooldown | `percent` | `strikeDelayRounds` | The hit | Next round in which it can be chosen |
| --- | --- | --- | --- | --- |
| 4 | 50 | — | critical in round 1 | 4 |
| 4 | 50 | — | not critical | 6 |
| 5 | 50 | — | critical in round 1 | 5 |
| 10 | 50 | 2 | critical in round 3 | 7 |
| 10 | 50 | 2 | not critical in round 3 | 12 |
| 6 | 75 | 2 | critical in round 3 | 4 |

- **WHEN** the battle runs on from the activation of a row
- **THEN** the skill can be chosen again from the round of the row

#### Scenario: Other cooldown reductions are kept

- **GIVEN** a caster with an always-on `ReduceCooldown` `Attack` 1 on `NormalAttackHit` and an attack skill with `Chance` 100, cooldown 10, `strikeDelayRounds` 2 and `ShortenCooldown` 50 with `when` `AnyStrikeCritical`, activated in round 1, whose normal attack lands in every round from round 2 on

##### Example: next activation

| The hit that lands in round 3 | Round in which the skill activates again |
| --- | --- |
| critical | 5 |
| not critical | 7 |

- **WHEN** the battle runs on
- **THEN** the skill activates again in the round of the row

#### Scenario: A reset decided at the landing

- **GIVEN** an attack skill with `Chance` 100, cooldown 4, `strikeDelayRounds` 2 and `ResetCooldown` with `when` `AnyStrikeCritical`, activated in round 1

##### Example: next activation

| The hit that lands in round 3 | Round in which the skill activates again |
| --- | --- |
| critical | 4 |
| not critical | 6 |

- **WHEN** the battle runs on
- **THEN** the skill activates again in the round of the row

#### Scenario: Load checks

##### Example: placements

| Effect | Result |
| --- | --- |
| `ShortenCooldown` 50 with `when` `AnyStrikeCritical` in a level with strikes and cooldown 10 | loads |
| `ShortenCooldown` 50 with `when` `AnyStrikeCritical` in a level with strikes, cooldown 10 and `strikeDelayRounds` 2 | loads |
| `ShortenCooldown` 50 without `when` | refused |
| `ShortenCooldown` 0 with `when` `AnyStrikeHit` | refused |
| `ShortenCooldown` 100 with `when` `AnyStrikeHit` | refused |
| `ShortenCooldown` 50 in an `onHit` list | refused |
| `ShortenCooldown` 50 with `when` in a level without strikes | refused |
| `ShortenCooldown` 50 with `when` and `rounds` 2 | refused |
| `ShortenCooldown` 50 with `when` in a level that also has `ResetCooldown` | refused |

- **WHEN** the content is loaded with the effect of a row
- **THEN** the result is as the row says, and a refusal names the skill and the level

#### Scenario: Summary line

- **WHEN** the summary is generated for a level with `strikeDelayRounds` 2, one entry `MagicDamage` 400% `Magic` and `ShortenCooldown` 50 with `when` `AnyStrikeCritical`
- **THEN** the effect text is `2 回合後造成 400% 魔法傷害、任一下暴擊後 冷卻縮短 50%`

<!-- @trace
source: tier-two-mage
updated: 2026-12-19
code:
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - frontend/src/ui/character/testing.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/content/job-skills.json
  - frontend/src/game/jobTexts.ts
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/content/jobs.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - README.md
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/api/skillData.test.ts
-->

---
### Requirement: A strike entry can count as a normal attack

A strike entry SHALL accept an optional `countsAsNormalAttack`, true or false, taken as false when it is absent. A hit of an entry with `countsAsNormalAttack` true SHALL stay a hit of an attack skill in every respect — its source, percent, adjustments and `onHit` effects, the level's effects with `when`, the `extension` trigger `AttackSkillHit` and the `stacking` trigger `AttackHit` — and SHALL in addition count as a normal attack of its caster. Right after each hit of the entry that lands (a two-sided hit lands when either part lands) and before the next hit of the action, the caster's effects with the trigger `NormalAttackHit` SHALL come into force as they do after a normal attack that lands, and then, when the defender is still standing, the caster's skills of timing `AfterNormalAttackHit` SHALL be tried as they are after a normal attack that lands.

The hits thrown by such a follow-up skill SHALL be computed with the modifiers in force at that moment, which include the effects of the attack skill on its caster. They SHALL NOT count as hits of the attack skill: they SHALL NOT count for a later entry's `when` (`AllPreviousStrikesHit` or `AllPreviousStrikesCritical`), for the level's effects with `when`, or for an entry's `onHit` effects. When a follow-up leaves the hero or the monster at 0 HP, or leaves the attacker itself at 0 HP (a reflection of the follow-up hit can fell the attacker, and the attacker can be a pet), the remaining hits of the action SHALL NOT be thrown and no random number SHALL be used for them. When a follow-up of a monster leaves the pet at 0 HP, the fight goes on and the remaining hits of the action SHALL be aimed at the hero, as the remaining hits of a monster's strikes are when the pet falls (capability `pet-combat`). A `MultiHit` effect SHALL NOT change the number of hits of the entry; this rule is provisional until the interaction of `MultiHit` with such entries is decided (see the Open Questions of the design).

The flag SHALL behave the same in a monster's skill and in a pet's skill; the hits of a pet SHALL count for the pet's own effects and skills and not for its owner's. A follow-up entry of source `NormalAttack` thrown after a hit of a flagged entry SHALL use, for a character, the sides of the job's normal attack, and for a monster or a pet the side of the part of that hit that landed (the first part that landed when the hit has two), with no roll for the side. Content loading and the draft check SHALL fail, naming the skill and the level, when `countsAsNormalAttack` is neither true nor false, is true on an entry of a skill of timing `AfterNormalAttackHit`, or is true on an entry of a level with `strikeDelayRounds`: delayed strikes are not an action and never count as a normal attack (「A level's strikes can be delayed」). The strike line of the effect summary SHALL write `視為普通攻擊` first inside the parentheses of the entry, before its adjustments.

#### Scenario: Each hit that lands is followed

- **GIVEN** a caster whose normal attack is physical with physical damage 100 to 100, an always-on skill of timing `AfterNormalAttackHit` with one strike of source `NormalAttack` at 20%, and an attack skill with one entry of 3 hits of `PhysicalDamage` 50% `Physical` with `countsAsNormalAttack` true
- **WHEN** the attack skill is activated, every hit lands without a critical and the defender stays standing
- **THEN** after the skill event the events are, three times in a row: an attack event of 50 before defense, a skill event with `triggerKind` `FollowUp`, and an attack event of 20 before defense

#### Scenario: A hit that misses is not followed

- **GIVEN** the same caster and skills
- **WHEN** the second of the three hits misses
- **THEN** two skill events with `triggerKind` `FollowUp` are recorded, after the first and the third hit, and no random number is used for the follow-up skill after the second

#### Scenario: Only the flagged entry counts

- **GIVEN** the same caster with an attack skill of two entries of 1 hit each, the first without the flag and the second with `countsAsNormalAttack` true
- **WHEN** both hits land
- **THEN** one skill event with `triggerKind` `FollowUp` is recorded, after the second hit

#### Scenario: The follow-up hit starts nothing more

- **WHEN** a follow-up hit thrown after a hit of a flagged entry lands
- **THEN** no further follow-up skill is tried for it and no effect with the trigger `NormalAttackHit` comes into force for it

#### Scenario: The follow-up hits do not count for the skill's own conditions

- **GIVEN** an attack skill whose first entry is 2 hits with `countsAsNormalAttack` true and whose second entry has `when` `AllPreviousStrikesHit`, and a follow-up skill of the caster
- **WHEN** both hits of the first entry land and a follow-up hit thrown between them misses
- **THEN** the second entry is thrown

#### Scenario: A follow-up that fells the defender ends the action

- **GIVEN** an attack skill with one entry of 5 hits with `countsAsNormalAttack` true and a follow-up skill of the caster
- **WHEN** the follow-up hit after the second hit leaves the monster at 0 HP
- **THEN** the third, fourth and fifth hits are not thrown

#### Scenario: The follow-up hits do not count for a wait on criticals either

- **GIVEN** an attack skill whose first entry is 2 hits with `countsAsNormalAttack` true and whose second entry has `when` `AllPreviousStrikesCritical`, and a follow-up skill of the caster
- **WHEN** both hits of the first entry land as criticals and a follow-up hit thrown between them lands without a critical
- **THEN** the second entry is thrown

#### Scenario: The follow-up is thrown under the skill's own effects

- **GIVEN** a caster with hit rating 1000 whose attack skill has a `StatChange` on its own `HitRating` of −30 percent with `rounds` 1 and an entry with `countsAsNormalAttack` true, and a follow-up skill
- **WHEN** a hit of the entry lands and the follow-up hit is judged
- **THEN** the follow-up hit is judged with hit rating 700

#### Scenario: It is still a hit of an attack skill

- **GIVEN** a caster with a lasting effect that has `extension` with trigger `AttackSkillHit`, rounds 1 and maximum 2, in force
- **WHEN** a hit of an entry with `countsAsNormalAttack` true lands
- **THEN** the effect's remaining rounds go up by 1

#### Scenario: A monster's follow-up that fells the pet does not end the action

- **GIVEN** a monster whose target of the round is the pet, with an always-on skill of timing `AfterNormalAttackHit` and an attack skill with one entry of 3 hits with `countsAsNormalAttack` true
- **WHEN** the follow-up hit after the first hit leaves the pet at 0 HP
- **THEN** a pet-defeat event is recorded, and the second and third hits are thrown at the hero

#### Scenario: An attacker felled in its follow-up throws nothing more

- **GIVEN** a pet whose attack skill has one entry of 3 hits with `countsAsNormalAttack` true and which has an always-on skill of timing `AfterNormalAttackHit`, and a monster with a `Reflect` effect in force
- **WHEN** the reflection of the follow-up hit after the first hit leaves the pet at 0 HP
- **THEN** the second and third hits are not thrown and no random number is used for them

#### Scenario: A monster's follow-up uses the side that landed

- **GIVEN** a monster with an always-on skill of timing `AfterNormalAttackHit` whose strike has the source `NormalAttack`, and an attack skill with one entry of 1 hit of `PhysicalDamage` with `countsAsNormalAttack` true
- **WHEN** the hit lands on a defender that stays standing
- **THEN** the follow-up hit has one physical part, and no random number is used to choose its side

#### Scenario: The number of hits stays the entry's (provisional)

- **GIVEN** a caster with a `MultiHit` effect of 3 physical hits in force and an attack skill with one entry of 2 hits with `countsAsNormalAttack` true
- **WHEN** the attack skill is activated
- **THEN** 2 hits are thrown

#### Scenario: A monster's flagged hits are followed

- **GIVEN** a monster with an always-on skill of timing `AfterNormalAttackHit` and an attack skill with one entry of 2 hits with `countsAsNormalAttack` true
- **WHEN** the monster activates the attack skill and both hits land on a character that stays standing
- **THEN** two skill events of the monster with `triggerKind` `FollowUp` are recorded

#### Scenario: A pet's flagged hits count for the pet only

- **GIVEN** a pet whose attack skill has an entry with `countsAsNormalAttack` true, and an owner with an always-on skill of timing `AfterNormalAttackHit`
- **WHEN** the pet's hit lands
- **THEN** the owner's follow-up skill is not tried

#### Scenario: Where the flag is accepted

##### Example: entries

| Entry | Result |
| --- | --- |
| an entry of an attack skill with `countsAsNormalAttack` true | loads |
| an entry of an attack skill with `countsAsNormalAttack` false | loads, and behaves as an entry without the field |
| an entry of a skill of timing `AfterNormalAttackHit` with `countsAsNormalAttack` true | refused |
| an entry of a skill of timing `AfterNormalAttackHit` with `countsAsNormalAttack` false | loads |
| an entry of a level with `strikeDelayRounds` 2 with `countsAsNormalAttack` true | refused |
| an entry of a level with `strikeDelayRounds` 2 with `countsAsNormalAttack` false | loads |
| an entry with `countsAsNormalAttack` 1 | refused |

- **WHEN** the content is loaded with the entry of a row
- **THEN** the result is as the row says

#### Scenario: The strike line names the flag

##### Example: wording

| Entries | Strike line |
| --- | --- |
| 5 hits of `PhysicalDamage` 40% with `countsAsNormalAttack` true | `造成 5 次 40% 物理傷害（視為普通攻擊）` |
| 2 hits of `PhysicalDamage` 100% with `countsAsNormalAttack` true and `AlwaysHit` | `造成 2 次 100% 物理傷害（視為普通攻擊、必定命中）` |
| 5 hits of `PhysicalDamage` 64% and then 1 hit of 150% with `when` `AllPreviousStrikesHit`, both with `countsAsNormalAttack` true | `造成 5 次 64% 物理傷害（視為普通攻擊），全部命中後再造成 150% 物理傷害（視為普通攻擊）` |

- **WHEN** the summary is generated for the entries of a row
- **THEN** the strike line is the text of the row

<!-- @trace
source: tier-two-fighter
updated: 2026-12-20
code:
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - README.md
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/content/skills.json
  - admin/src/content/skills/SkillStrikeFields.tsx
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/content/monster-skills.json
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - backend/content/monsters.json
  - backend/balance-baseline/report.json
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/content/missions.json
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
tests:
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/skills.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/stageModel.test.ts
-->

---
### Requirement: Part of a hit can be true damage

A strike entry SHALL accept the adjustment `TrueDamageShare` with `percent`, a number from 1 to 100 with decimals allowed as for `IgnoreArmor`, and without `amount`, `chance` or `opponentHitPointsBelow`. For every part of every hit of the entry that lands, the part's damage before armor — after the critical, the element multiplier and bonus damage — SHALL be split: the true share is that damage × `percent` ÷ 100, rounded half away from zero, and the rest is the damage minus the true share. The rest SHALL pass the armor of the part's damage type (with armor ignoring and penetration), magic resistance and damage reduction as the whole part did before; the true share SHALL pass none of them. The part's damage SHALL be the two added together. A part whose damage before armor is 0 or less SHALL NOT be split: it SHALL be resolved exactly as without the adjustment, with the same damage and the same random numbers. When the damage before armor is above 0 and the rest is 0 — with `percent` 100, or when rounding leaves nothing — nothing SHALL be passed through armor (so the armor's minimum of 1 is not added), no magic resistance roll SHALL be made for the part, and the part's damage SHALL be the true share. When the rest is above 0, the part SHALL consume the same random numbers as without the adjustment. The adjustment SHALL NOT change the hit, critical and damage rolls of the part.

The part SHALL keep its damage type in the attack event, and the event SHALL have no new field. A `Reflect` SHALL use the part's whole damage before armor and its damage type as for any hit, and a `DamageCap` SHALL apply to the hit's total as for any hit. Content loading SHALL fail with a `GameContentException` that names the skill and the level when the adjustment has a `percent` outside 1 to 100, has `amount`, `chance` or `opponentHitPointsBelow`, appears twice in one entry, or is in an entry whose damage type is `True`. The adjustment SHALL work for a monster's and a pet's strike as for a player's.

The generated text of the entry SHALL describe the adjustment as `<percent>% 轉為真實傷害`.

#### Scenario: A share skips the armor

- **GIVEN** a strike of 200 physical damage before armor with `TrueDamageShare` 30, and a defender whose physical armor reduces a physical amount of 140 to 70, without damage reduction
- **WHEN** the hit lands
- **THEN** the part is 130: 70 through the armor and 60 true

#### Scenario: Damage reduction touches only the rest

- **GIVEN** the same strike and defender, the defender with a `DamageReduction` of 10 percent for physical damage
- **WHEN** the hit lands
- **THEN** the part is 123

#### Scenario: Each part of a two-sided hit is split on its own

- **GIVEN** a two-sided entry with `TrueDamageShare` 50 whose physical part is 100 and magic part is 60 before armor, and a defender with armor 0 on both sides whose magic resistance halves the magic part
- **WHEN** both parts land and the magic part is resisted
- **THEN** the physical part is 100 and the magic part is 45

#### Scenario: Nothing is left for the armor

##### Example: a defender whose physical armor reduces any physical amount to at least 1 and who would resist a magic part

| Part before armor | `percent` | True share | Rest | Part's damage | Magic resistance roll |
| --- | --- | --- | --- | --- | --- |
| physical 100 | 100 | 100 | 0 | 100 | — |
| magic 60 | 100 | 60 | 0 | 60 | not made |
| physical 1 | 50 | 1 | 0 | 1 | — |
| physical 1 | 30 | 0 | 1 | 1, the rest through the armor as before | — |
| magic 0 | 30 | not split | not split | as without the adjustment | made, as without the adjustment |
| magic 0 | 100 | not split | not split | as without the adjustment | made, as without the adjustment |
| physical 200 | 12.5 | 25 | 175 | 25 plus 175 through the armor | — |

- **WHEN** the part of a row lands
- **THEN** the shares and the damage are those of the row

#### Scenario: The event keeps the type

- **WHEN** a physical strike with `TrueDamageShare` 30 lands
- **THEN** the attack event has one part of damage type `Physical` with the added-up damage

#### Scenario: Load rules and text

##### Example: cases

| Adjustment | Result |
| --- | --- |
| `TrueDamageShare` with `percent` 30 | accepted, text `30% 轉為真實傷害` |
| `TrueDamageShare` with `percent` 100 | accepted |
| `TrueDamageShare` with `percent` 12.5 | accepted, text `12.5% 轉為真實傷害` |
| `TrueDamageShare` with `percent` 0 | refused |
| `TrueDamageShare` with `percent` 0.5 | refused |
| `TrueDamageShare` with `percent` 101 | refused |
| `TrueDamageShare` without `percent` | refused |
| `TrueDamageShare` with `chance` 50 | refused |
| `TrueDamageShare` with `amount` 10 | refused |
| `TrueDamageShare` with `opponentHitPointsBelow` 30 | refused |
| two `TrueDamageShare` in one entry | refused |
| `TrueDamageShare` in an entry with damage type `True` | refused |

- **WHEN** a skill with the adjustment of a row is loaded
- **THEN** the result is as in the row

#### Scenario: A monster's strike

- **GIVEN** a monster whose attack skill has a strike of 100 physical damage before armor with `TrueDamageShare` 100, and a player whose physical armor would reduce it
- **WHEN** the hit lands
- **THEN** the player takes 100

<!-- @trace
source: tier-two-elemental-swordsman
updated: 2026-12-21
code:
  - backend/EndlessBattle.Tests/Domain/Battle/StrikeWhenCriticalTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - admin/src/content/skills/SkillConditionCostFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleElementTests.cs
  - backend/EndlessBattle.Tests/Support/ElementRolls.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsForMonstersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/FighterExistingPartsTests.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleArmorSubstitutionTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterLandingTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/balance-baseline/report.json
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/FighterPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillPointsBelowConditionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/content/jobs.json
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - admin/src/content/shared/elements.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - README.md
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/TrueDamageShareTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ShortenCooldownTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/content/monsters.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDamageToSkillPointsTests.cs
  - backend/content/job-skills.json
  - backend/content/missions.json
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - frontend/src/api/schema.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPartsBesideOthersTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - frontend/src/ui/adventure/testing.ts
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
tests:
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - admin/src/content/skills/SkillConditionCost.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/game/battleEvents.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/skills.test.ts
-->