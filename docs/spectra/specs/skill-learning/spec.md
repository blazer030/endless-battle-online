# skill-learning Specification

## Purpose

Skill learning lets a character spend money and a job's skill points to learn a skill or raise it by one level. It covers which skills a character can see and learn for its current job and for jobs it held before, the rejection reasons, and the skill overview the skills screens read.

## Requirements

### Requirement: Skill overview lists the current job's skills and other learned skills

`GET /api/skills` SHALL return `jobId` (the current job), `skillPoints` (the current job's skill points, 0 when the character has no proficiency row for it), `skills` and `slots`. `skills` SHALL list every skill the current job teaches in the order of `skills.json`, followed by every learned skill the current job does not teach in the order of `skills.json`. Each skill SHALL carry its level (0 when not learned), maximum level, the current level's summary (null when not learned), `taughtByCurrentJob`, its prerequisite with `met` (null when it has none), and `next` for the next level (null at the maximum level) with its money, its skill-point cost in `proficiency`, its summary, `enoughMoney`, `enoughProficiency` and `canLearn`. A skill whose learned level is above the content's maximum level SHALL be treated as being at the maximum level.

#### Scenario: Current job skills come first

- **GIVEN** a 戰士 (`job-6`) who has learned 魔力增幅 (`skill-11`, taught by 術士) at level 2 and 爆氣 (`skill-1`) at level 1
- **WHEN** the client requests `GET /api/skills`
- **THEN** `skills` lists 爆氣, 防禦心得, 破滅一擊, 嗜血, then 魔力增幅, and 魔力增幅 has `taughtByCurrentJob` false

#### Scenario: Unlearned skill

- **WHEN** a skill the current job teaches has not been learned
- **THEN** it has level 0, a null summary, and `next.level` 1

---
### Requirement: Learning raises a skill by one level

`POST /api/skills/learn` with `skillId` SHALL raise the skill by exactly one level when every condition is met, deduct the next level's money from the character and its skill-point cost from the chosen job's skill points, leave every job's proficiency unchanged, and return the updated skill overview. When no job is chosen the chosen job SHALL be the current job.

#### Scenario: Learning the first level

- **GIVEN** a 戰士 with 1,000 money and 100 skill points who has not learned 爆氣 (level 1 costs 500 money and 35 skill points)
- **WHEN** the client posts `POST /api/skills/learn { "skillId": "skill-1" }`
- **THEN** 爆氣 is level 1, the character has 500 money, the 戰士 has 65 skill points, and the 戰士's proficiency is unchanged

#### Scenario: Learning the next level

- **GIVEN** a 戰士 with 爆氣 at level 1, 5,000 money and 300 skill points (level 2 costs 2,000 money and 235 skill points)
- **WHEN** the client posts `POST /api/skills/learn { "skillId": "skill-1" }`
- **THEN** 爆氣 is level 2, the character has 3,000 money and the 戰士 has 65 skill points

---
### Requirement: Learning rejections and their order

Learning SHALL fail with `400` and every unmet reason in this order: `WRONG_JOB` (the chosen job does not teach the skill, or the chosen job is neither the current job nor a job the character held), `NOT_LEARNED` (the chosen job is a previous job and the skill is not learned), `PREREQUISITE` (the prerequisite skill's learned level is below the required level), `MAX_LEVEL` (the skill is at its maximum level), `NOT_ENOUGH_PROFICIENCY` (the chosen job's skill points are below the next level's cost) and `NOT_ENOUGH_MONEY` (the character's money is below the next level's money). At the maximum level the skill-point and money reasons SHALL NOT be reported. A job that is neither the current job nor a held job SHALL fail with `WRONG_JOB` only, without judging the other conditions. An unknown `skillId` SHALL fail with `SKILL_UNKNOWN`, an unknown `jobId` SHALL fail with `JOB_UNKNOWN`, and a request without `skillId` SHALL fail with `REQUEST_INVALID`. A rejected request SHALL change nothing.

#### Scenario: Every reason in order

- **WHEN** a request breaks several conditions at once
- **THEN** the reasons are listed in the order above

##### Example: rejection reasons

Unless stated, the character is a 戰士 with 1,000,000 money and 100,000 skill points.

| Situation | Reasons |
| --- | --- |
| learns 魔力增幅 (`skill-11`, taught by 術士) with no job chosen | `WRONG_JOB` |
| learns 防禦心得 (`skill-61`) with 爆氣 at level 2, 0 skill points and 0 money | `PREREQUISITE`, `NOT_ENOUGH_PROFICIENCY`, `NOT_ENOUGH_MONEY` |
| learns 爆氣 at level 10 (its maximum) with 0 money | `MAX_LEVEL` |
| was a 術士 with 100,000 skill points and 魔力增幅 at level 3; learns 魔力盾 (`skill-66`, not learned) choosing `job-7` | `NOT_LEARNED` |
| was never a 盜賊; learns 盜賊's `skill-21` choosing `job-8` | `WRONG_JOB` only |
| `skillId` `skill-9999` | `SKILL_UNKNOWN` |
| `jobId` `job-9999` | `JOB_UNKNOWN` |

#### Scenario: Rejection changes nothing

- **WHEN** learning fails for any reason
- **THEN** the character's money, every job's skill points and proficiency, and the learned skills are unchanged

---
### Requirement: Upgrading a learned skill with a previous job's skill points

A job the character held SHALL be any job, other than the current job, for which the character has a proficiency row. `POST /api/skills/learn` with `skillId` and `jobId` of a held job SHALL raise a skill that job teaches and the character has already learned by one level, spending that job's skill points and the character's money, under the same prerequisite, maximum-level, skill-point and money conditions as the current job. The character SHALL stay in its current job, and the current job's skill points SHALL be unchanged. A skill of a held job that the character has not learned SHALL NOT be learnable through that job.

#### Scenario: Upgrading a previous job's skill

- **GIVEN** a 戰士 with 3,000 money who was a 術士 with 300 skill points, and 魔力增幅 (`skill-11`) learned at level 1 (level 2 costs 2,000 money and 235 skill points)
- **WHEN** the client posts `POST /api/skills/learn { "skillId": "skill-11", "jobId": "job-7" }`
- **THEN** 魔力增幅 is level 2, the character has 1,000 money, the 術士 has 65 skill points, the 戰士's skill points are unchanged, and the character is still a 戰士

#### Scenario: A previous job's skill points are not enough

- **GIVEN** a 戰士 who was a 術士 with 100 skill points, and 魔力增幅 learned at level 1
- **WHEN** the client posts `POST /api/skills/learn { "skillId": "skill-11", "jobId": "job-7" }`
- **THEN** the request fails with `NOT_ENOUGH_PROFICIENCY` even when the 戰士 has enough skill points

---
### Requirement: Skill overview lists each held job's skills

The skill overview (from `GET /api/skills` and `POST /api/skills/learn`) SHALL carry `jobs`: the current job first, then every held job in the order of `jobs.json`. Each entry SHALL carry `jobId`, `jobName`, `tier`, `current`, `skillPoints` (that job's skill points) and `skills`. For the current job `skills` SHALL list every skill it teaches in the order of `skills.json`, learned or not; for a held job it SHALL list only the skills it teaches that the character has learned, in the same order. Each skill SHALL carry `id`, `name`, `slotType`, `timing`, `description`, `icon`, `level`, `maxLevel`, `rows` (the current level's detail rows, null when not learned), `prerequisite` with `met` (null when it has none), and `next` (null at the maximum level) with `level`, `money`, `skillPoints`, `rows`, `enoughMoney`, `enoughSkillPoints` and `canLearn`, all judged with that entry's job: `canLearn` SHALL be `true` exactly when learning that skill through that job would succeed. The entries SHALL NOT carry reason codes.

#### Scenario: A previous job lists only learned skills

- **GIVEN** a 戰士 who was a 術士 with 1,882 skill points, with 魔力增幅 learned at level 3 and 魔力盾 and 治癒術 not learned
- **WHEN** the client requests `GET /api/skills`
- **THEN** `jobs` has the 戰士 entry first with `current` true and its four skills, then the 術士 entry with `current` false, `skillPoints` 1882 and only 魔力增幅

#### Scenario: Each job judges with its own skill points

- **GIVEN** a 戰士 with 0 skill points and 1,000,000 money who was a 術士 with 5,000 skill points, with 魔力增幅 at level 1
- **WHEN** the client requests `GET /api/skills`
- **THEN** in the 術士 entry 魔力增幅's `next` has `enoughSkillPoints` true and `canLearn` true

#### Scenario: A held job without learned skills

- **WHEN** the character holds a job whose skills it never learned
- **THEN** that job's entry is listed with an empty `skills`

---
### Requirement: Skill level detail rows

Each level's detail rows SHALL be, in order: a `Trigger` row whose text is the conditions joined by `、`, or `常駐` when the level has no condition; a `Cost` row whose text is the costs joined by `、` (`SP N`, `SP 最大值×N%`, `全部 SP`, `HP N`, `HP 最大值×N%`, `金錢 N`), omitted when the level has no cost; an `Effect` row whose text is the effects joined by `、`, written as in the skill summary; and a `Cooldown` row with `N 回合`, omitted when the cooldown is 0. Each row SHALL carry `kind` (`Trigger`, `Cost`, `Effect` or `Cooldown`) and `text`; the client names the row.

#### Scenario: Rows of an active skill

- **WHEN** the rows of 爆氣 level 1 are built
- **THEN** they are `Trigger` `機率 40%`, `Cost` `SP 2`, `Effect` `自己物理傷害 +1%，3 回合`

#### Scenario: Rows of a passive skill without conditions or costs

- **WHEN** the rows of 華爾滋 (`skill-492`) level 1 are built
- **THEN** they are a `Trigger` row `常駐` and an `Effect` row, with no `Cost` and no `Cooldown` row

#### Scenario: Cooldown row

- **WHEN** a level has cooldown 4
- **THEN** its last row is `Cooldown` `4 回合`

<!-- @trace
source: combat-formula-revamp
updated: 2026-12-08
code:
  - frontend/src/ui/bag/BagScreen.css
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/SocketTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Support/Damage.cs
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - admin/src/content/skills/skillLabels.ts
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/TestContent/inn.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/content/skills.json
  - backend/EndlessBattle.Domain/ErrorCodes.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - docs/superpowers/specs/2026-10-22-wog-remake-rulings.md
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/game/character.ts
  - admin/src/api/schema.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Tests/Application/CharacterServiceTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - admin/src/content/skills/SkillConverter.ts
  - admin/src/content/items/testData.ts
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Domain/Items/ItemDefinition.cs
  - frontend/src/game/settings.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Pets/PetCare.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/game/characterScreen.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/motion/timings.ts
  - frontend/src/ui/bag/Difference.tsx
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - frontend/src/game/buffs.ts
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Support/TestAttacks.cs
  - backend/EndlessBattle.Infrastructure/Content/ItemCodec.cs
  - frontend/src/game/battleLog.ts
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/format.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetBattleTests.cs
  - backend/content/mercenaries.json
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/shop/PictureHoles.tsx
  - backend/EndlessBattle.Infrastructure/Content/AbbreviatedContentKeys.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - frontend/src/ui/theme.css
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/character/testing.ts
  - backend/content/monsters.json
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Domain/Battle/WogDamage.cs
  - backend/EndlessBattle.Tests/Domain/AdventureSettingsTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - admin/src/content/items/itemLabels.ts
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePotionTests.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCareTests.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Domain/Characters/AdventureSettings.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/EscapeRulesTests.cs
  - backend/content/items.json
  - admin/src/content/items/ItemVo.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - frontend/src/ui/adventure/testing.ts
  - frontend/src/api/schema.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/src/ui/shop/testing.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Domain/Rest/InnTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - frontend/src/game/battleEvents.ts
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/content/inn.json
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/adventure/AdventureStage.css
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/adventure/AdventureSettings.tsx
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillDefinitionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogDamageTests.cs
  - frontend/src/ui/shop/ShopInterior.css
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Support/ApiClientExtensions.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Infrastructure/InventoryRepositoriesTests.cs
  - backend/EndlessBattle.Domain/Rest/Hotel.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - frontend/src/ui/create/flavor.ts
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - frontend/src/ui/adventure/AdventureSettings.css
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - admin/src/content/items/itemFormValues.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/EnhancementJson.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - admin/src/content/jobs/JobVo.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Domain/Pets/PetOwnerLimits.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/bag/StatsPanel.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/skills/testData.ts
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Domain/Battle/EscapeRules.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - backend/EndlessBattle.Domain/Pets/PetBattle.cs
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - backend/EndlessBattle.Domain/Forge/Refine.cs
  - backend/EndlessBattle.Tests/TestContent/mercenaries.json
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Application/Admin/Content/ItemRecord.cs
  - backend/EndlessBattle.Application/Admin/Content/RatingChecks.cs
  - frontend/src/game/bag.ts
tests:
  - frontend/src/api/companionData.test.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/api/client.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/skills.test.ts
  - frontend/src/game/bag.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/inn.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/characterData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/shop.test.ts
  - admin/src/content/items/ItemEquipmentConsumable.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/test/apiDto.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - tools/content-sheet/src/workbook.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/inn/InnScreen.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/missionData.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/game/honour.test.ts
  - frontend/src/api/lodgingData.test.ts
  - frontend/src/game/settings.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/game/buffs.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - frontend/src/api/forgeData.test.ts
-->

---
### Requirement: Skill overview includes mastered mastery skills

In addition to the skills the other requirements of this capability list, the skill overview (from `GET /api/skills` and `POST /api/skills/learn`) SHALL list each mastered mastery skill (see the `job-mastery-rewards` capability) as the last entry of `skills` in the `jobs` entry of the job it belongs to, with `level` 1, `maxLevel` 1, `rows` of its single level, a null `prerequisite`, a null `next` and `mastery` true. A job whose mastery skill is mastered SHALL have a `jobs` entry even when the character has learned none of the skills it teaches. Every other skill of the overview SHALL carry `mastery` false. A mastery skill that is not mastered SHALL NOT appear in the overview. `slots` SHALL report a slotted mastery skill like any other slotted skill.

#### Scenario: Mastered job that is not the current job

- **GIVEN** a 術士 with 50,000 戰士 proficiency points who has learned 爆氣 (taught by 戰士)
- **WHEN** the client requests `GET /api/skills`
- **THEN** the 戰士 entry of `jobs` lists 爆氣 and then the 戰士 mastery skill with `level` 1, `maxLevel` 1, `next` null and `mastery` true

#### Scenario: Not mastered

- **GIVEN** a 戰士 with 49,999 戰士 proficiency points
- **WHEN** the client requests `GET /api/skills`
- **THEN** no entry of the overview is the 戰士 mastery skill and every listed skill has `mastery` false

<!-- @trace
source: job-mastery-rewards
updated: 2026-12-09
code:
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/skillOverview.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Jobs/ReachedLevelBonuses.cs
  - backend/EndlessBattle.Application/Characters/LevelBonusLoader.cs
  - backend/EndlessBattle.Application/Skills/SkillOverview.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/content/skills.json
  - frontend/src/motion/timings.ts
  - backend/content/jobs.json
  - frontend/src/game/characterScreen.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/Mastery.css
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - frontend/src/game/jobBonus.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/character/StatDetailPage.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - frontend/src/ui/character/JobPages.css
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillLoadoutTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - admin/src/content/jobs/testData.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.css
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - admin/src/api/schema.ts
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Api/Endpoints/SkillEndpoints.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Jobs/MasterySkill.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - frontend/src/game/skills.ts
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - frontend/src/api/client.ts
  - backend/EndlessBattle.Domain/Jobs/JobChange.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - admin/src/content/shared/saveError.ts
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Application/Admin/Content/JobMasterySkillCheck.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Domain/Skills/SkillLoadout.cs
  - backend/EndlessBattle.Application/Skills/SkillService.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - frontend/src/ui/character/testing.ts
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Application/PetServiceTests.cs
  - frontend/src/ui/adventure/AdventureStatus.css
tests:
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/jobPages.test.ts
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/skills.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/api/inventoryData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
-->