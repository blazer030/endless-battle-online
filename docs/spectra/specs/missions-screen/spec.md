# missions-screen Specification

## Purpose

Defines the mission board screen opened from the town's guild square: the cork notice board with a daily page and a regular page, the three mission slips in hand on the counter, the close-up mission sheet for accepting, abandoning and completing, Lise's feedback lines, and the loading, failure and empty states. It replaces the old tabbed screen's missions tab.

## Requirements

### Requirement: Enter and leave the missions screen

Clicking "任務板" at the town's guild square SHALL open the missions screen with a circular reveal from that sign's centre (0.55 seconds). The back button "公會前" SHALL close the screen with the reverse reveal to the same point and show the town at the guild square segment with the latest character. While the missions screen is shown, no request to `POST /api/adventure/advance` SHALL be sent.

#### Scenario: Open from the guild square

- **WHEN** the player clicks "任務板" at the guild square
- **THEN** the mission board opens and the old tabbed screen is not shown

#### Scenario: Back to the guild square

- **WHEN** the player presses "公會前" on the mission board
- **THEN** the town is shown at the guild square segment

#### Scenario: No adventure requests

- **WHEN** the player stays on the mission board and completes a mission
- **THEN** no request to `POST /api/adventure/advance` is sent

---
### Requirement: Notice board pages

The cork notice board SHALL have two pages, "每日委託" and "一般委託". Two title papers SHALL sit side by side at the board's top edge, "每日委託" on the left and "一般委託" on the right; the current page's paper SHALL be in front and the other page's paper behind it, dimmed and tilted. Clicking the paper behind SHALL switch to its page. A horizontal swipe of more than 40 px on the board SHALL also go to the next or previous page and SHALL NOT open a slip; there is no wrap-around. No text SHALL explain how to switch pages.

The paper behind SHALL show a red count when its page has missions the player can accept: for the daily page, the available daily missions (not completed today and not in hand); for the regular page, all available regular missions. A count of 0 SHALL NOT be shown, and the current page's paper SHALL NOT show a count.

Each time the missions screen is opened from the guild square, the board SHALL open on the daily page when the daily page lists at least one slip (available or completed today), and on the regular page otherwise. The page SHALL be chosen when the board first loads; while loading, the daily paper SHALL be in front and no count SHALL be shown.

Each slip on the board SHALL show the mission title without the "[每日]" prefix, the giver, "Lv N" and a kind label: "討伐" when the mission has kill targets, otherwise "寵物" when it asks for a pet, otherwise "交付".

#### Scenario: Swipe to the regular page

- **WHEN** the player swipes left by 60 px on the daily page
- **THEN** the regular page is shown and no mission sheet opens

#### Scenario: Click the paper behind

- **GIVEN** the daily page is shown
- **WHEN** the player clicks the "一般委託" paper
- **THEN** the regular page is shown and the "一般委託" paper is in front

#### Scenario: Opening page and counts

| Character | Board | Opens on | Count on the paper behind |
| --- | --- | --- | --- |
| Lv 20, no daily open | 7 available regular | regular | none (daily has 0) |
| Lv 150 | 3 daily available, 21 regular available | daily | 一般委託 21 |
| Lv 150, on the regular page | same | — | 每日委託 3 |
| Lv 150, every unlocked daily in hand | 21 regular available | regular | none |
| Lv 150, one daily completed today, the rest in hand | 21 regular available | daily | 一般委託 21 |

#### Scenario: Kind label and title

| Mission | Board slip |
| --- | --- |
| daily `[每日]討伐任務` | title 討伐任務, kind 討伐 |
| `mission-1` (delivers 蜘蛛絲) | title 製作漁網, kind 交付 |
| `mission-73` (asks for a pet) | kind 寵物 |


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
### Requirement: Daily page

The daily page SHALL list, in a 3-column grid without scrolling, every daily mission that is available or completed in the current period, ordered by level and then content order; daily missions in hand SHALL NOT be listed. A daily mission completed today SHALL stay in its place, faded, with a "完" stamp, and clicking it SHALL open its sheet in the completed view. A paper at the top right SHALL show the hours until the next reset as "N 小時後重置", where N is the remaining time rounded up to whole hours with a minimum of 1; it SHALL NOT be shown when the page lists no mission.

#### Scenario: Completed daily stays in place

- **GIVEN** a level-150 character with dailies of levels 50, 50, 150, 150 unlocked, one of the level-50 ones completed today and one level-150 one in hand
- **WHEN** the daily page is shown
- **THEN** it lists 3 slips in level order, the completed one faded with "完"

##### Example: Reset hours

| Now (Taipei) | Text |
| --- | --- |
| 09:00 | 24 小時後重置 |
| 08:10 | 1 小時後重置 |
| 21:30 | 12 小時後重置 |

---
### Requirement: Regular page and the completed pile

The regular page SHALL list every available regular mission in the board order and SHALL scroll vertically inside the cork when the slips do not fit. When the character has completed regular missions, a pile at the page's top right SHALL show their count with a "完" stamp; clicking it SHALL open the "完成的委託" list (title, giver, Lv; newest first, scrolling), and clicking an entry SHALL open that mission's sheet in the completed view, whose close button returns to the list.

#### Scenario: Many regular missions scroll

- **GIVEN** the board has 21 available regular missions
- **WHEN** the regular page is shown
- **THEN** all 21 slips are in the page and the page scrolls inside the cork

#### Scenario: Completed pile

- **GIVEN** the character has completed 30 regular missions
- **WHEN** the player opens the pile and then the first entry
- **THEN** the list shows 30 entries and the sheet shows the newest completed mission in the completed view; closing it shows the list again

---
### Requirement: Missions in hand

The counter SHALL show one slot per `activeLimit` from the board (3 today; 3 while the board is still loading) and a "進行中 N / activeLimit" paper. Each active mission SHALL be a slip in hand, in acceptance order, with its title (a red dot before daily missions), its first objective line and that objective's progress, "＋N 項" when there are more objectives, and a progress bar. Empty slots SHALL show an empty frame. When every objective is met the slip SHALL be stamped "可交" for a mission with a delivery or a pet, otherwise "達成"; a mission that only lacks its required skill level SHALL NOT be stamped. Clicking a slip SHALL open its sheet.

Objective progress SHALL be "progress / count" for a kill target, "owned / quantity" (owned capped at quantity) for a delivery item, "攜帶中" or "未攜帶" for a pet, and "目前 LvN" or "未學會" for a required skill. The progress bar SHALL be the sum of met amounts over the sum of needed amounts, counting each kill and delivery by its number and the pet and the skill as 1 each.

#### Scenario: Hand follows the server limit

- **GIVEN** a board with `activeLimit` 4 and 3 missions in hand
- **WHEN** the hand is shown
- **THEN** the counter has one empty slot, the paper reads "進行中 3 / 4", and an available mission's "接取" seal is enabled

#### Scenario: Several objectives

- **GIVEN** an active mission delivering 4 kinds of items, owning 2 / 3 of the first
- **WHEN** the hand is shown
- **THEN** its slip shows the first delivery with "2 / 3" and "＋3 項"

#### Scenario: Only the skill is missing

- **GIVEN** an active mission whose kills and deliveries are met but whose required skill is learned at Lv2 of Lv3
- **WHEN** the hand is shown
- **THEN** the slip has no stamp and the bar is below full

##### Example: Progress bar

| Objectives | Ratio |
| --- | --- |
| kill 3/3, kill 1/3 | 4/6 |
| deliver 2/3, pet not carried | 2/4 |
| kill 5/5, skill not met | 5/6 |

---
### Requirement: Mission sheet

Clicking a slip SHALL open the mission sheet over the board. The sheet SHALL show the title (without "[每日]"), "委託者　giver", the description, and for a mission not yet accepted its conditions joined by "・": "Lv N", "限 job", "限 男性／女性", "限 (birth)出身", "需先完成「title」". It SHALL list every objective: "擊敗 monster" with its place and "progress / count" (or "×count" before accepting), "交付 item" with the item's category placeholder and "owned / quantity" (or "×quantity"), "交付寵物 species" with "需攜帶" before accepting and "攜帶中／未攜帶" after, and "技能 skill LvN" with "目前 LvN／未學會"; unmet objectives of an accepted mission SHALL be marked. It SHALL list the rewards: "經驗 N", money with the coin icon, "item ×N" with the category placeholder, "技能 skill LvN", "寵物 species LvN". A daily mission's sheet SHALL show "每日委託・N 小時後重置". The content SHALL scroll inside the sheet while Lise's line and the action row stay fixed at the bottom. The close button SHALL return to the board (or to the completed list when opened from it).

#### Scenario: Sheet of an available mission

- **WHEN** the player opens `mission-1` from the regular page
- **THEN** the sheet shows 委託者　giver, "Lv 20", "交付 蜘蛛絲 ×1" with the material placeholder, "經驗 3,800" and "白色布料 ×1" with the material placeholder

#### Scenario: Sheet of an active mission with an unmet skill

- **GIVEN** a mission that requires a skill at Lv2 is active and that skill is learned at Lv1
- **WHEN** the player opens its slip
- **THEN** the sheet shows "技能 … Lv2" with "目前 Lv1", marked as unmet


<!-- @trace
source: tier-two-bard
updated: 2026-12-18
code:
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Tests/Domain/Battle/AlwaysOnRestoreOverTimeTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillPartRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetEffectOwnershipTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/content/skills.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/SilenceChanceBonusTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/content/encounters.json
  - admin/src/content/skills/SkillVo.ts
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RescueTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/OwnSideTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/BardPartsBothSidesTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PriestPartsBothSidesTests.cs
  - admin/src/api/schema.ts
  - README.md
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/content/missions.json
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CleanseTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WhileBuffedRestoreTests.cs
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/DirgePartsTests.cs
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - docs/art/prompts/demo/BattleGeminiToCodex.md
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - frontend/src/api/schema.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
tests:
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/game/stageModel.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/battlePlayback.test.ts
  - admin/src/content/skills/SkillConverter.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/skills.test.ts
-->

---
### Requirement: Accept, abandon and complete from the sheet

The sheet of an available mission SHALL have a red seal "接取"; with `activeLimit` missions in hand the seal SHALL be disabled with "手邊已有 (activeLimit) 張" beside it. The sheet of an active mission SHALL have "放棄" and a red seal "交付" (when the mission has a delivery or a pet) or "完成"; the seal SHALL be disabled until the mission is ready. "放棄" SHALL ask again with "確定放棄" and "取消". Sending an accept, abandon or complete SHALL use the shared waiting ink dots (see the `action-feedback` capability): the stage blocks every click at once and the ink dots appear when the answer takes longer than 0.45 seconds; the seal SHALL keep its look while waiting and SHALL NOT look pressed or blink. The result and Lise's line SHALL appear only after the waiting layer is removed.

After a successful accept, abandon or complete the sheet SHALL stay open and show the mission's new state from the returned board. After a completion the sheet SHALL show a "完" stamp, the giver's completion message when there is one, and "這次拿到": "獲得經驗 N" (with "、金錢 N" when money is given), "獲得 item ×N", "學會了 skill LvN" or "已經學會(skill)，這次沒有學到" when `skillGranted` is false, "獲得寵物 species LvN", and "升到 LvN" with the new character level when levels were gained. The returned character SHALL replace the screen's character. A completed mission opened from the daily page or the completed list SHALL show the "完" stamp, the giver's completion message when there is one, and the mission's rewards.

#### Scenario: Accept keeps the sheet open

- **WHEN** the player accepts `mission-1` from its sheet
- **THEN** the sheet stays open with "放棄" and a disabled "交付" seal, and the hand shows the mission

#### Scenario: Slow accept shows the waiting ink dots

- **WHEN** the player presses "接取" and the request has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, the seal is not drawn pressed, and Lise's line appears only after the answer arrives and the ink dots are removed

#### Scenario: Hand is full

- **GIVEN** 3 missions in hand
- **WHEN** the player opens an available mission
- **THEN** the "接取" seal is disabled with "手邊已有 3 張"

#### Scenario: Completing with a level up

- **GIVEN** a ready mission whose reward raises the character from Lv 49 to Lv 50
- **WHEN** the player presses "完成"
- **THEN** the sheet shows the "完" stamp, "獲得經驗 …" and "升到 Lv50", and the slip leaves the hand

#### Scenario: Completion without a message

- **WHEN** the player completes `mission-3`, whose completion message is empty
- **THEN** the sheet shows the rewards without a giver's line


<!-- @trace
source: screen-consistency
updated: 2026-12-04
code:
  - frontend/src/ui/companions/useKeeperPage.ts
  - frontend/src/ui/missions/MissionSheet.tsx
  - frontend/src/ui/companions/PenButton.tsx
  - frontend/src/ui/companions/StablePage.tsx
  - frontend/src/ui/character/JobPages.css
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/game/shop.ts
  - frontend/src/game/forgeScreen.ts
  - frontend/src/ui/missions/MissionsScreen.css
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/feedback/Popup.css
  - frontend/src/ui/honour/HonourSheet.tsx
  - frontend/src/ui/forge/MergeCard.tsx
  - frontend/src/ui/feedback/LoadingStatus.tsx
  - frontend/src/ui/missions/MissionsScreen.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/ui/feedback/LoadingStatus.css
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/feedback/reloadCharacter.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/shop/ShopInterior.css
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - frontend/src/ui/companions/HallPage.tsx
  - frontend/src/ui/companions/RenameField.tsx
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/game/companions.ts
  - frontend/src/ui/feedback/HiddenAlert.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/inventory.ts
  - frontend/src/game/forgeResults.ts
  - frontend/src/game/inn.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/companions/KeeperSay.tsx
  - frontend/src/ui/missions/MissionBoard.tsx
  - frontend/src/game/errorText.ts
  - frontend/src/ui/feedback/useActionFeedback.ts
tests:
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/companions/KeeperSay.test.tsx
  - frontend/src/game/companions.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/inn/InnScreen.test.tsx
  - frontend/src/ui/companions/CompanionsScreen.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/ui/companions/RenameField.test.tsx
  - frontend/src/ui/companions/StablePage.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/shop/ShopScreen.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/inventory.test.ts
-->

---
### Requirement: Lise speaks feedback and errors

Feedback and errors on the sheet SHALL be spoken by Lise above the action row, with her round portrait and one line; failure lines SHALL use the failure colour. The line SHALL be cleared by the next action (opening another sheet, closing the sheet, pressing the seal or "放棄"). No toast SHALL be shown. After a failed request the screen SHALL reload the mission board and keep the sheet open.

| Event | Failure | Lise says |
| --- | --- | --- |
| accepted | no | 「(title)」就拜託您了，路上小心！ |
| abandoned | no | 好的，這張先放回佈告欄囉。 |
| `ITEMS_MISSING` | yes | 交付的東西好像還差一點呢…… |
| `OBJECTIVE_INCOMPLETE` | yes | 討伐的數量好像還差一點呢…… |
| `PET_MISSING` | yes | 咦，您身邊沒有帶著(pet)呢…… |
| `SKILL_TOO_LOW` | yes | (skill)要練到 LvN 才行喔。 |
| `BAG_FULL` | yes | 哎呀，(category)的格子已經滿了…… |
| `PETS_FULL` | yes | 獸欄已經住滿了，新夥伴沒地方住呢…… |
| `TOO_MANY` | yes | 您手邊已經有 (activeLimit) 張委託了喔。 |
| `MISSION_NOT_ACTIVE` | yes | 這張委託已經不在您手上了呢…… |
| any other reason, or no response | yes | 咦，剛剛沒送出去……再試一次吧？ |

(title) is the title without "[每日]"; (pet) and (skill) are the mission's pet species and required skill names and N the required level; (category) is the category label of the reward items when they all share one category, otherwise 背包. When a request fails with several reasons, Lise SHALL speak the line of the first reason in the table order.

#### Scenario: Bag full names the category

- **GIVEN** a ready mission whose only reward item is a material and the bag's material slots are full
- **WHEN** the player completes it
- **THEN** Lise says "哎呀，材料的格子已經滿了……" in the failure colour and the sheet stays open

#### Scenario: Network failure

- **WHEN** accepting a mission gets no response
- **THEN** Lise says "咦，剛剛沒送出去……再試一次吧？" and the board is reloaded


<!-- @trace
source: pet-raising
updated: 2026-12-22
code:
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MageExistingPartsTests.cs
  - backend/EndlessBattle.Domain/Pets/EggHatching.cs
  - admin/src/content/items/ItemVo.ts
  - backend/EndlessBattle.Domain/Pets/PetBonuses.cs
  - backend/EndlessBattle.Tests/Domain/Battle/StackingRoundsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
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
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - README.md
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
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
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RestoreLowHitPointsTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Adventure/OfflineReport.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - backend/EndlessBattle.Tests/Support/TestPets.cs
  - backend/db/ddl/V000000037__add_pet_level_and_wins.sql
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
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
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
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
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/companions/CompanionsScreen.tsx
  - backend/content/encounters.json
  - admin/src/content/items/ItemFormModal.tsx
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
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
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBonusesTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Pets/PetCapture.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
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
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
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
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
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
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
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
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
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
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - admin/src/content/items/ItemConverter.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MagePartsBesidePriestAndBardTests.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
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
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - docs/art/prompts/demo/SkillIcons.md
  - backend/EndlessBattle.Application/Admin/Content/SkillPartsCheck.cs
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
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
  - frontend/src/test/honourContent.ts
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
### Requirement: Loading, load failure and empty boards

While the board is loading, the cork SHALL show 6 blank slips that cannot be clicked, the hand SHALL show empty slots, the "進行中" count SHALL be blank, and the reset paper and the completed pile SHALL NOT be shown. When loading fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the board SHALL keep its loading look, Lise SHALL NOT say a line for the failure, and pressing `再試一次` SHALL reload the board. A page with no slip SHALL show only pins, with no text; when the character's level is below `firstDailyLevel`, the daily page SHALL show a small paper "Lv N" with N = `firstDailyLevel`.

#### Scenario: Retry after a failure

- **GIVEN** loading the board failed
- **WHEN** the player presses "再試一次" and the board loads
- **THEN** the slips and the hand are shown

#### Scenario: Daily missions not open yet

- **GIVEN** a level-20 character and `firstDailyLevel` 50
- **WHEN** the daily page is shown
- **THEN** the cork shows a "Lv 50" paper and no slip


<!-- @trace
source: load-failure-popup
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: Mission board layout follows the stage height

For stage height H (624 to 780), the screen SHALL lay out as follows, rounded to whole pixels: hand slip height hh = 128 + (H − 624) × 0.256; hand bottom margin 8 + (H − 624) × 0.051; hand top = H − margin − hh; board top 46 and board height = hand top − 94; board slip row height min(112, (board height − 140) / 3). The reveal centre SHALL be the centre of the mission board sign on the guild square: with kp = H / 756, x = 390 − 311kp, y = 504kp + 19.

#### Scenario: Layout at the extremes

| H | Board height | Row height | Hand top | Hand height | Hand margin | Reveal centre |
| --- | --- | --- | --- | --- | --- | --- |
| 624 | 394 | 85 | 488 | 128 | 8 | (133, 435) |
| 683 | 435 | 98 | 529 | 143 | 11 | (109, 474) |
| 720 | 460 | 107 | 554 | 153 | 13 | (94, 499) |
| 780 | 502 | 112 | 596 | 168 | 16 | (69, 539) |

<!-- @trace
source: town-new-panorama
updated: 2026-12-10
code:
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/ui/temple/TempleScreen.tsx
  - frontend/src/game/missions.ts
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/game/town.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - frontend/src/assets/companions/barton.webp
  - frontend/src/assets/temple/interior.webp
  - frontend/src/assets/temple/quill.webp
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/game/honour.ts
  - frontend/src/assets/shop/keeper-5.webp
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/title/clerk.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - frontend/src/api/schema.ts
  - frontend/src/game/equipmentActivity.ts
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/assets/forge/smith.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/api/rebirthData.ts
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/assets/shop/keeper-3.webp
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/assets/shop/keeper-7.webp
  - docs/art/README.md
  - frontend/src/assets/inn/innkeeper.webp
  - frontend/src/assets/temple/priest.webp
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/game/companions.ts
  - frontend/src/api/client.ts
  - frontend/src/game/forgeScreen.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/ui/honour/HonourScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - frontend/src/assets/temple/stamp.webp
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/inn/InnScreen.css
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/assets/shop/keeper-2.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - frontend/src/ui/temple/TempleScreen.css
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/town/panorama-night.webp
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/theme.css
  - frontend/src/assets/companions/mira.webp
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/assets/shop/keeper-6.webp
tests:
  - frontend/src/game/missions.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/game/town.test.ts
-->