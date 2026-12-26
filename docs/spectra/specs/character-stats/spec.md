# character-stats Specification

## Purpose

Character stats define the four base stats of a character, how the battle values are derived from them and from equipment, how maximum HP and SP come from the job instead of from stats, and how content and stored data written for the earlier seven stats are converted.

## Requirements

### Requirement: Four base stats

A character SHALL have exactly four base stats: strength, intelligence, agility and spirit, with the codes `strength`, `intelligence`, `agility` and `spirit` and the labels 力量, 智力, 敏捷 and 精神. Life, vitality, charisma and faith SHALL NOT exist as stats of characters, monsters, items, jobs or skills. Every battle rule that read charisma SHALL read spirit instead, except the magic critical rating, which follows the weights of the `combat-stat-weights` capability: the magic critical resistance, a pet's activation, skill effects that raise or lower a stat, skill scaling, and equipment requirements. The battle formulas and the order of random draws inside a battle SHALL otherwise stay as they were.

#### Scenario: Magic critical resistance reads spirit

- **WHEN** the ratings of a combatant without a job that has spirit 20 and no ratings in its content are computed
- **THEN** its magic critical resistance rating is 20

#### Scenario: A monster carries spirit

- **WHEN** the content is loaded
- **THEN** no monster has vitality, charisma or faith, and every monster states its own spirit: the monsters taken over from the original game, whose spirit was their charisma, have all been replaced by redesigned monsters

---
### Requirement: Battle values come from stats, equipment and the stored maximums

A character's battle values SHALL be: physical damage and magic damage as defined by the combat formulas from its job's damage settings, its effective base stats and its equipment's physical attack and magic attack; physical armor and magic armor = the base armor from the job's combat weights plus the equipment's armor; the eight battle ratings (hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance, status resistance) = the sum of the base stats weighted by the job's combat weights plus the equipment's bonus to that rating, both as the `combat-stat-weights` capability defines them; maximum HP = the character's base maximum HP + equipment maximum HP bonus; maximum SP = the character's base maximum SP. Effective base stats SHALL include the bonuses of active equipment, and the job bonuses defined by the `job-bonuses` capability SHALL be applied to the base stats, the battle ratings and the armor as that capability orders them. Equipment that is inactive SHALL count for none of these values, including maximum HP. No base stat SHALL add to maximum HP or maximum SP.

#### Scenario: Armor without equipment

- **WHEN** a character wears no equipment
- **THEN** its physical armor and magic armor are its base armor from its stats and its job's combat weights

##### Example: derived values

- **GIVEN** a job with no bonuses (physical weights strength 1.2 and agility 0.4; agility 1 for hit, evasion, physical critical and physical critical resistance; spirit 1 for the other four ratings; `physicalArmor` strength 0.2; `magicArmor` spirit 0.1) and a character of that job with strength 40, intelligence 12, agility 20, spirit 15, base maximum HP 900 and base maximum SP 80, wearing a sword (physical attack 30, strength 2) and an armor (physical armor 25, magic armor 6, maximum HP 100)
- **WHEN** its battle values are computed
- **THEN** physical damage is 76, magic damage is 0, physical armor is 33 (42 × 0.2 = 8.4, plus 25), magic armor is 8 (15 × 0.1 = 1.5 rounds to 2, plus 6), hit, evasion, physical critical and physical critical resistance are 20, magic critical, magic critical resistance, magic resistance and status resistance are 15, maximum HP is 1000 and maximum SP is 80





<!-- @trace
source: split-damage-weights
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/character/JobList.tsx
  - admin/src/report/jobAbilities.ts
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/game/jobTexts.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - frontend/src/api/schema.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/create/JobBook.css
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/api/characterData.ts
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/api/inventoryData.ts
  - admin/src/content/jobs/JobConverter.ts
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
tests:
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/jobPages.test.ts
  - frontend/src/game/statDetail.test.ts
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/api/characterData.test.ts
  - frontend/src/test/fixtures.ts
-->

---

##### Example: an inactive item gives no maximum HP

- **GIVEN** a character with base maximum HP 900 wearing an armor with maximum HP 100 whose requirement is not met
- **WHEN** its battle values are computed
- **THEN** maximum HP is 900

---
### Requirement: Jobs define the main stat and the HP and SP growth

Every job in the content SHALL define a main stat (one of the four base stats), a growth range per level for each of the four base stats, and a growth range per level for maximum HP and for maximum SP. Every first-tier job SHALL also define a starting maximum HP and a starting maximum SP. Content loading SHALL fail, naming the job, when any of these is missing.

#### Scenario: A first-tier job without starting values

- **WHEN** the content has a first-tier job with no starting maximum HP
- **THEN** content loading fails and the error names that job


<!-- @trace
source: rule-specs-without-content
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
-->

---
### Requirement: Levelling up grows the stats and the maximums

Each level gained SHALL add one roll per base stat within the current job's growth range for that stat, one roll within the job's HP growth range to the base maximum HP, and one roll within the job's SP growth range to the base maximum SP. After the levels gained at one time are applied, current HP and SP SHALL be set to the character's maximum HP and SP as they stand at the new level, with equipment and every other bonus to the maximums counted, whatever gave the experience: an adventure fight, an experience item, a mission reward or a mercenary's hunt. A character that gains no level SHALL keep its current HP and SP. The level-up event SHALL report the four stat rolls and the HP and SP rolls. Changing job SHALL NOT change the base maximums already gained.

#### Scenario: One level as a 戰士

- **GIVEN** a 戰士 with base maximum HP 350 and base maximum SP 60 whose experience exceeds the next level's requirement once
- **WHEN** the level-up is applied
- **THEN** its base maximum HP is between 390 and 410, its base maximum SP is between 62 and 64, its strength grew by 2 or 3, and its current HP and SP equal its new maximum HP and SP

#### Scenario: Maximums stay after a job change

- **WHEN** a 戰士 with base maximum HP 2000 changes job to 騎士
- **THEN** its base maximum HP is still 2000, and its next level adds between 60 and 90

#### Scenario: A level from an experience item refills a wounded character

- **GIVEN** a character with 12 current HP out of a maximum of 400 and 0 current SP, one use of an experience item away from the next level
- **WHEN** it uses the item and gains the level
- **THEN** its current HP and SP equal the maximum HP and SP of the new level

#### Scenario: Experience without a level leaves HP and SP alone

- **GIVEN** a character with 12 current HP whose experience stays below the next level's requirement after a fight's reward
- **WHEN** the reward is applied
- **THEN** its current HP is still 12

---
### Requirement: Stat potions raise base stats or the base maximum HP

Using a stat potion SHALL add the potion's strength, intelligence, agility and spirit bonus to the character's base stats and its maximum HP bonus to the character's base maximum HP, permanently.

#### Scenario: Drinking a maximum HP potion

- **WHEN** a character with base maximum HP 350 uses a stat potion whose maximum HP bonus is 75
- **THEN** its base maximum HP is 425 and its base stats are unchanged


<!-- @trace
source: rule-specs-without-content
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
-->

---
### Requirement: Existing characters and stored enhancements are converted

After the migrations, an existing character SHALL keep its base strength, intelligence and agility, SHALL have base spirit equal to its earlier base charisma, and SHALL have base maximum HP and SP equal to the starting value of its job's first-tier ancestor plus the midpoint of its current job's growth range times (level − 1), rounded down, where the midpoint is (minimum + maximum) ÷ 2. The `characters` table SHALL NOT keep columns for life, vitality or faith. A stored refine bonus or socketed stone written with the earlier keys SHALL read back converted by the same rules as content (life × 25 to maximum HP, vitality to defense, faith to magic defense, charisma to spirit), and enhancement data SHALL be written with the keys `str`, `smart`, `agi`, `spirit`, `at`, `mat`, `df`, `mdf` and `hpMax` only.

#### Scenario: A level 50 戰士 is converted

- **GIVEN** a level 50 戰士 with base charisma 60 before the migrations
- **WHEN** the migrations have been applied
- **THEN** its base spirit is 60, its base maximum HP is 2800 (350 + 50 × 49) and its base maximum SP is 207 (60 + 3 × 49)

#### Scenario: A level 150 劍士 is converted

- **WHEN** the migrations have been applied to a level 150 劍士
- **THEN** its base maximum HP is 8917 (350 + 57.5 × 149, rounded down) and its base maximum SP is 507 (60 + 3 × 149)

#### Scenario: Stored refine bonus with earlier keys

- **WHEN** an inventory row's stored refine bonus is `{"str":2,"smart":0,"life":2,"vit":3,"agi":0,"au":4,"be":5,"at":3,"mat":0,"df":1,"mdf":0,"hpMax":10}`
- **THEN** the item's refine bonus reads back as strength 2, spirit 4, attack 3, defense 4, magic defense 5 and maximum HP 60, and writing it back stores only the keys `str`, `smart`, `agi`, `spirit`, `at`, `mat`, `df`, `mdf` and `hpMax`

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
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Domain/Battle/PriestExistingPartsTests.cs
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
  - backend/EndlessBattle.Tests/Domain/Battle/HitPointsShareMultiplierTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - admin/src/content/skills/SkillConverter.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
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
### Requirement: Refine stones roll maximum HP and removed stat keys are refused

A refine stone SHALL be able to roll maximum HP. Random stones and refining SHALL roll in the order strength, intelligence, agility, spirit, attack, magic attack, defense, magic defense, maximum HP. Content loading SHALL fail, naming the record, when an item, job or monster uses `life`, `vit`, `be` or `au`, or a skill uses `charisma`, `vitality` or `faith`.

#### Scenario: A removed key is refused

- **WHEN** the content has an item whose bonus uses the key `vit`
- **THEN** content loading fails and the error names that item

<!-- @trace
source: rule-specs-without-content
updated: 2026-12-26
code:
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - DESIGN.md
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
-->