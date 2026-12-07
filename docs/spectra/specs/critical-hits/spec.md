# critical-hits Specification

## Purpose

Critical hits are shown by the damage number on the battle stage and by the word 暴擊 in the battle log. No combatant has a named special attack, so players have nothing to fill in and battle data carries no special attack name.

## Requirements

### Requirement: Critical hits are shown by the damage number

The battle stage SHALL mark a critical hit only through its damage number, and SHALL show no plate for it. The damage number and hit shake of a critical hit SHALL be the same whichever side attacks, apart from the side that takes the damage. A pet's attack SHALL follow the same rule. Non-critical hits SHALL use the normal damage number.

#### Scenario: A player's critical hit shows no plate

- **WHEN** a player's physical attack hits critically for 500 damage
- **THEN** the stage effects are the slash, a critical damage number of 500 on the monster and the monster's hit shake, with no plate

#### Scenario: A monster's critical hit uses the same damage number

- **WHEN** a monster's attack hits critically for 45 damage
- **THEN** the stage effects are a critical damage number of 45 on the player and the player's hit shake, with no plate

#### Scenario: A normal hit uses the normal damage number

- **WHEN** a player's attack hits without a critical for 88 damage
- **THEN** the stage effects include a non-critical damage number of 88 on the monster

#### Scenario: Other plates are unaffected

- **WHEN** a monster is stunned and cannot act
- **THEN** the stage still shows the 暈眩 plate over the monster


<!-- @trace
source: remove-special-attack-name
updated: 2026-11-06
code:
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - docs/superpowers/screenshots/plan-10-settings.png
  - README.md
  - frontend/src/render/effects.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/api/schema.ts
  - scripts/import-wog45.py
  - backend/db/ddl/V000000018__remove_character_special_attack_name.sql
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - frontend/src/game/names.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/ui/CharacterScreen.tsx
  - frontend/src/game/battleLog.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/SettingsPanel.css
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/render/StageRenderer.ts
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - frontend/src/ui/SettingsPanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/ui/CreateCharacterScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
tests:
  - frontend/src/ui/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/InnPage.test.tsx
  - frontend/src/ui/SettingsPanel.test.tsx
  - frontend/src/ui/BattleLog.test.tsx
  - frontend/src/ui/CreateCharacterScreen.test.tsx
  - frontend/src/game/settings.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: The battle log calls every critical hit 暴擊

The battle log SHALL use the word 暴擊 for a critical hit of the player or of a monster, and SHALL NOT use any other name for it. The critical lines of the player SHALL keep the log kind `trigger`, and the critical lines of a monster SHALL keep the log kind `normal`. The pet's line SHALL stay 會心一擊.

#### Scenario: Critical lines name the attacker's action

##### Example: critical log lines

| Attacker | Kind | Damage | Log line | Log kind |
| -------- | ---- | ------ | -------- | -------- |
| player | physical | 120 | 暴擊！你攻擊史萊姆，造成 120 點傷害！ | trigger |
| player | magic | 88 | 暴擊！你施放魔法，史萊姆受到 88 點傷害！ | trigger |
| monster | physical | 45 | 史萊姆暴擊！你受到 45 點傷害！ | normal |
| monster | magic | 1,900 | 史萊姆暴擊！你受到 1,900 點傷害！ | normal |

#### Scenario: A pet's critical line is unchanged

- **WHEN** a pet's attack on 史萊姆 hits critically for 30 damage
- **THEN** the log line is 小白會心一擊！對史萊姆造成 30 點傷害。 for a pet named 小白


<!-- @trace
source: remove-special-attack-name
updated: 2026-11-06
code:
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleEventsTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Support/TestCharacters.cs
  - docs/superpowers/screenshots/plan-10-settings.png
  - README.md
  - frontend/src/render/effects.ts
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/api/schema.ts
  - scripts/import-wog45.py
  - backend/db/ddl/V000000018__remove_character_special_attack_name.sql
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - frontend/src/game/names.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/ui/CharacterScreen.tsx
  - frontend/src/game/battleLog.ts
  - docs/research/wog45/gaps.md
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/ui/SettingsPanel.css
  - backend/EndlessBattle.Domain/Characters/CharacterFactory.cs
  - frontend/src/render/StageRenderer.ts
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/DatabaseSchemaTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/motion/timings.ts
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Domain/Characters/CreateCharacterCommand.cs
  - frontend/src/ui/SettingsPanel.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/ui/CreateCharacterScreen.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
tests:
  - frontend/src/ui/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/InnPage.test.tsx
  - frontend/src/ui/SettingsPanel.test.tsx
  - frontend/src/ui/BattleLog.test.tsx
  - frontend/src/ui/CreateCharacterScreen.test.tsx
  - frontend/src/game/settings.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/client.test.ts
-->

---
### Requirement: Nobody has a special attack name

Characters and monsters SHALL NOT have a special attack name. Creating a character and updating settings SHALL NOT take one, the character response SHALL NOT contain one, and battle events SHALL NOT carry one. The `characters` table SHALL NOT store one. The character creation screen, the settings panel and the character sheet SHALL NOT show one.

#### Scenario: A character is created without a name for its special attack

- **WHEN** a creation request lists the name, sex, element, birth and job and nothing else
- **THEN** the character is created, and the response has no `specialAttackName`

#### Scenario: Settings are saved without a name for the special attack

- **WHEN** a settings request lists only the attack choice and the five percent thresholds
- **THEN** the settings are saved, and an invalid threshold is still refused with reason `INVALID_PERCENT`

#### Scenario: Battle events carry no name

- **WHEN** a player with any character data lands a critical hit
- **THEN** the `attack` event has `critical` true and no `specialAttackName`

#### Scenario: The column is gone

- **WHEN** all migrations have been applied
- **THEN** the `characters` table has no `special_attack_name` column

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