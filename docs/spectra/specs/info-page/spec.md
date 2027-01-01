# info-page Specification

## Purpose

The information page is a public part of the game frontend, under `/info`, where anyone can look up the game's jobs — and, as later sections are added, its monsters, items and rules — without signing in. It is an ordinary responsive web page, not a game screen on the stage.

## Requirements

### Requirement: The information page is public and addressed by its path

The game frontend SHALL serve the information page at every path that starts with `/info`. It SHALL be readable without signing in: opening it SHALL NOT request the character, start the adventure polling, create a Pixi application or redirect to the title screen, whether or not the browser holds a session. The address SHALL be the page's state.

For the job section: `/info/jobs` is the job list, `/info/jobs?view=growth` the job list showing growth, and `/info/jobs/<job id>` the job list with that job's detail open (keeping `?view=growth` when the list shows growth). A job id the list does not contain SHALL be replaced by `/info/jobs`.

For the monster section: `/info/monsters` is the monster list, `?area=<area id>` selects the area and `?stars=<star level>` the star level, and `/info/monsters/<monster id>` is the list with that monster's detail open, keeping both parameters. The first area and star level 1 are the defaults. Star level 1 SHALL NOT be written in the address; the first area SHALL NOT be written in the address of the list and SHALL be written, like any other area, while a monster's detail is open. An `area` value the data does not contain, and a `stars` value that is not a star level of the selected area, SHALL be replaced by its default, and a monster id the data does not contain SHALL be replaced by `/info/monsters` with the parameters kept. When a monster's address is opened without `area`, the list SHALL show the monster's own area and the address SHALL be completed with it. The search text SHALL NOT be part of the address.

`/info`, `/info/` and any path under `/info` that no section of this capability defines SHALL be replaced by `/info/jobs`. Every replacement above, and changing the area or the star level, SHALL NOT add a history entry. Moving between views SHALL change the address without reloading the document; reloading or opening an address directly SHALL show the same view; changing section, opening a detail, and moving from one detail to another, SHALL each add a history entry, so the browser's back button returns to the previous view.

#### Scenario: Opening the page without a session

- **WHEN** a visitor without a session opens `/info`
- **THEN** the job list is shown, the address is `/info/jobs`, and no request to an endpoint that needs authentication is made

#### Scenario: A deep link survives a reload

- **GIVEN** a visitor on `/info/jobs/job-10`
- **WHEN** the document is reloaded
- **THEN** the detail of 劍士 is open over the job list

#### Scenario: Back closes the detail

- **GIVEN** a visitor who opened the job list and then the detail of 劍士
- **WHEN** the browser's back button is pressed
- **THEN** the detail is closed, the address is `/info/jobs` and the job list is at the scroll position it was left at

#### Scenario: Paths that name nothing

##### Example: where an address leads

| Address opened | Address shown | View |
| --- | --- | --- |
| `/info` | `/info/jobs` | job list |
| `/info/nothing` | `/info/jobs` | job list |
| `/info/jobs/job-999` | `/info/jobs` | job list, no detail |
| `/info/jobs?view=growth` | `/info/jobs?view=growth` | growth tables |
| `/info/jobs/job-10?view=growth` | `/info/jobs/job-10?view=growth` | growth tables with the detail of `job-10` open |

#### Scenario: Monster addresses

- **GIVEN** monster data whose areas are `central` and `magic` in that order, with `monster-1` met in `central` and `monster-2` met in `magic`
- **WHEN** an address of the example is opened
- **THEN** the address shown and the view are as in the example

##### Example: where a monster address leads

| Address opened | Address shown | View |
| --- | --- | --- |
| `/info/monsters` | `/info/monsters` | monsters of `central` at star level 1 |
| `/info/monsters?area=central&stars=1` | `/info/monsters` | monsters of `central` at star level 1 |
| `/info/monsters?area=magic&stars=5` | `/info/monsters?area=magic&stars=5` | monsters of `magic` at star level 5 |
| `/info/monsters?area=nowhere&stars=9` | `/info/monsters` | monsters of `central` at star level 1 |
| `/info/monsters/monster-2` | `/info/monsters/monster-2?area=magic` | monsters of `magic` with the detail of `monster-2` open |
| `/info/monsters/monster-1?stars=3` | `/info/monsters/monster-1?area=central&stars=3` | monsters of `central` at star level 3 with the detail of `monster-1` open |
| `/info/monsters/monster-999?stars=3` | `/info/monsters?stars=3` | monsters of `central` at star level 3, no detail |

#### Scenario: Changing the star level does not add history

- **GIVEN** a visitor who opened the job list, then the monster section, then selected star level 3
- **WHEN** the browser's back button is pressed
- **THEN** the job list is shown





<!-- @trace
source: review-gaps-batch
updated: 2026-12-27
code:
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/game/infoPath.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/game/infoItemPage.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - docs/art/prompts/demo/MagicStones.md
  - backend/EndlessBattle.Tests/Application/InfoItemServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InfoMonsterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/infoMonsters.ts
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/info/MonsterDetail.tsx
  - CLAUDE.md
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/info/InfoPage.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/api/infoItemData.ts
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/infoMonsterPage.test.ts
-->

---

#### Scenario: A detail opened from a search keeps the list's area

- **GIVEN** monster data whose first area is `central`, with `monster-2` in the area `magic`
- **WHEN** the visitor, on `/info/monsters`, searches a name, opens the detail of `monster-2` from the results and reloads the page
- **THEN** the address is `/info/monsters/monster-2?area=central` before and after the reload, and the list under the detail shows the places of `central`

#### Scenario: A star level the area does not have

- **GIVEN** monster data whose area `central` has 2 star levels
- **WHEN** `/info/monsters?stars=4` is opened
- **THEN** the address shown is `/info/monsters` and the list is at star level 1

---
### Requirement: The information page has one header and responsive width

Every view of the information page SHALL have a header with the game's name 無盡戰記, one tab per section that exists, in the order 職業, 怪物, 道具, 機制 — a section exists once this capability has requirements for its list; with the job and monster sections the tabs are 職業 and 怪物 — and a 進入遊戲 link that loads the game at `/`. Selecting a tab SHALL show that section's list with no detail open. The data of a section SHALL be requested the first time the section is shown and SHALL NOT be requested again when the visitor returns to it. The header SHALL stay at the top while the view scrolls and SHALL be opaque. Behind the content the page SHALL show the daytime town panorama, blurred and fixed while the content scrolls. The page SHALL NOT be placed on the game stage. At a viewport width of 768 pixels or more the content SHALL be a centred column 1160 pixels wide; below 768 it SHALL use the full width with side margins and the tabs SHALL be on their own row of the header. At every width from 360 pixels up, no view SHALL scroll sideways as a whole; a table wider than the view SHALL scroll inside its own area.

#### Scenario: Phone width

- **WHEN** the job list is shown at a width of 390 pixels
- **THEN** the document does not scroll sideways, the tabs are on their own row and the cards are in one column

#### Scenario: Desktop width

- **WHEN** the job list is shown at a width of 1280 pixels
- **THEN** the content is a centred column and each tier shows five cards to a row

#### Scenario: Entering the game

- **WHEN** the visitor selects 進入遊戲
- **THEN** the browser loads `/`

#### Scenario: Moving between sections

- **GIVEN** a visitor on the job list with the detail of 劍士 open
- **WHEN** the visitor selects the tab 怪物
- **THEN** the address is `/info/monsters`, the monster list is shown and no detail is open

#### Scenario: A section's data is requested once

- **GIVEN** a visitor who opened the monster section and then the job section
- **WHEN** the visitor selects the tab 怪物 again
- **THEN** the monster list is shown without another request for the monster data


<!-- @trace
source: info-page-monsters
updated: 2026-12-27
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/ui/info/DetailSection.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - frontend/src/ui/info/useReturnFocus.ts
  - frontend/src/ui/info/JobSection.tsx
  - frontend/src/ui/info/UnderlineTabs.tsx
  - frontend/src/ui/info/JobCard.tsx
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/GrowthTable.tsx
  - frontend/src/ui/info/InfoHeader.tsx
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/InfoWindow.tsx
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/SectionList.tsx
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - frontend/src/api/client.ts
  - frontend/src/api/schema.ts
  - frontend/src/game/infoPath.ts
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/ui/info/DetailTop.tsx
  - frontend/src/ui/info/useInfoJobs.ts
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/info/MonsterDetail.tsx
  - frontend/src/ui/info/useSectionData.ts
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - frontend/src/ui/info/FilterPanel.tsx
  - frontend/src/ui/info/InfoTag.tsx
  - frontend/src/ui/info/StarSwitch.tsx
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - frontend/src/ui/info/useInfoRoute.ts
tests:
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/ui/info/InfoPage.test.tsx
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
-->

---
### Requirement: Job list of the information page

`/info/jobs` SHALL read `GET /api/public/info/jobs` and list every job, grouped by tier under the headings 一階, 二階 and so on, in the content's order. Each job SHALL be a card with the job's background image, its portrait, its name, its English name, its description, and its change conditions — each proficiency requirement as `<job name>熟練度 Lv <level>` and each stat requirement as `<stat name> <minimum>`, joined by 、 — or no condition line when the job has none. Selecting a card SHALL open that job's detail. Beside the page title 職業 a switch SHALL offer 簡介 and 每級成長, and while 簡介 is chosen a second switch SHALL offer 男 and 女 and change every card's portrait; 男 is chosen at first, and the choice is shared with the detail. 每級成長 SHALL put `?view=growth` in the address and replace the cards with one table per tier: one row per job and the columns 力量, 智力, 敏捷, 精神, HP and SP, each cell the growth per level as `<min>～<max>`, or the single number when the two are equal; the cells of the job's stat chips (capability `character-screen`, the job list's stat chips) SHALL be emphasised, and selecting a job's name SHALL open that job's detail. Below 768 pixels a growth table SHALL scroll sideways inside its own area with the job-name column fixed at the left. While the list is loading the page SHALL show 讀取中; when the request fails it SHALL show 讀取失敗 with a 重試 control that requests again.

#### Scenario: Cards by tier

- **GIVEN** a list with two first-tier jobs and three second-tier jobs
- **WHEN** a visitor opens `/info/jobs`
- **THEN** 一階 lists the two and 二階 lists the three, each in the list's order

#### Scenario: Conditions on a card

##### Example: condition lines

| Job | Proficiency requirements | Stat requirements | Condition line |
| --- | --- | --- | --- |
| 戰士 | none | none | none |
| 劍士 | 戰士 level 3 | none | 戰士熟練度 Lv 3 |
| 騎士 | 戰士 level 3, 樂手 level 3 | none | 戰士熟練度 Lv 3、樂手熟練度 Lv 3 |
| a job requiring 劍士 level 5 and strength 1200 | 劍士 level 5 | strength 1200 | 劍士熟練度 Lv 5、力量 1,200 |

#### Scenario: Switching the portraits

- **WHEN** the visitor selects 女 on the job list
- **THEN** every card shows the female portrait, and a detail opened afterwards shows the female portrait with 女 chosen

#### Scenario: Growth view

- **GIVEN** a job with strength growth 3 to 5, intelligence 0 to 1, agility 1 to 1 and the stat chips 力量
- **WHEN** the visitor selects 每級成長
- **THEN** the address ends in `/info/jobs?view=growth`, the job's row shows 3～5, 0～1 and 1, only the 力量 cell is emphasised, and the 男｜女 switch is not shown

#### Scenario: The request fails

- **WHEN** `GET /api/public/info/jobs` fails
- **THEN** 讀取失敗 and 重試 are shown, and selecting 重試 requests the list again


<!-- @trace
source: info-page-jobs
updated: 2026-12-27
code:
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/game/forgeRecipes.ts
  - frontend/package.json
  - frontend/.prettierignore
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Missions/CompletedMissions.cs
  - backend/EndlessBattle.Tests/Infrastructure/RefineStoneRecipeContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - scripts/check-test-rules.sh
  - backend/EndlessBattle.Tests/TestContent/recipes.json
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - frontend/src/ui/kit/TopBar.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - backend/EndlessBattle.Domain/Items/Recipe.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - frontend/src/ui/info/info.css
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/game/stageModel.ts
  - docs/art/prompts/demo/RefineStones.md
  - backend/EndlessBattle.Tests/Content/MagicKingdomTables.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/info/sex.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/FileContentDraftStore.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Tests/Support/HonourExampleContent.cs
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/ui/info/PhrasedText.tsx
  - backend/EndlessBattle.Tests/Content/DoomKingdomStructureTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineStoneRecipesTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs
  - scripts/test-rules.tsv
  - frontend/src/ui/info/useInfoRoute.ts
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - tools/content-sheet/src/testing/paths.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CodecRoundTrip.cs
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/DoomKingdomSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - tools/content-sheet/src/testing/sampleContent.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/EquipmentDropsTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - frontend/.storybook/preview.tsx
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/game/forge.ts
  - frontend/src/game/forgeResults.ts
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - frontend/src/ui/kit/LevelTag.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Infrastructure/Content/MissionSummaryCodec.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AttackSkillIdTests.cs
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - frontend/src/game/infoJobPage.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/EquipmentDropTests.cs
  - frontend/src/game/infoJobs.ts
  - frontend/src/game/infoPath.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/eslint.config.js
  - frontend/src/game/skillEffectTable.ts
  - backend/content/recipes.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/render/skillEffects/shapes.ts
  - frontend/src/ui/info/JobCard.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - frontend/src/ui/adventure/EffectLayer.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/ContentRecordServiceTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Content/WildFrontierStructureTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/game/skillEffects.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminOpenApiTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContentFileFormatterTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/render/skillEffects/magic.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/tsconfig.app.json
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/content/jobs.json
  - frontend/src/api/infoData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - frontend/src/ui/forge/ForgeCard.tsx
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/ItemCodecTests.cs
  - frontend/src/ui/info/SkillRow.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - frontend/src/game/missionPlaque.ts
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminDraftEndpoints.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/statDetail.ts
  - CLAUDE.md
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/EndlessBattle.Tests/Content/RestrictedZoneStructureTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/info/GrowthTable.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/info/InfoTag.tsx
  - admin/src/content/jobs/testData.ts
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/kit/BackButton.stories.tsx
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Jobs/InfoJobService.cs
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/ui/adventure/useEffectMotion.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/vite.config.ts
  - frontend/src/ui/kit/Amount.tsx
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/info/useInfoJobs.ts
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Tests/Infrastructure/UnreadableContentTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - frontend/src/render/skillEffects/support.ts
  - admin/src/content/skills/skillsOfEveryShape.ts
  - admin/src/content/skills/partSkills.ts
  - frontend/src/render/skillEffects/index.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - backend/EndlessBattle.Tests/Content/UnusedMaterialsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - frontend/src/game/petPose.ts
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/game/jobTexts.ts
  - docs/art/prompts/demo/UiKit.md
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Content/OldPlaceDrops.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/ui/forge/RecipeCard.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/RestrictedZoneSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Content/WildFrontierSkillPartsTests.cs
  - frontend/src/render/skillEffects/colors.ts
  - frontend/src/game/damagePushes.ts
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - frontend/src/ui/info/JobArt.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/forge/testing.ts
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/render/skillEffects/physical.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - scripts/check.sh
  - frontend/src/ui/kit/kit.css
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/forge/SourceList.tsx
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/pnpm-workspace.yaml
  - frontend/src/motion/timings.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - admin/src/api/request.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Domain/Forge/RefineStoneRecipes.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/render/skillEffects/brush.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/Dockerfile
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/TestContent/missions.json
  - scripts/check_nine_slice.py
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - backend/EndlessBattle.Tests/Content/SkillPartText.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Content/MagicKingdomSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - frontend/src/ui/kit/StoryStage.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentCreateTests.cs
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/EndlessBattle.Tests/Support/DeliveryMissionContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - frontend/src/ui/kit/LevelRow.tsx
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/App.tsx
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/InfoWindow.tsx
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/.storybook/main.ts
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - frontend/src/ui/info/JobSection.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - admin/src/report/jobAbilities.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Support/HighestRandom.cs
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/api/schema.ts
tests:
  - frontend/src/ui/info/InfoPage.test.tsx
  - admin/src/content/shared/invalidDraft.test.tsx
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/infoJobPage.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/BackButton.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/App.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/battleSprites.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/infoData.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/api/characterData.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - tools/content-sheet/src/contentFile.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/test/honourContent.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/ui/kit/PanelButton.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/test/setup.ts
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/test/officialContent.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
-->

---
### Requirement: Job detail window of the information page

`/info/jobs/<job id>` SHALL show that job's detail over the job list. At 768 pixels or more it SHALL be a window below the header with a close control outside its top right corner, and selecting the area outside the window SHALL close it; below 768 it SHALL fill the page under a title bar reading 職業 with the close control. While a detail is open the job list SHALL be hidden and SHALL NOT scroll; closing SHALL show the list again at the scroll position it was left at, with the address `/info/jobs` (keeping `?view=growth`). When the detail was reached from another detail, a back control SHALL be shown and SHALL return to the previous one; the control SHALL NOT be shown for a detail opened from the list or from its address.

The top of the detail SHALL stay in place while the rest scrolls: the job's background image with the portrait standing in it and a 男｜女 switch that changes the portrait. The top SHALL take at most half of the height available to the detail, so that the scrolling part can always be reached. While a detail is open the header's controls SHALL NOT take keyboard focus, and when a detail opened from the list is closed, focus SHALL return to the card or job name that opened it. Moving to another job, or back, SHALL return the scrolling part to its top. Below the top, in this order:

1. The name, the English name, the tier as 一階, 二階 and so on, and the description.
2. 基本 — 轉職條件: the change conditions as on the card, or 創角時可選 for a job with none; 主要能力: the job's stat chips joined by 、; 普通攻擊: 物理, 魔法 or 物理＋魔法; 職業補正: one entry per job bonus, with the names and signs the job detail of the game uses, joined by 、; and, for a first-tier job only, 起始 HP／SP as `<HP>／<SP>`.
3. 可轉職: one control per job whose proficiency requirements name this job; 轉職自: one control per job named in this job's proficiency requirements, in the requirements' order. Selecting one SHALL open that job's detail. A list that is empty SHALL NOT be shown.
4. 每級成長 — the six growth values as in the growth view, with the stat chips' values emphasised.
5. 能力計算 — in this order: 物理傷害上限 and 魔法傷害上限 from the job's physical and magic weights (a side whose weights are all 0 SHALL have no row), each with the note 裝備物理攻擊每 1 點 +1% or 裝備魔法攻擊每 1 點 +1%; 傷害下限 as `上限的 <stability>%`; 暴擊傷害 as `物理 <n>%、魔法 <n>%`; 物理護甲 and 魔法護甲; then 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗 and 異常狀態抵抗 from its combat weights, omitting a value with no weight. Each weighted row SHALL be written as the weighted stats joined by ＋ in the order 力量, 智力, 敏捷, 精神, each as `<stat> × <weight>`, with a weight of 1 written `× 1`.
6. 熟練度獎勵 — one cell for each of the five proficiency levels with that level's bonuses joined by 、 and 累計 followed by the total proficiency needed from level 0 to reach it.
7. 技能 — one row per skill of the job in the response's order: icon, name, a tag (奧義 for the mastery skill, otherwise 被動 for a passive skill, otherwise the text of its role row), the description, and — for a skill with more than one level — `Lv <level> / <maximum>` and a level control from 1 to the maximum starting at 1. Beside them, for the chosen level: the skill's information rows other than the role row and the effect rows, each with its label; then 習得費用 (at level 1) or 升級費用 (above level 1) with that level's money, or for the mastery skill 習得 with 熟練度 Lv 5 instead of a cost; then one line per effect row. Changing one skill's level SHALL NOT change another's.

A job without a portrait, a background or a skill icon in the manifest SHALL show that kind's placeholder.

#### Scenario: Opening and closing keeps the list in place

- **GIVEN** the job list scrolled down to the second tier
- **WHEN** the visitor opens a second-tier job and then selects the close control
- **THEN** the detail closes, the address is `/info/jobs` and the list is at the same scroll position

#### Scenario: Focus returns to the opener

- **GIVEN** the detail of 劍士 opened from its card
- **WHEN** the visitor closes the detail
- **THEN** the card of 劍士 has keyboard focus

#### Scenario: Back through the jobs visited

- **GIVEN** the detail of 戰士 opened from the list
- **WHEN** the visitor selects 騎士 under 可轉職, then 樂手 under 轉職自, then the back control twice
- **THEN** the details shown are 騎士, 樂手, 騎士 and 戰士 in turn, each starting at its top, and no back control is shown on 戰士

#### Scenario: Rows of 能力計算

##### Example: the damage rows follow the two weight sets

| Physical weights | Magic weights | 物理傷害上限 | 魔法傷害上限 |
| --- | --- | --- | --- |
| strength 1.5, agility 0.3 | intelligence 0.6, spirit 0.2 | 力量 × 1.5＋敏捷 × 0.3 | 智力 × 0.6＋精神 × 0.2 |
| agility 1, strength 0.6 | intelligence 0.6, spirit 0.2 | 力量 × 0.6＋敏捷 × 1 | 智力 × 0.6＋精神 × 0.2 |
| strength 1 | none | 力量 × 1 | no row |

##### Example: the rows that are not weights

- **GIVEN** a job with stability 55 and critical damage physical 170, magic 130
- **WHEN** its detail is shown
- **THEN** 傷害下限 reads 上限的 55% and 暴擊傷害 reads 物理 170%、魔法 130%

#### Scenario: Links between jobs

- **GIVEN** a list where 騎士 requires 戰士 level 3 and 樂手 level 3, and 劍士 requires 戰士 level 3
- **WHEN** the visitor opens the detail of 戰士
- **THEN** 可轉職 offers 劍士 and 騎士, no 轉職自 is shown, and selecting 騎士 opens its detail, whose 轉職自 offers 戰士 and 樂手

#### Scenario: Basic rows of a first-tier and a second-tier job

##### Example: 基本

| Job | 轉職條件 | 起始 HP／SP |
| --- | --- | --- |
| first tier, no requirement, starting HP 350 and SP 60 | 創角時可選 | 350／60 |
| second tier requiring 戰士 level 3 | 戰士熟練度 Lv 3 | not shown |

#### Scenario: Proficiency cells

- **GIVEN** a job whose proficiency level costs are 4000, 6000, 9000, 13000 and 18000 and whose level bonuses are strength +1%, +1.5%, +2%, +2.5% and +3% at levels 1 to 5
- **WHEN** its detail is shown
- **THEN** the five cells show 力量 +1% 累計 4,000, 力量 +1.5% 累計 10,000, 力量 +2% 累計 19,000, 力量 +2.5% 累計 32,000 and 力量 +3% 累計 50,000

#### Scenario: Reading a skill at another level

- **GIVEN** the detail of a job that teaches a skill with 10 levels whose level 1 costs 5000 and level 6 costs 320000
- **WHEN** the visitor moves that skill's level control from 1 to 6
- **THEN** the skill shows Lv 6 / 10, the level-6 rows, 升級費用 320,000 instead of 習得費用 5,000, and the other skills keep their own level

#### Scenario: The mastery skill

- **GIVEN** a job whose last skill is its mastery skill with one level
- **WHEN** its detail is shown
- **THEN** that skill has the tag 奧義, no level control, and 習得 熟練度 Lv 5 in place of a cost

<!-- @trace
source: info-page-jobs
updated: 2026-12-27
code:
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Api/PetEndpointsTests.cs
  - frontend/src/game/forgeRecipes.ts
  - frontend/package.json
  - frontend/.prettierignore
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Application/Missions/CompletedMissions.cs
  - backend/EndlessBattle.Tests/Infrastructure/RefineStoneRecipeContentTests.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - scripts/check-test-rules.sh
  - backend/EndlessBattle.Tests/TestContent/recipes.json
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - frontend/src/ui/shop/ShopInterior.css
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - frontend/src/ui/kit/StatTag.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - frontend/src/ui/kit/TopBar.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Forge/SynthesisTests.cs
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - backend/EndlessBattle.Domain/Items/Recipe.cs
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/ui/kit/MoneyPill.stories.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterTargetTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillValueNamesTests.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - frontend/src/ui/info/info.css
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - frontend/src/ui/kit/StatusTag.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/kit/Tabs.stories.tsx
  - frontend/src/ui/kit/BackButton.tsx
  - frontend/src/game/stageModel.ts
  - docs/art/prompts/demo/RefineStones.md
  - backend/EndlessBattle.Tests/Content/MagicKingdomTables.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CastAmplifyTests.cs
  - frontend/src/ui/kit/Panel.stories.tsx
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/info/sex.ts
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - frontend/src/game/battleSprites.ts
  - frontend/src/api/forgeData.ts
  - frontend/src/ui/adventure/useMissionPlaque.ts
  - backend/EndlessBattle.Tests/Application/MercenaryServiceTests.cs
  - backend/EndlessBattle.Infrastructure/Content/FileContentDraftStore.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ElementalSwordsmanPremiseTests.cs
  - frontend/src/game/forgeCards.ts
  - backend/EndlessBattle.Tests/Support/HonourExampleContent.cs
  - frontend/src/ui/adventure/MissionPlaque.tsx
  - frontend/src/ui/info/PhrasedText.tsx
  - backend/EndlessBattle.Tests/Content/DoomKingdomStructureTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineStoneRecipesTests.cs
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/kit/icons.tsx
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Tests/Content/MagicKingdomMonstersTests.cs
  - scripts/test-rules.tsv
  - frontend/src/ui/info/useInfoRoute.ts
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - tools/content-sheet/src/testing/paths.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Battle/ActionFinishTests.cs
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Tests/Content/HexerJobTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/CodecRoundTrip.cs
  - admin/src/content/items/itemsOfEveryShape.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Content/DoomKingdomSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - frontend/src/ui/kit/classes.ts
  - tools/content-sheet/src/testing/sampleContent.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/EquipmentDropsTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentMonstersTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/NextHitTests.cs
  - backend/EndlessBattle.Tests/Support/AdminContentDirectories.cs
  - frontend/.storybook/preview.tsx
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - frontend/src/game/forge.ts
  - frontend/src/game/forgeResults.ts
  - backend/EndlessBattle.Tests/Content/PriestSkillsTests.cs
  - docs/art/prompts/demo/AssetsJBg.md
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Api/SkillEndpointsTests.cs
  - frontend/src/ui/kit/LevelTag.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminWorldTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeListService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminItemTests.cs
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Infrastructure/Content/MissionSummaryCodec.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Tests/Content/MageSkillsTests.cs
  - frontend/src/ui/info/JobDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/AttackSkillIdTests.cs
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Tests/Content/AssassinSkillsTests.cs
  - frontend/src/game/infoJobPage.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/EquipmentDropTests.cs
  - frontend/src/game/infoJobs.ts
  - frontend/src/game/infoPath.ts
  - frontend/src/ui/adventure/AdventureStage.css
  - backend/EndlessBattle.Tests/Infrastructure/MonsterCodecTests.cs
  - frontend/src/ui/character/CharacterScreen.css
  - backend/EndlessBattle.Tests/Domain/Battle/StackingStatChangeTests.cs
  - frontend/eslint.config.js
  - frontend/src/game/skillEffectTable.ts
  - backend/content/recipes.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - frontend/src/render/skillEffects/shapes.ts
  - frontend/src/ui/info/JobCard.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - frontend/src/ui/adventure/EffectLayer.tsx
  - backend/EndlessBattle.Api/Endpoints/AdventureEndpoints.cs
  - backend/EndlessBattle.Tests/Application/ContentRecordServiceTests.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/adventure/AdventurePet.css
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - frontend/src/ui/kit/PanelButton.stories.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleDelayedStrikeTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/EndlessBattle.Tests/Content/WildFrontierStructureTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterPhysicalStrikeTests.cs
  - frontend/src/game/jobPages.ts
  - frontend/src/game/skillEffects.ts
  - frontend/src/ui/shop/ShopInterior.tsx
  - frontend/src/game/monsterPose.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminOpenApiTests.cs
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/ContentFileFormatterTests.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - frontend/src/render/skillEffects/magic.ts
  - frontend/src/ui/kit/StatTag.stories.tsx
  - frontend/src/game/battlePlayback.ts
  - frontend/tsconfig.app.json
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/content/jobs.json
  - frontend/src/api/infoData.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - frontend/src/ui/forge/ForgeCard.tsx
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Tests/Infrastructure/ItemCodecTests.cs
  - frontend/src/ui/info/SkillRow.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - backend/EndlessBattle.Tests/Content/KnightSkillsTests.cs
  - frontend/.storybook/storybook.lock
  - frontend/src/ui/adventure/AdventurePet.tsx
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Content/TamerSkillScenarioTests.cs
  - frontend/src/game/missionPlaque.ts
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminDraftEndpoints.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterMagicDrainTests.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Application/WorldServiceTests.cs
  - frontend/src/ui/kit/Slider.stories.tsx
  - frontend/src/game/statDetail.ts
  - CLAUDE.md
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - backend/EndlessBattle.Tests/Content/OfficialLiberationContentTests.cs
  - frontend/src/ui/forge/ForgeScreen.tsx
  - backend/EndlessBattle.Tests/Content/RestrictedZoneStructureTests.cs
  - backend/EndlessBattle.Tests/Content/CentralContinentTables.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Tests/Content/ItemTableTests.cs
  - frontend/src/api/adventureData.ts
  - frontend/src/ui/info/GrowthTable.tsx
  - frontend/src/ui/shop/ShopScreen.tsx
  - backend/EndlessBattle.Tests/Api/ActiveMissionsResponseTests.cs
  - frontend/src/ui/info/InfoTag.tsx
  - admin/src/content/jobs/testData.ts
  - frontend/src/ui/kit/LevelRow.stories.tsx
  - frontend/src/ui/kit/RequirementTag.tsx
  - frontend/src/ui/kit/BackButton.stories.tsx
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Content/HexerSkillsTests.cs
  - frontend/src/ui/adventure/MissionPlaque.css
  - frontend/src/assets/ui/grain.webp
  - backend/EndlessBattle.Application/Jobs/InfoJobService.cs
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - frontend/src/ui/adventure/useEffectMotion.ts
  - frontend/src/ui/forge/ForgePage.css
  - frontend/vite.config.ts
  - frontend/src/ui/kit/Amount.tsx
  - backend/content/monsters.json
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - frontend/src/ui/info/useInfoJobs.ts
  - frontend/src/ui/kit/Button.tsx
  - frontend/src/ui/kit/PanelButton.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/PetReviveSettlementTests.cs
  - frontend/src/ui/kit/Panel.tsx
  - backend/EndlessBattle.Tests/Infrastructure/UnreadableContentTests.cs
  - backend/EndlessBattle.Tests/Content/MinstrelSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Forge/RefineTests.cs
  - frontend/src/render/skillEffects/support.ts
  - admin/src/content/skills/skillsOfEveryShape.ts
  - admin/src/content/skills/partSkills.ts
  - frontend/src/render/skillEffects/index.ts
  - frontend/src/ui/kit/RoundButton.tsx
  - backend/EndlessBattle.Tests/Content/UnusedMaterialsTests.cs
  - backend/EndlessBattle.Tests/Content/TamerReviveBattleTests.cs
  - frontend/src/game/petPose.ts
  - frontend/src/ui/honour/HonourScreen.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/game/jobTexts.ts
  - docs/art/prompts/demo/UiKit.md
  - backend/EndlessBattle.Tests/Content/CompanionTableTests.cs
  - backend/EndlessBattle.Tests/Content/OldPlaceDrops.cs
  - backend/EndlessBattle.Tests/Domain/Battle/PetAssistTests.cs
  - frontend/src/ui/forge/RecipeCard.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterEffectTargetTests.cs
  - backend/EndlessBattle.Tests/Content/ElementalSwordsmanJobTests.cs
  - backend/EndlessBattle.Tests/Content/RestrictedZoneSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/SkillCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleReflectTests.cs
  - backend/EndlessBattle.Tests/Api/MapOfflineReportTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillActivationRateTests.cs
  - frontend/src/game/itemSources.ts
  - frontend/src/ui/adventure/DamageNumbers.tsx
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Content/WildFrontierSkillPartsTests.cs
  - frontend/src/render/skillEffects/colors.ts
  - frontend/src/game/damagePushes.ts
  - backend/EndlessBattle.Tests/Content/OfficialItemStatsTests.cs
  - frontend/src/ui/info/JobArt.tsx
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/ForgeEndpoints.cs
  - frontend/src/ui/forge/testing.ts
  - frontend/src/ui/kit/Button.stories.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/kit/DialogueBox.stories.tsx
  - frontend/src/render/skillEffects/physical.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/adventure/renderAdventure.tsx
  - frontend/src/ui/forge/RefineCard.tsx
  - backend/EndlessBattle.Tests/Content/HexerSkillsBattleTests.cs
  - scripts/check.sh
  - frontend/src/ui/kit/kit.css
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Infrastructure/RemovedPlaceAndItemFieldsTests.cs
  - frontend/src/ui/kit/RoundButton.stories.tsx
  - backend/EndlessBattle.Tests/Content/TierTwoTamerContentTests.cs
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - frontend/src/ui/adventure/AdventureScreen.css
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Application/Missions/MissionBoardReader.cs
  - frontend/src/ui/forge/SourceList.tsx
  - backend/EndlessBattle.Tests/Content/TamerSkillsBattleTests.cs
  - frontend/pnpm-workspace.yaml
  - frontend/src/motion/timings.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - admin/src/api/request.ts
  - backend/EndlessBattle.Application/World/WorldService.cs
  - frontend/src/ui/kit/ProgressBar.tsx
  - backend/EndlessBattle.Domain/Forge/RefineStoneRecipes.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - frontend/src/ui/adventure/AdventureStage.tsx
  - frontend/src/render/skillEffects/brush.ts
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/adventure/AdventureMap.tsx
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RandomElementTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/Dockerfile
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/TestContent/missions.json
  - scripts/check_nine_slice.py
  - backend/EndlessBattle.Tests/Domain/Battle/CountsAsNormalAttackTests.cs
  - backend/EndlessBattle.Application/Missions/ActiveMissionsReader.cs
  - backend/EndlessBattle.Tests/Content/SkillPartText.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Tests/Content/MagicKingdomSkillsBattleTests.cs
  - backend/EndlessBattle.Tests/Content/FighterSkillsTests.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/adventure/SkillEffects.stories.tsx
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - frontend/src/ui/kit/StoryStage.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentCreateTests.cs
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/EndlessBattle.Tests/Support/DeliveryMissionContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleExecuteTests.cs
  - frontend/src/ui/kit/LevelRow.tsx
  - frontend/src/ui/adventure/BattleSpriteFigure.tsx
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - frontend/src/ui/App.tsx
  - frontend/src/ui/kit/MoneyPill.tsx
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/InfoWindow.tsx
  - backend/EndlessBattle.Domain/Forge/Synthesis.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Application/Missions/MissionService.cs
  - frontend/src/ui/forge/RecipeCards.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - backend/EndlessBattle.Tests/Api/HonourResponseTests.cs
  - backend/EndlessBattle.Api/Endpoints/WorldEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/.storybook/main.ts
  - frontend/src/ui/kit/LevelTag.stories.tsx
  - DESIGN.md
  - backend/EndlessBattle.Tests/Domain/Battle/MonsterSkillPartsTests.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - frontend/src/ui/info/JobSection.tsx
  - frontend/src/ui/shop/MenuPage.tsx
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentUpdateTests.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/adventure/useStageMarks.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - admin/src/report/jobAbilities.ts
  - frontend/src/ui/kit/Tabs.tsx
  - backend/EndlessBattle.Tests/Api/EconomyEndpointsTests.cs
  - frontend/src/game/missions.ts
  - backend/EndlessBattle.Tests/Support/HighestRandom.cs
  - frontend/src/ui/kit/RequirementTag.stories.tsx
  - frontend/src/api/schema.ts
tests:
  - frontend/src/ui/info/InfoPage.test.tsx
  - admin/src/content/shared/invalidDraft.test.tsx
  - frontend/src/ui/adventure/EffectLayer.test.tsx
  - frontend/src/game/battleEvents.test.ts
  - frontend/src/ui/adventure/OfflineSummary.test.tsx
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/game/battlePlayback.test.ts
  - frontend/src/ui/adventure/AdventureSettings.test.tsx
  - frontend/src/ui/forge/ForgeRefine.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/ui/adventure/AdventureMissions.test.tsx
  - frontend/src/game/infoJobPage.test.ts
  - frontend/src/ui/ForgeSourceVisits.test.tsx
  - frontend/src/game/monsterPose.test.ts
  - frontend/src/ui/kit/RequirementTag.test.tsx
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/forgeCards.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/adventure/MissionPlaque.test.tsx
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/ui/kit/BackButton.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/ui/kit/DialogueBox.test.tsx
  - frontend/src/ui/kit/LevelRow.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/shop/ShopMenu.test.tsx
  - frontend/src/ui/App.test.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/forge/ForgeSources.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/battleSprites.test.ts
  - frontend/src/game/keptOfflineReport.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/ui/theme.test.ts
  - frontend/src/api/infoData.test.ts
  - frontend/src/render/contentAssets.test.ts
  - frontend/src/ui/adventure/AdventureMap.test.tsx
  - frontend/src/ui/kit/Slider.test.tsx
  - frontend/src/game/skillEffects.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/api/characterData.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/ui/forge/ForgeSynthesis.test.tsx
  - tools/content-sheet/src/contentFile.test.ts
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/test/honourContent.ts
  - frontend/src/game/itemSources.test.ts
  - frontend/src/ui/kit/PanelButton.test.tsx
  - admin/src/content/items/ItemStoneRefineKey.test.tsx
  - frontend/src/ui/kit/RoundButton.test.tsx
  - frontend/src/ui/kit/Button.test.tsx
  - frontend/src/test/setup.ts
  - frontend/src/ui/companions/HallPage.test.tsx
  - frontend/src/api/forgeData.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - frontend/src/game/offlineSummary.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/game/jobPages.test.ts
  - tools/content-sheet/src/cli.test.ts
  - admin/src/test/officialContent.ts
  - frontend/src/game/stageEffects.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/content/skills/SkillEffect.test.tsx
  - frontend/src/game/missionPlaque.test.ts
  - frontend/src/game/petPose.test.ts
  - frontend/src/ui/forge/ForgeMerge.test.tsx
  - frontend/src/ui/kit/MoneyPill.test.tsx
  - frontend/src/game/stageModel.test.ts
  - frontend/src/ui/honour/HonourScreen.test.tsx
  - frontend/src/ui/kit/Tabs.test.tsx
-->

---
### Requirement: Monster list of the information page

The monster section SHALL show a filter panel and, under it, one block per place. The filter panel SHALL have the title 怪物, a search field with the placeholder 怪物名稱 and, once it holds text, a button that clears it; one choice per public area; and, under the label 星數, the star levels of the selected area, from 1 to the number of star levels that area has; with search text, from 1 to the largest number among the public areas. The data comes from `GET /api/public/info/monsters` (capability `public-game-data`).

Without search text the list SHALL show the places of the selected area, in the data's order. With search text it SHALL show, from every area, the monsters whose name contains the text, still grouped by place, with no area marked as selected; selecting an area SHALL clear the search text. A place with no monster to show SHALL be left out. When nothing matches, the list SHALL be replaced by a panel reading 沒有「<text>」.

Each place block SHALL have a heading over the place's battle background with the place's name, its level range at the selected star level written as `Lv <minimum>～<maximum>`, and its sub-place names joined by 、. Under the heading SHALL be one card per monster met there at the selected star level (a monster whose data has no entry for that star level is not met there at it). With search text, a monster whose name matches SHALL be listed even when it is not met at the selected star level: its card SHALL then show its level range at the lowest star level it is met at and a mark beside the 稀有 mark's place — `<lowest> 星起` when its lowest star level is above the selected one, and `<lowest>～<highest> 星` (`<lowest> 星` when both are equal) when its highest star level is below the selected one — and selecting it SHALL open its detail at that star level. Each card shows: the monster's picture, its name, its level range at the selected star level followed by its element as `<element name>屬性`, and the mark 稀有 when its rarity is rare. A range whose two ends are equal SHALL be written as the one number. A monster or place without a picture SHALL show the placeholder of that kind. Selecting a card SHALL open that monster's detail. At 768 pixels or more the cards SHALL fill each row with as many as fit; below 768 there SHALL be two to a row.

While the data is loading the section SHALL show 讀取中; when the request fails it SHALL show 讀取失敗 with a 重試 button that requests it again.

#### Scenario: Places of the selected area

- **GIVEN** monster data with the areas 中央大陸 and 魔法王國, where 中央平原 belongs to 中央大陸 and 魔法森林 to 魔法王國
- **WHEN** the monster section is opened
- **THEN** 中央大陸 is selected, the block of 中央平原 is shown and the block of 魔法森林 is not

#### Scenario: Selecting another area

- **GIVEN** the data of the previous scenario
- **WHEN** the visitor selects 魔法王國
- **THEN** the block of 魔法森林 is shown, the block of 中央平原 is not, and the address is `/info/monsters?area=magic`

#### Scenario: A place heading and a card

- **GIVEN** a place 中央平原 with the sub-places 香茅綠地 and 綠風草地 whose levels are 1 to 5 at star level 1 and 13 to 17 at star level 2, and a rare monster 史萊姆王 of element 水 met there at levels 2 to 2 at star level 1 and 14 to 14 at star level 2
- **WHEN** the list is shown at star level 1 and then at star level 2
- **THEN** the heading and the card read as in the example

##### Example: text per star level

| Star level | Heading | Card |
| --- | --- | --- |
| 1 | 中央平原, `Lv 1～5`, 香茅綠地、綠風草地 | 稀有, 史萊姆王, `Lv 2　水屬性` |
| 2 | 中央平原, `Lv 13～17`, 香茅綠地、綠風草地 | 稀有, 史萊姆王, `Lv 14　水屬性` |

#### Scenario: A common monster has no mark

- **GIVEN** a monster whose rarity is common
- **WHEN** its card is shown
- **THEN** the card has no 稀有 mark

#### Scenario: Searching across areas

- **GIVEN** monster data where 火龍 is met in a place of 中央大陸, 冰龍 in a place of 魔法王國 and 史萊姆 in a place of 中央大陸
- **WHEN** the visitor types 龍 in the search field
- **THEN** the cards of 火龍 and 冰龍 are shown under their places, the card of 史萊姆 is not, and no area is marked as selected

#### Scenario: Nothing matches

- **WHEN** the visitor types 不存在 in the search field
- **THEN** the list is replaced by the text 沒有「不存在」

#### Scenario: Selecting an area clears the search

- **GIVEN** a visitor who typed 龍 in the search field
- **WHEN** the visitor selects 魔法王國
- **THEN** the search field is empty and the places of 魔法王國 are shown

#### Scenario: Clearing the search

- **GIVEN** a visitor on 中央大陸 who typed 龍 in the search field
- **WHEN** the visitor selects the clear button
- **THEN** the search field is empty and the places of 中央大陸 are shown

#### Scenario: The request fails

- **GIVEN** the request for the monster data fails
- **WHEN** the monster section is opened
- **THEN** 讀取失敗 and a 重試 button are shown, and selecting 重試 requests the data again





<!-- @trace
source: review-gaps-batch
updated: 2026-12-27
code:
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/game/infoPath.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/game/infoItemPage.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - docs/art/prompts/demo/MagicStones.md
  - backend/EndlessBattle.Tests/Application/InfoItemServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InfoMonsterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/infoMonsters.ts
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/info/MonsterDetail.tsx
  - CLAUDE.md
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/info/InfoPage.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/api/infoItemData.ts
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/infoMonsterPage.test.ts
-->

---

#### Scenario: An area with fewer than five star levels

- **GIVEN** monster data whose only area has 2 star levels
- **WHEN** the monster section is opened
- **THEN** the list is shown and the star levels offered are 1 and 2

#### Scenario: A monster met only from a higher star level

- **GIVEN** a place with the monsters 史萊姆, whose data has the star levels 1 to 5, and 暗影獵手, whose data has the star levels 3 to 5
- **WHEN** the list is shown at star level 2 and then at star level 3
- **THEN** the place's block has only 史萊姆 at star level 2 and both monsters at star level 3

#### Scenario: Searching finds a monster of a higher star level

- **GIVEN** the list at star level 1 and a monster 暗影獵手 whose data has the star levels 3 to 5, with levels 30 to 32 at star level 3
- **WHEN** the visitor searches 暗影
- **THEN** the card of 暗影獵手 is listed with `Lv 30～32` and the mark `3 星起`, and selecting it opens its detail at star level 3

#### Scenario: Searching finds a monster that stops at a lower star level

- **GIVEN** the list at star level 5 and a monster 草原鼠 whose data has the star levels 1 and 2, with levels 1 to 3 at star level 1
- **WHEN** the visitor searches 草原
- **THEN** the card of 草原鼠 is listed with `Lv 1～3` and the mark `1～2 星`, and selecting it opens its detail at star level 1

#### Scenario: A place with nothing to meet at the star level

- **GIVEN** a place whose only monster has the star levels 3 to 5
- **WHEN** the list is shown at star level 1
- **THEN** the place's block is left out

---
### Requirement: Monster detail window of the information page

A monster's detail SHALL open in the same window as a job's detail: over the list on a viewport 768 pixels wide or more, closed by its ✕ or by selecting outside it; as a full page with a title bar reading 怪物 below 768. The list under it SHALL keep its scroll position and SHALL NOT scroll while the detail is open; closing SHALL return keyboard focus to the card that opened it. The top part SHALL show the battle background of the monster's place with the monster's picture over it and SHALL stay in place while the rest scrolls.

Below it the detail SHALL show:

- the monster's name, its element as `<element name>屬性`, the mark 稀有 when its rarity is rare, and where it is met: the place's name, followed by a full-width space and its sub-place names joined by 、 when the monster's `subPlaces` is not empty;
- 技能: one entry per skill with its name, `發動率 <rate>%` and the texts of its effect rows at the selected star level, or 沒有技能 when the monster has none;
- 能力: the level range at the selected star level as `Lv <minimum>～<maximum>`, a choice of the star levels the monster's data has under the label 星數 that is the same selection as the list's, and the values HP, SP, 物理傷害, 魔法傷害, 物理護甲, 魔法護甲, 力量, 智力, 敏捷, 精神, 經驗 and 金錢, each written as `<minimum>～<maximum>` with thousands separators, or as the one number when both are equal;
- 掉落: the monster's drops at the selected star level and its place's drops in one list ordered from the highest chance to the lowest (among equal chances the monster's first, then content order), each with the item's picture, its name and its chance. A drop limited to monster levels that the selected star level's range does not touch SHALL be left out.

A chance SHALL be 100 divided by the drop's denominator, written as a percentage: at 1% or more with one decimal and a trailing `.0` removed, below 1% with two significant digits.

#### Scenario: Opening a detail

- **GIVEN** the monster list at star level 2
- **WHEN** the visitor selects the card of 史萊姆王, whose id is `monster-7`
- **THEN** the detail of 史萊姆王 is open, the address is `/info/monsters/monster-7?area=<the first area>&stars=2` (史萊姆王 is met in the first area), and the list under it has not moved

#### Scenario: Closing returns to the list

- **GIVEN** the detail of 史萊姆王 opened from its card
- **WHEN** the visitor selects ✕
- **THEN** the detail is closed, the address is `/info/monsters?stars=2` and keyboard focus is on the card of 史萊姆王

#### Scenario: Where the monster is met

- **GIVEN** a place 中央平原 with the sub-places 香茅綠地 and 綠風草地
- **WHEN** the detail is shown for a monster with the `subPlaces` of the example
- **THEN** the line under its name reads as in the example

##### Example: place line

| subPlaces | Line |
| --- | --- |
| (empty) | 中央平原 |
| 香茅綠地 | 中央平原　香茅綠地 |

#### Scenario: Stats follow the star level

- **GIVEN** a monster whose star level 1 has levels 3 to 4 with health points 110 and 116, experience 55 and 58 and money 22 and 23, and whose star level 2 has levels 15 to 15 with health points 1198 and 1198
- **WHEN** the detail is shown at star level 1 and the visitor then selects star level 2 in the detail
- **THEN** the detail first shows `Lv 3～4`, HP `110～116`, 經驗 `55～58` and 金錢 `22～23`, then `Lv 15` and HP `1,198`, and the address carries `stars=2`

#### Scenario: Skills

- **GIVEN** a monster with the skill 火球 at activation rate 15 whose effect rows at star level 1 read 魔法傷害 120%, and a monster with no skill
- **WHEN** their details are shown
- **THEN** the first shows 火球, `發動率 15%` and 魔法傷害 120%, and the second shows 沒有技能

#### Scenario: Drops are merged and ordered

- **GIVEN** a monster with its own drop of 甲 at denominator 100 and a place with drops of 乙 at denominator 3 and 丙 at denominator 100
- **WHEN** the detail is shown
- **THEN** the drops read 乙 `33.3%`, 甲 `1%`, 丙 `1%` in that order

#### Scenario: A drop outside the level range is left out

- **GIVEN** a monster at levels 3 to 4 at star level 1 and 15 to 16 at star level 2, with a drop of 丁 limited to monster levels 10 and above
- **WHEN** the detail is shown at star level 1 and then at star level 2
- **THEN** 丁 is not listed at star level 1 and is listed at star level 2

#### Scenario: Writing a chance

##### Example: denominator to text

| denominator | Text |
| --- | --- |
| 1 | 100% |
| 3 | 33.3% |
| 100 | 1% |
| 129 | 0.78% |
| 1296 | 0.077% |

#### Scenario: Phone width

- **WHEN** a monster's detail is shown at a width of 390 pixels
- **THEN** it fills the page under a title bar reading 怪物 with ‹ or ✕ controls, and the document does not scroll sideways

#### Scenario: Opening a monster that is not met at the selected star level

- **GIVEN** the list at star level 1 and a monster whose data has the star levels 3 to 5
- **WHEN** the monster's detail is opened from a link of another detail or by its address
- **THEN** the selected star level becomes 3, the detail offers the star levels 3, 4 and 5, and the address carries `stars=3`

#### Scenario: A place drop limited by monster level

- **GIVEN** a monster at levels 3 to 4 at star level 1 and 15 to 16 at star level 2, whose place lists a drop of 戊 limited to monster levels 10 and above
- **WHEN** the detail is shown at star level 1 and then at star level 2
- **THEN** 戊 is not listed at star level 1 and is listed at star level 2


<!-- @trace
source: monster-own-drops
updated: 2027-01-01
code:
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterDropsTests.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/Admin/MonsterStarRecordTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/content/monsters.json
  - frontend/src/game/infoItemPage.ts
  - tools/content-sheet/src/tables.ts
  - tools/content-sheet/src/testing/sampleContent.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Domain/World/MonsterDrops.cs
  - backend/EndlessBattle.Domain/Content/MonsterStarSettings.cs
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/MonsterStarSettingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/InventoryRulesTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - docs/art/prompts/demo/MonsterDrops.md
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/World/ItemSourceReader.cs
  - admin/src/api/schema.ts
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/infoItemData.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Item addresses of the information page

The item section SHALL be addressed like the other sections: `/info/items` is the item list, `?category=<category>` selects the category and `?source=<shop, drop, recipe or honour>` the way of obtaining, and `/info/items/<item id>` is the list with that item's detail open, keeping both parameters. The categories are written `weapon`, `head`, `body`, `hand`, `foot`, `accessory`, `consumable`, `stone`, `refine-stone`, `material`, `medal` and `key`. The category `weapon` and no source filter are the defaults. No source filter SHALL NOT be written in the address; the category `weapon` SHALL NOT be written in the address of the list and SHALL be written, like any other category, while an item's detail is open. A `category` or `source` value that is not one of these SHALL be replaced by its default, and an item id the data does not contain SHALL be replaced by `/info/items` with the parameters kept. When an item's address is opened without `category`, the list SHALL show the item's own category and the address SHALL be completed with it. These replacements and changing the category or the source SHALL NOT add a history entry. The search text and the number of items shown SHALL NOT be part of the address.

#### Scenario: Item addresses

- **GIVEN** item data with the weapon `item-1` and the material `item-2`
- **WHEN** an address of the example is opened
- **THEN** the address shown and the view are as in the example

##### Example: where an item address leads

| Address opened | Address shown | View |
| --- | --- | --- |
| `/info/items` | `/info/items` | weapons, every source |
| `/info/items?category=weapon` | `/info/items` | weapons, every source |
| `/info/items?category=material&source=drop` | `/info/items?category=material&source=drop` | dropped materials |
| `/info/items?category=sword&source=gift` | `/info/items` | weapons, every source |
| `/info/items/item-2` | `/info/items/item-2?category=material` | materials with the detail of `item-2` open |
| `/info/items/item-999?source=shop` | `/info/items?source=shop` | weapons the shop sells, no detail |





<!-- @trace
source: review-gaps-batch
updated: 2026-12-27
code:
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/game/infoPath.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/game/infoItemPage.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - docs/art/prompts/demo/MagicStones.md
  - backend/EndlessBattle.Tests/Application/InfoItemServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InfoMonsterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/infoMonsters.ts
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/info/MonsterDetail.tsx
  - CLAUDE.md
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/info/InfoPage.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/api/infoItemData.ts
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/infoMonsterPage.test.ts
-->

---

#### Scenario: A detail opened from a search keeps the list's category

- **GIVEN** item data with the weapon `item-1` and the material `item-2`
- **WHEN** the visitor, on `/info/items`, searches a name, opens the detail of `item-2` from the results and reloads the page
- **THEN** the address is `/info/items/item-2?category=weapon` before and after the reload, and the list under the detail shows the weapons

---
### Requirement: Item list of the information page

With this requirement the item section exists, so the header shows the tab 道具 after 職業 and 怪物. The item section SHALL show a filter panel and the list under it. The filter panel SHALL have the title 道具; a search field with the placeholder 道具名稱 and, once it holds text, a button that clears it; the ways of obtaining 全部, 商店, 掉落, 配方 and 勳章所; and the categories 武器, 頭部, 身體, 手部, 腳部, 飾品, 消耗品, 魔石, 精鍊石, 材料, 勳章 and 鑰匙, each followed by the number of its items that match the selected way of obtaining. The data comes from `GET /api/public/info/items` (capability `public-game-data`).

An item matches 商店 when the shop sells it, 掉落 when a monster or a place drops it, 配方 when a recipe makes it, 勳章所 when an honour exchange gives it, and 全部 always. Without search text the list SHALL show the matching items of the selected category in the data's order. With search text it SHALL show the matching items of every category whose name contains the text, no category SHALL be marked as selected, and the panel SHALL show the count as `<count> 件`; selecting a category SHALL clear the search text. The list SHALL show at most 60 items at first; while more remain, a button 再顯示 `<n>` 件 — n being the smaller of 60 and the number remaining — SHALL show that many more. Changing the category, the way of obtaining or the search text SHALL return to 60. When nothing matches, the list SHALL be replaced by 沒有「<text>」 when there is search text and 沒有符合的道具 otherwise.

Each row SHALL show the item's picture (the item placeholder when it has none) and its name. An item with abilities SHALL show them as tags; an item without SHALL show, in one line, the ways it is obtained joined by 、 — 商店, 掉落, 配方, 勳章所, 寶箱 — or 尚未開放的地區 when only unreleased places drop it, or 目前沒有取得方式 when it has none. Selecting a row SHALL open the item's detail.

An item's abilities SHALL be written as in the example, using the stat names the game's item displays use.

While the data is loading the section SHALL show 讀取中; when the request fails it SHALL show 讀取失敗 with a 重試 button.

#### Scenario: The tab opens the section

- **GIVEN** a visitor on the job list
- **WHEN** the visitor selects the tab 道具
- **THEN** the address is `/info/items` and the item list is shown

#### Scenario: Categories carry counts

- **GIVEN** item data with three weapons, one of them sold by the shop, and two materials, both dropped
- **WHEN** the item section is opened and the visitor then selects 商店
- **THEN** the categories first read 武器 3 and 材料 2, then 武器 1 and 材料 0, and the list shows the one weapon the shop sells

#### Scenario: Searching across categories

- **GIVEN** item data with the weapon 鐵劍, the material 鐵礦 and the weapon 木刀
- **WHEN** the visitor types 鐵 in the search field
- **THEN** 鐵劍 and 鐵礦 are listed, 木刀 is not, the panel reads `2 件` and no category is marked as selected

#### Scenario: Selecting a category clears the search

- **GIVEN** a visitor who typed 鐵 in the search field
- **WHEN** the visitor selects 材料
- **THEN** the search field is empty and the materials are listed

#### Scenario: Sixty at a time

- **GIVEN** a category with 130 matching items
- **WHEN** the section shows it and the visitor selects the button twice
- **THEN** 60 rows and a button 再顯示 60 件 are shown, then 120 rows and a button 再顯示 10 件, then 130 rows and no button

#### Scenario: Nothing matches

- **GIVEN** item data with no key that an honour exchange gives
- **WHEN** the visitor selects 鑰匙 and 勳章所, and then types 不存在 in the search field
- **THEN** the list first reads 沒有符合的道具 and then 沒有「不存在」

#### Scenario: Ability tags

- **WHEN** an item of the example is shown
- **THEN** its tags read as in the example

##### Example: abilities to tags

| Item | Tags |
| --- | --- |
| a weapon with physical attack 15 and agility -5 | 物理攻擊 +15, 敏捷 -5 |
| a stone with a fixed strength of 3 | 力量 +3 |
| a stone with a random strength from 1 to 5 | 力量 +1～5 |
| a refine stone with physical armor from 2 to 4 | 物理護甲 +2～4 |
| a supply restoring 1200 health points | 回復 HP 1,200 |
| an experience capsule of amount 5000 | 經驗 +5,000 |
| a bag expansion of amount 5 | 背包格數 +5 |
| a stone box of amount 3 | 開出魔石 3 顆 |
| a refine box of amount 2 | 開出精鍊石 LV2 1 顆 |
| a pet egg of the place 中央平原 | 孵化 中央平原的怪物 |
| an elixir of experience, multiplier 1.5, 7200 seconds | 經驗 ×1.5, 時間 2 小時 |

#### Scenario: A row without abilities

- **WHEN** a material of the example is shown in the list
- **THEN** the line under its name reads as in the example

##### Example: the line under the name

| Sources | Line |
| --- | --- |
| dropped by a monster, made by a recipe | 掉落、配方 |
| sold by the shop | 商店 |
| opened from a box | 寶箱 |
| only unreleased places drop it | 尚未開放的地區 |
| none | 目前沒有取得方式 |

#### Scenario: The request fails

- **GIVEN** the request for the item data fails
- **WHEN** the item section is opened
- **THEN** 讀取失敗 and a 重試 button are shown, and selecting 重試 requests the data again


<!-- @trace
source: info-page-items
updated: 2026-12-27
code:
  - frontend/src/ui/info/SkillEntry.tsx
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/api/client.ts
  - frontend/src/game/infoPath.ts
  - frontend/src/ui/info/GrowthTable.tsx
  - frontend/src/ui/info/ItemDetail.tsx
  - frontend/src/ui/info/JobCard.tsx
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - frontend/src/game/honour.ts
  - frontend/src/ui/info/ItemSection.tsx
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/game/infoItems.ts
  - frontend/src/ui/info/JobSection.tsx
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - frontend/src/ui/info/FilterPanel.tsx
  - frontend/src/ui/info/JobDetail.tsx
  - frontend/src/ui/info/MonsterSection.tsx
  - frontend/src/ui/info/SectionStatus.tsx
  - frontend/src/ui/info/ItemTags.tsx
  - frontend/src/ui/info/DetailRow.tsx
  - frontend/src/ui/info/useSectionData.ts
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/useInfoJobs.ts
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/ui/info/InfoPage.tsx
  - frontend/src/ui/info/InfoTag.tsx
  - scripts/smoke-compose.sh
  - frontend/src/ui/info/useReturnFocus.ts
  - frontend/src/ui/info/DetailTop.tsx
  - frontend/src/ui/info/DetailWindow.tsx
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/nginx.conf
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/infoItemPage.ts
  - frontend/src/ui/info/DetailSection.tsx
  - frontend/src/ui/info/UnderlineTabs.tsx
  - backend/EndlessBattle.Application/World/InfoGuideService.cs
  - frontend/src/ui/info/InfoWindow.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/info/SectionList.tsx
tests:
  - frontend/src/ui/App.test.tsx
  - frontend/src/ui/info/InfoPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/game/infoItemPage.test.ts
-->

---
### Requirement: Item detail window of the information page

An item's detail SHALL open in the same window as the other details, with a title bar reading 道具 below 768 pixels. Its head SHALL show the item's picture, its name and a line with its category name followed, when the item has a sell price, by a full-width space and 賣出 `<sell price>` 金錢.

Below the head the detail SHALL show, each part only when it has content: 能力 — the ability tags, 魔石孔 with the number of holes when above 0 and 精鍊上限 written `+<refine maximum>` when above 0; 裝備條件 — one tag per required stat with its value; 附帶技能 — the weapon skill's name with `Lv <level>`, `發動率 <rate>%` and the texts of its effect rows.

It SHALL always show 取得方式 with one group per kind of source the item has, in this order:

- 商店: `Lv <shop level>` and `<price> 金錢`;
- 怪物掉落: one row per `monsterDrops` entry with the monster's picture, name, place name and chance; when the entry's `stars` is not null the row SHALL also name its stars, a single star as `<n> 星` and several as `<first>～<last> 星` (or joined by 、 when they are not consecutive);
- 地點掉落: one row per place with its name, its area's name and chance;
- one group per recipe, headed 配方, `成功率 <rate>%` and `<cost> 金錢`, with 一次 `<n>` 個 added when the recipe makes more than one, and one row per material with its picture, name and `× <quantity>`; a material that has no source of its own SHALL carry the note 目前沒有取得方式;
- one group per honour exchange, headed 勳章所, with 一次 `<n>` 個 added when it gives more than one, and one row per cost item with `× <quantity>`;
- 寶箱: one row per box;
- 掉落 with the text 尚未開放的地區 when only unreleased places drop it;
- the text 目前沒有取得方式 when the item has none of the above.

Chances SHALL be written as in the monster detail. When other public items are made from the item, the detail SHALL show 可以做成 with one row per such item.

#### Scenario: Head of the detail

- **WHEN** the detail is shown for the weapon 木刀 with sell price 3 and for a medal 銅勳章
- **THEN** the lines under the names read `武器　賣出 3 金錢` and `勳章`

#### Scenario: Equipment parts

- **GIVEN** a weapon with physical attack 15, one hole, a refine maximum of 3 and a requirement of strength 20
- **WHEN** its detail is shown
- **THEN** 能力 shows 物理攻擊 +15, 魔石孔 1 and 精鍊上限 +3, 裝備條件 shows 力量 20, and there is no 附帶技能

#### Scenario: A material shows only how to get it

- **GIVEN** a material with no abilities and no requirement
- **WHEN** its detail is shown
- **THEN** there is no 能力, 裝備條件 or 附帶技能, and 取得方式 is shown

#### Scenario: Shop and drops

- **GIVEN** an item sold at shop level 3 for 200, dropped by 史萊姆 of 中央平原 at denominator 3 and by the place 中央平原 of 中央大陸 at denominator 100
- **WHEN** its detail is shown
- **THEN** 取得方式 shows 商店 with `Lv 3` and `200 金錢`, 怪物掉落 with 史萊姆, 中央平原 and `33.3%`, and 地點掉落 with 中央平原, 中央大陸 and `1%`, in that order

#### Scenario: Recipes

- **GIVEN** 鐵劍 made by a recipe with success rate 80 and cost 1000 from 鐵礦 × 2 and 木刀 × 1, where 鐵礦 has no source of its own, and 藥水 made three at a time by a recipe with success rate 100 and cost 0
- **WHEN** their details are shown
- **THEN** the first shows a group headed 配方, `成功率 80%` and `1,000 金錢` with the rows 鐵礦 `× 2` carrying 目前沒有取得方式 and 木刀 `× 1`, and the second a group headed 配方, `成功率 100%`, `0 金錢` and 一次 3 個

#### Scenario: Honour exchange and boxes

- **GIVEN** 勳章劍 given by an honour exchange costing 銅勳章 × 13, and 白精鍊石LV1 opened from 精鍊寶盒
- **WHEN** their details are shown
- **THEN** the first shows a group 勳章所 with the row 銅勳章 `× 13`, and the second a group 寶箱 with the row 精鍊寶盒

#### Scenario: No way to obtain

- **WHEN** the detail is shown for an item with no source and for an item only unreleased places drop
- **THEN** the first shows 目前沒有取得方式 and the second shows 掉落 with 尚未開放的地區

#### Scenario: What it is made into

- **GIVEN** 鐵礦 whose `usedIn` holds 鐵劍 and 鐵盾
- **WHEN** its detail is shown
- **THEN** 可以做成 lists 鐵劍 and 鐵盾


<!-- @trace
source: monster-own-drops
updated: 2027-01-01
code:
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - admin/src/content/monsters/testData.ts
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterDropsTests.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - backend/EndlessBattle.Domain/Items/InventoryRules.cs
  - backend/EndlessBattle.Application/Admin/Content/LiberationChecks.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - backend/content/items.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - backend/EndlessBattle.Tests/Domain/Honour/HonourShopTests.cs
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/Admin/MonsterStarRecordTests.cs
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - backend/content/monsters.json
  - frontend/src/game/infoItemPage.ts
  - tools/content-sheet/src/tables.ts
  - tools/content-sheet/src/testing/sampleContent.ts
  - admin/src/content/monsters/monsterFormValues.ts
  - admin/src/content/monsters/MonsterVo.ts
  - backend/content/world.json
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Domain/World/MonsterDrops.cs
  - backend/EndlessBattle.Domain/Content/MonsterStarSettings.cs
  - frontend/src/api/infoMonsterData.ts
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Api/ForgeSourcesEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/MonsterStarSettingsTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/InventoryRulesTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - docs/art/prompts/demo/MonsterDrops.md
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Application/World/ItemSourceReader.cs
  - admin/src/api/schema.ts
  - frontend/src/api/infoItemData.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/infoMonsters.ts
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/World/ItemSourcesTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
tests:
  - frontend/src/api/infoItemData.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/test/fixtures.ts
-->

---

#### Scenario: A monster drop names its stars

- **GIVEN** an item with two `monsterDrops` entries for 史萊姆 of 中央平原: denominator 400 with stars 1, and denominator 300 with stars 2
- **WHEN** the item's detail is opened
- **THEN** 怪物掉落 shows two rows for 史萊姆: one with `1 星` and `0.25%`, then one with `2 星` and `0.33%`

---
### Requirement: Details of the information page link to each other

Inside a detail, selecting an item row — a material, a cost item, a box or an item made from this one — SHALL show that item's detail, and selecting a monster row SHALL show that monster's detail. In the monster detail each drop SHALL be such an item row whenever the item is in the item data. Moving this way SHALL replace only the window's content, add a history entry with the new detail's address, and show a ‹ control that returns to the previous detail; the list under the window SHALL NOT change or scroll, and the header SHALL keep marking the section of that list. Closing the window SHALL return to the address of the list under it. Selecting a place row under 地點掉落 SHALL close the window and show the monster section with that place's area selected.

The address of a detail reached through such a link SHALL carry `category` or `area` like any other detail address: a detail of the section whose list is under the window carries that list's category or area, and a detail of the other section carries the item's own category or the monster's own area, which is what opening that address directly shows.

Opening or reloading a detail's address SHALL show the list of the section the address belongs to under the window. The data of another section that a detail needs SHALL be requested when the detail is shown, once; until it has arrived, or when the request fails, rows that depend on it SHALL be shown as plain rows that cannot be selected.

#### Scenario: Following a recipe

- **GIVEN** the item list with the detail of 鐵劍 open, whose recipe uses 鐵礦
- **WHEN** the visitor selects the row 鐵礦 and then ‹
- **THEN** the window first shows the detail of 鐵礦 with the address `/info/items/<id of 鐵礦>?category=<the category of the list under the window>` and a ‹ control, then the detail of 鐵劍 again, and the list under the window has not moved

#### Scenario: From an item to a monster and back to the list

- **GIVEN** the list of materials with the detail of 獸皮 open, which 史萊姆 drops
- **WHEN** the visitor selects the row 史萊姆 and then ✕
- **THEN** the window first shows the detail of 史萊姆 with the address `/info/monsters/<id of 史萊姆>?area=<the area of 史萊姆>` while the tab 道具 stays marked and the materials stay under the window, and then the window is closed with the address `/info/items?category=material`

#### Scenario: From a monster's drop to the item

- **GIVEN** the monster list with the detail of 史萊姆 open, which drops 獸皮, and the item data loaded
- **WHEN** the visitor selects the drop 獸皮
- **THEN** the window shows the detail of 獸皮 and the monster list stays under it

#### Scenario: A drop that is not a public item

- **GIVEN** the detail of a monster one of whose drops is not in the item data
- **WHEN** the detail is shown
- **THEN** that drop is shown with its name and chance and cannot be selected

#### Scenario: The other section's data fails

- **GIVEN** the request for the item data fails
- **WHEN** a monster's detail is shown
- **THEN** its drops are shown with their names and chances and cannot be selected

#### Scenario: To a place

- **GIVEN** the detail of an item that the place 魔法森林 of the area `magic` drops
- **WHEN** the visitor selects the row 魔法森林
- **THEN** the window is closed and the monster section shows the places of `magic` at the address `/info/monsters?area=magic`

#### Scenario: Reloading a detail reached through a link

- **GIVEN** a visitor who reached the detail of 史萊姆 from the item list
- **WHEN** the document is reloaded
- **THEN** the detail of 史萊姆 is open over the monster list and the tab 怪物 is marked




<!-- @trace
source: review-gaps-batch
updated: 2026-12-27
code:
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/game/infoPath.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/game/infoItemPage.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - docs/art/prompts/demo/MagicStones.md
  - backend/EndlessBattle.Tests/Application/InfoItemServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InfoMonsterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/infoMonsters.ts
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/info/MonsterDetail.tsx
  - CLAUDE.md
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/info/InfoPage.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/api/infoItemData.ts
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/infoMonsterPage.test.ts
-->

---
### Requirement: Guide section of the information page

With this requirement the guide section exists, so the header shows the tab 機制 after 職業, 怪物 and 道具. The section SHALL be addressed as `/info/guide/<topic>` with the topics `battle` (戰鬥), `adventure` (冒險), `pets` (寵物), `growth` (成長) and `forge` (鍛造); `/info/guide` and a topic that is not one of these SHALL be replaced by `/info/guide/battle` without adding a history entry. The section SHALL show a panel with the title 機制 and the five topics, with the current one marked, and under it the cards of the current topic. Selecting a topic SHALL show its cards from the top, change the address and add a history entry.

Each topic SHALL show the cards of the example in that order. A card SHALL have its title and its content: paragraphs, bullet lists, formulas, rows of labelled values, tables, numbered steps and flows, as the change's design lists them. At 768 pixels or more the cards SHALL be in two columns, with the cards the design marks as wide spanning both; below 768 they SHALL be in one column, flows SHALL run downwards, and the document SHALL NOT scroll sideways.

The texts and the numbers that are rule constants SHALL be part of the page. The numbers that come from the game content SHALL be taken from `GET /api/public/info/guide` (capability `public-game-data`): the star level table and the number of kills in 星數與解放, the room table and the length of a stay in 旅館房間, the table in 傭兵, and the cumulative points in 熟練度. While that request is pending these four parts SHALL show 讀取中, and when it fails they SHALL show 讀取失敗 with a 重試 button; every other part of the section SHALL be shown regardless.

#### Scenario: Cards of each topic

- **WHEN** a topic of the example is shown
- **THEN** its cards have the titles of the example, in that order

##### Example: card titles

| Topic | Cards |
| --- | --- |
| 戰鬥 | 每回合的流程, 一次出手, 命中, 暴擊, 護甲, 屬性, 魔法抵抗, 異常狀態抵抗, 先攻, 逃跑, 技能, 勝負 |
| 冒險 | 一場接一場, 自動住宿, 怪物等級, 報酬, 星數與解放, 旅館房間, 傭兵 |
| 寵物 | 從蛋到上場, 能力, 親密度, 果實, 個性, 升級, 登場率, 在場上 |
| 成長 | 升級, 熟練度, 轉職, 技能, 轉生 |
| 鍛造 | 精鍊, 魔石與孔, 精鍊石合成, 特殊精鍊石, 配方合成 |

#### Scenario: Guide addresses

##### Example: where a guide address leads

| Address opened | Address shown | Topic |
| --- | --- | --- |
| `/info/guide` | `/info/guide/battle` | 戰鬥 |
| `/info/guide/pets` | `/info/guide/pets` | 寵物 |
| `/info/guide/cooking` | `/info/guide/battle` | 戰鬥 |

#### Scenario: Changing topic

- **GIVEN** a visitor on `/info/guide/battle` scrolled down
- **WHEN** the visitor selects 鍛造 and then presses the browser's back button
- **THEN** the cards of 鍛造 are shown from the top at `/info/guide/forge`, and then the cards of 戰鬥 at `/info/guide/battle`

#### Scenario: The star level table

- **GIVEN** rule data whose public areas all have the star levels level bonus 0 with experience multiplier 1 and level bonus 12 with experience multiplier 1.2 and 30 liberation kills
- **WHEN** the topic 冒險 is shown
- **THEN** 星數與解放 has one table with the rows 1 星, —, × 1 and 2 星, +12, × 1.2, and its text names 30 kills

#### Scenario: Areas with different star levels

- **GIVEN** rule data where 中央大陸 has a second star level of level bonus 12 and 魔法王國 one of level bonus 15
- **WHEN** the topic 冒險 is shown
- **THEN** 星數與解放 has one table per area, each headed by the area's name

#### Scenario: The room table

- **GIVEN** rule data with a stay of 28800 seconds and the room 學徒閣樓 of kind experience, multiplier 1.1 and price per level 100
- **WHEN** the topic 冒險 is shown
- **THEN** 旅館房間 has the row 學徒閣樓, 經驗 × 1.1, 100 and its text says a stay lasts 8 小時

#### Scenario: The mercenary table

- **GIVEN** rule data with the mercenary F級傭兵 with 850 fights, experience 65, money 30, drops 30 and a death cost of 5
- **WHEN** the topic 冒險 is shown
- **THEN** 傭兵 has the row F級傭兵, 850, 65%, 30%, 30%, 5 場

#### Scenario: Proficiency totals

- **WHEN** the topic 成長 is shown with the rule data of the example
- **THEN** 熟練度 shows the values of the example

##### Example: cumulative points

| proficiencyLevelTotals | Shown in 熟練度 |
| --- | --- |
| 100, 300, 700, 1500, 3100 | Lv 1 100, Lv 2 300, Lv 3 700, Lv 4 1,500, Lv 5 3,100 |
| null | no values, the rest of the card unchanged |

#### Scenario: The rule data fails

- **GIVEN** the request for the rule data fails
- **WHEN** the topic 冒險 is shown
- **THEN** 星數與解放, 旅館房間 and 傭兵 each show 讀取失敗 and a 重試 button in place of their tables, and the cards 一場接一場, 自動住宿, 怪物等級 and 報酬 show their texts

#### Scenario: Phone width

- **WHEN** the topic 冒險 is shown at a width of 390 pixels
- **THEN** the cards are in one column and the document does not scroll sideways

<!-- @trace
source: info-page-guide
updated: 2026-12-27
code:
  - frontend/src/ui/info/SectionStatus.tsx
  - frontend/src/ui/info/GuideBlocks.tsx
  - frontend/src/ui/info/JobCard.tsx
  - frontend/src/ui/info/useReturnFocus.ts
  - backend/EndlessBattle.Domain/Adventure/DropRoller.cs
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/info/ItemTags.tsx
  - frontend/src/game/infoItemPage.ts
  - backend/EndlessBattle.Tests/Api/InfoGuideEndpointsTests.cs
  - frontend/src/ui/info/FilterPanel.tsx
  - backend/EndlessBattle.Application/World/InfoGuideService.cs
  - frontend/src/ui/info/InfoPage.tsx
  - backend/EndlessBattle.Domain/Items/ConsumableUse.cs
  - frontend/src/game/infoGuide.ts
  - frontend/src/ui/info/InfoTag.tsx
  - frontend/src/ui/info/DetailWindow.tsx
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/GrowthTable.tsx
  - frontend/src/ui/info/InfoWindow.tsx
  - frontend/src/ui/info/SectionList.tsx
  - scripts/smoke-compose.sh
  - frontend/src/ui/info/ItemDetail.tsx
  - frontend/src/ui/info/StarSwitch.tsx
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - backend/EndlessBattle.Application/World/InfoWorld.cs
  - frontend/src/ui/info/GuideSection.tsx
  - frontend/src/ui/info/JobDetail.tsx
  - frontend/src/game/infoPath.ts
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - frontend/src/game/infoMonsters.ts
  - frontend/src/api/infoItemData.ts
  - frontend/src/api/client.ts
  - frontend/src/ui/info/InfoHeader.tsx
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Domain/Economy/Shop.cs
  - frontend/src/ui/info/DetailSection.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/api/infoGuideData.ts
  - frontend/src/ui/info/JobSection.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/info/UnderlineTabs.tsx
  - frontend/nginx.conf
  - frontend/src/game/infoItems.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - frontend/src/game/honour.ts
  - backend/EndlessBattle.Domain/World/ItemSources.cs
  - frontend/src/ui/info/DetailRow.tsx
  - frontend/src/ui/info/SegmentedSwitch.tsx
  - frontend/src/game/infoGuidePage.ts
  - frontend/src/ui/info/SkillEntry.tsx
  - frontend/src/ui/info/DetailTop.tsx
  - frontend/src/ui/info/classes.ts
  - frontend/src/ui/info/useInfoJobs.ts
  - frontend/src/ui/info/MonsterDetail.tsx
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/ui/info/useSectionData.ts
  - frontend/src/ui/info/ItemSection.tsx
tests:
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/InfoPage.test.tsx
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/ui/info/GuideSection.test.tsx
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/api/infoGuideData.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/game/infoMonsterPage.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/game/infoGuidePage.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
-->

---
### Requirement: A recipe of the item detail names the mission it needs

In the item detail window, a recipe whose data has a `requiredMissionTitle` SHALL show, under its materials, the line `需先完成任務「<title>」`. A recipe without one SHALL NOT show the line.

#### Scenario: A recipe that needs a mission

- **GIVEN** an item with two recipes, the first with `requiredMissionTitle` 鐵匠的請託 and the second with none
- **WHEN** the item's detail is shown
- **THEN** the first recipe shows `需先完成任務「鐵匠的請託」` under its materials and the second shows no such line

<!-- @trace
source: review-gaps-batch
updated: 2026-12-27
code:
  - frontend/src/game/battleEvents.ts
  - backend/EndlessBattle.Tests/Domain/Battle/StatusAilmentTests.cs
  - frontend/src/ui/info/StarSwitch.tsx
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Domain/Battle/BattleEvents.cs
  - frontend/src/api/schema.ts
  - frontend/src/ui/info/useInfoRoute.ts
  - frontend/src/game/infoPath.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/info/MonsterSection.tsx
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - frontend/src/ui/info/ItemDetail.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCooldownEventTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - frontend/src/game/infoItemPage.ts
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - backend/EndlessBattle.Application/World/InfoMonsterService.cs
  - backend/EndlessBattle.Tests/Api/InfoItemEndpointsTests.cs
  - backend/openapi/EndlessBattle.Api.json
  - docs/art/prompts/demo/MagicStones.md
  - backend/EndlessBattle.Tests/Application/InfoItemServiceTests.cs
  - backend/EndlessBattle.Tests/Application/InfoMonsterServiceTests.cs
  - backend/EndlessBattle.Tests/Api/InfoMonsterEndpointsTests.cs
  - frontend/src/game/infoItems.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - tools/content-sheet/src/tables.ts
  - frontend/src/game/infoMonsters.ts
  - frontend/src/api/infoMonsterData.ts
  - frontend/src/ui/adventure/AdventureScreen.tsx
  - frontend/src/ui/info/MonsterDetail.tsx
  - CLAUDE.md
  - frontend/src/game/infoMonsterPage.ts
  - frontend/src/game/stageModel.ts
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - frontend/src/ui/info/InfoPage.tsx
  - backend/EndlessBattle.Application/World/InfoItemService.cs
  - frontend/src/api/infoItemData.ts
tests:
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/adventure/AdventureScreen.test.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/infoPath.test.ts
  - frontend/src/ui/info/MonsterSection.test.tsx
  - frontend/src/game/infoItemPage.test.ts
  - frontend/src/game/stageModel.test.ts
  - frontend/src/api/infoMonsterData.test.ts
  - frontend/src/api/infoItemData.test.ts
  - frontend/src/ui/info/ItemSection.test.tsx
  - frontend/src/api/adventureData.test.ts
  - frontend/src/game/infoMonsterPage.test.ts
-->