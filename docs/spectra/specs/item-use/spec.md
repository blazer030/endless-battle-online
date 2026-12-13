# item-use Specification

## Purpose

Players use consumable items from the bag: boxes that grant items, potions and capsules that change the character, and elixirs. This capability defines the rules that keep item use fair: a use that changes the character settles the adventure first, and a box that grants random items is checked before it is opened.

## Requirements

### Requirement: A stone box is checked before it is opened

Before rolling a stone box, the use SHALL compute the worst case of new bag slots the box can need: among all stones a box can grant (stones with a box class of 1 or more), count those that cannot be stacked onto an existing stone entry below the stack limit of 99; the worst case is the smaller of that count and the number of stones the box grants. When the stone category's free slots are fewer than the worst case, the use SHALL be rejected with 400 and reason `BAG_FULL`, SHALL NOT draw any random number, and SHALL NOT consume the box. Otherwise the box SHALL be opened and every granted stone SHALL fit.

#### Scenario: Full stone category rejects before rolling

- **WHEN** a player whose stone category is full uses a stone box
- **THEN** the response is 400 with reason `BAG_FULL`, the box quantity is unchanged and the random source was not used

#### Scenario: Retrying after a rejection does not pick the result

- **WHEN** a player is rejected opening a stone box, frees one stone slot and opens it again
- **THEN** the stone granted is the one the first draw of the random source picks, the same as if no rejection had happened

##### Example: Worst case per box

| Stone slots (capacity 15) | Box | Stones granted | Result |
| --- | --- | --- | --- |
| 15 used, each a different stone with quantity 5 | `stone-box` | 1 | rejected, `BAG_FULL` |
| 14 used | `stone-box` | 1 | opened |
| 14 used | `large-stone-box` | 2 | rejected, `BAG_FULL` |
| 13 used | `large-stone-box` | 2 | opened |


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
### Requirement: Character-changing items settle the adventure first

Using an experience capsule or a stat potion SHALL first settle the elapsed adventure time with the character as it was before the use, and SHALL then apply the item to the settled character, the same as an elixir. Battles that started before the use SHALL NOT be settled with the experience, level or stats the item gives.

#### Scenario: Capsule after unsettled battles

- **WHEN** a level 10 character with 60 seconds of unsettled battles uses an experience capsule that levels it up to 11
- **THEN** those 60 seconds are settled as level 10, and the capsule's experience is added after them

#### Scenario: Stat potion after unsettled battles

- **WHEN** a character with unsettled battles uses a strength potion
- **THEN** the unsettled battles are settled with the strength before the potion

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
### Requirement: Using an item reports the adventure it settled

When using an item settles the adventure first, the response of `POST /api/inventory/use` SHALL carry in `offline` the same report of the time away, with its settlement summary, that `POST /api/adventure/offline` would have returned for that settlement. For an item that does not settle first `offline` SHALL be null. Settling through item use SHALL leave the character in exactly the state the settlement did before this requirement.

#### Scenario: Elixir after two hours away

- **WHEN** a character last settled 2 hours ago uses an elixir
- **THEN** the response's `offline` reports 7200 seconds away with the battles, rewards and rests of those 2 hours

#### Scenario: An item that does not settle

- **WHEN** a character uses a box that only grants items
- **THEN** the response's `offline` is null

#### Scenario: Nothing to settle

- **WHEN** a character settled a moment ago uses an experience capsule
- **THEN** the response's `offline` reports no battles

<!-- @trace
source: adventure-wrap-up
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: Using an item reports the items it granted

The response of `POST /api/inventory/use` SHALL carry `obtained`, a list with one entry per distinct item the use put into the bag, in the order the items were drawn. Each entry SHALL hold `itemId`, `name`, `category` (the item's bag category) and `quantity` (how many of that item this use granted). A use that grants no items SHALL return an empty list.

#### Scenario: A stone box grants one stone

- **WHEN** a player opens a `stone-box` that draws the stone `test-stone`
- **THEN** `obtained` is one entry with `itemId` `test-stone`, that stone's name, `category` `Stone` and `quantity` 1

#### Scenario: A large stone box grants two stones

- **WHEN** a player opens a `large-stone-box`
- **THEN** `obtained` has two entries with different `itemId`, each with `quantity` 1, in the order drawn

#### Scenario: A use that grants nothing

- **WHEN** a player uses an experience capsule
- **THEN** `obtained` is an empty list

<!-- @trace
source: bag-chest-popup
updated: 2026-12-06
code:
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/bag/BagScreen.css
  - frontend/src/game/missionAttention.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/theme.css
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/bag.ts
  - frontend/src/game/missions.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/game/bagText.ts
  - frontend/src/ui/town/TownBonuses.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
tests:
  - frontend/src/game/bag.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/game/missionAttention.test.ts
  - frontend/src/game/inventory.test.ts
-->

---
### Requirement: No item gives proficiency or skill points

The game SHALL NOT have the consumable kind `ProficiencyBook`: proficiency comes only from level-ups (see the `job-proficiency-levels` capability). Loading item content, in the game or in the admin draft, with an item whose `consumable` is `ProficiencyBook` SHALL fail and name the file and the item. The three items that missions asked for when the books were removed — 魔導心得書LV1 (`item-1855`), 舞者心得書LV1 (`item-1859`) and 獸師心得書LV1 (`item-1860`) — SHALL stay in the content as Material items with their ids, names and prices, SHALL keep their monster drops, and SHALL NOT be usable. The other 21 former proficiency books (`item-1853`, `item-1854`, `item-1856` to `item-1858`, `item-2239` to `item-2254`) SHALL NOT be in the content and SHALL NOT be dropped by any monster. The response of `POST /api/inventory/use` SHALL NOT carry `skillPoints`.

#### Scenario: Content with the removed kind

- **WHEN** the content is loaded with an item whose `consumable` is `ProficiencyBook`
- **THEN** loading fails with a message that names `items.json` and the item id

#### Scenario: A kept book cannot be used

- **GIVEN** a character with one 舞者心得書LV1 in the bag
- **WHEN** the player sends `POST /api/inventory/use` for it
- **THEN** the API responds 400 with `NOT_USABLE`, the item is still in the bag and no job's proficiency changes

#### Scenario: The delivery missions still work

- **GIVEN** a 獸師 (`job-17`) with 2 獸師心得書LV1 (`item-1860`) and the mission `mission-259` active
- **WHEN** the player completes the mission
- **THEN** the 2 items are removed and the mission's rewards are given

#### Scenario: No monster drops a removed book

- **WHEN** the released content is loaded
- **THEN** no item has the consumable kind `ProficiencyBook`, the 21 removed ids are not items, and no monster's drops name one of them

#### Scenario: A save that holds a removed book

- **GIVEN** a character whose stored bag has a row for `item-1853`
- **WHEN** the player loads the inventory
- **THEN** the response does not list that row and every other item is listed as before

#### Scenario: The use response

- **WHEN** a player uses any usable item
- **THEN** the response has no `skillPoints`

<!-- @trace
source: tier-two-swordsman
updated: 2026-12-13
code:
  - backend/EndlessBattle.Tests/TestContent/encounters.json
  - admin/src/content/world/AreaListPage.tsx
  - backend/EndlessBattle.Tests/Infrastructure/OfficialContentSnapshotTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillStrikeTests.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/MissionEndpoints.cs
  - backend/EndlessBattle.Tests/Application/MissionServiceTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialSkillTests.cs
  - backend/EndlessBattle.Tests/Application/SkillServiceTests.cs
  - admin/src/content/monsters/MonsterConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - docs/art/prompts/demo/BattleCodexTier2.md
  - admin/src/content/monsters/monsterFormValues.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Tests/Content/MonsterRosterTests.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - admin/src/content/skills/SkillStrikeFields.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/AdventureAdvanceTimingTests.cs
  - admin/src/content/shared/DropList.tsx
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Missions/KillPlace.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Infrastructure/DependencyInjection.cs
  - backend/content/encounters.json
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminMissionTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - admin/src/content/world/WorldConverter.ts
  - backend/EndlessBattle.Tests/Domain/Pets/PetCaptureTests.cs
  - backend/content/job-skills.json
  - backend/EndlessBattle.Tests/Content/MissionTableTests.cs
  - backend/EndlessBattle.Infrastructure/EndlessBattle.Infrastructure.csproj
  - admin/src/content/encounters/EncounterVo.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RewardFormulasTests.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillEffectRecordConversion.cs
  - frontend/src/api/worldData.ts
  - frontend/src/ui/adventure/testing.ts
  - docs/art/prompts/demo/SkillIcons.md
  - admin/src/content/encounters/encounterRepository.ts
  - backend/EndlessBattle.Tests/Infrastructure/EncounterCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - admin/src/content/monsters/MonsterVo.ts
  - backend/EndlessBattle.Tests/TestContent/monsters.json
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Domain/World/AreaDefinition.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - admin/src/content/monsters/MonsterListPage.tsx
  - backend/EndlessBattle.Application/Admin/Content/SkillPreview.cs
  - backend/EndlessBattle.Domain/World/MonsterPool.cs
  - admin/src/content/skills/skillPreview.ts
  - backend/EndlessBattle.Application/Admin/Content/MonsterRecord.cs
  - backend/EndlessBattle.Tests/Domain/World/PlaceMonstersTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Api/MissionResponseTests.cs
  - backend/EndlessBattle.Tests/Content/WogImportTests.cs
  - admin/src/content/world/PlaceListPage.tsx
  - frontend/src/game/world.ts
  - frontend/src/api/schema.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Api/EndlessBattle.Api.csproj
  - backend/EndlessBattle.Application/World/WorldService.cs
  - docs/art/prompts/demo/BattleCodexTier1.md
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Content/TierOneJobSkillsTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Infrastructure/Content/WorldCodecs.cs
  - backend/content/monster-skills.json
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Domain/World/MonsterLevel.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillPlaceTests.cs
  - docs/art/prompts/demo/BattleCodex.md
  - backend/content/monsters.json
  - backend/EndlessBattle.Application/Admin/Content/ContentRecordService.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - admin/src/content/world/testData.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminMonsterTests.cs
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Infrastructure/WorldCodecTests.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterFormulaTests.cs
  - backend/EndlessBattle.Domain/Progression/RewardFormulas.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterPoolTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - admin/src/content/encounters/EncounterListPage.tsx
  - backend/EndlessBattle.Application/Content/IGameContent.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftCheckTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - admin/src/content/skills/SkillEffectPreview.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminEncounterTests.cs
  - docs/art/prompts/demo/README.md
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - admin/src/content/encounters/testData.ts
  - backend/content/missions.json
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Tests/Domain/World/MonsterLevelTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminDraftPublishTests.cs
  - backend/EndlessBattle.Tests/Api/WorldEndpointsTests.cs
  - admin/src/content/resources.ts
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - admin/src/content/encounters/EncounterConverter.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/World/PlaceEncounter.cs
  - admin/src/content/skills/skillEffectRows.ts
  - backend/EndlessBattle.Domain/World/PlaceMonsters.cs
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminContentEndpoints.cs
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - backend/EndlessBattle.Domain/World/PlaceDefinition.cs
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - backend/EndlessBattle.Domain/World/EncounterRow.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - backend/content/skills.json
  - CLAUDE.md
  - backend/EndlessBattle.Tests/Support/TestEncounters.cs
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Tests/Support/CustomContent.cs
  - backend/EndlessBattle.Tests/Infrastructure/EncounterContentTests.cs
  - backend/EndlessBattle.Tests/Application/SkillPreviewTextTests.cs
  - admin/src/content/monsters/testData.ts
  - admin/src/api/schema.ts
  - admin/src/content/shared/ContentFormModal.tsx
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - admin/src/content/shared/parse.ts
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Domain/World/MonsterFormula.cs
  - backend/EndlessBattle.Tests/Domain/Missions/MissionRewardsTests.cs
  - admin/src/content/world/WorldVo.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Application/Admin/Content/WorldRecords.cs
  - backend/EndlessBattle.Tests/Content/SwordsmanSkillsTests.cs
  - backend/EndlessBattle.Tests/Domain/Missions/KillCounterTests.cs
  - backend/EndlessBattle.Infrastructure/Content/MonsterCodec.cs
tests:
  - admin/src/content/world/WorldPages.test.tsx
  - admin/src/content/encounters/EncounterPages.test.tsx
  - admin/src/content/skills/SkillConverter.test.ts
  - tools/content-sheet/src/tables.test.ts
  - frontend/src/game/bagStats.test.ts
  - admin/src/content/monsters/MonsterListPage.test.tsx
  - frontend/src/game/world.test.ts
  - admin/src/content/monsters/MonsterConverter.test.ts
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/ui/missions/MissionsScreen.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/api/worldData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - admin/src/content/skills/SkillEffect.test.tsx
-->