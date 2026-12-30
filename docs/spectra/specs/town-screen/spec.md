# town-screen Specification

## Purpose

The town is the hub a player lands in after the character is loaded: a three-part panorama of the town whose signs lead to each facility, with the character's status and active bonuses pinned on top. Staying in the town counts as being offline, so the client makes no adventure requests until the player opens the adventure or another facility.

## Requirements

### Requirement: Enter the town after loading the character

The client SHALL show the town at its gate segment whenever a signed-in player's character becomes available: after the opening load finds a character, after the "歡迎回來" passage, and after character creation succeeds. The client SHALL NOT show the old tabbed screen directly at these moments.

#### Scenario: Opening the game with a character

- **WHEN** a player with a stored token opens the game and the character loads
- **THEN** the town is shown at the gate segment and no adventure request has been sent

#### Scenario: Character created

- **WHEN** character creation succeeds
- **THEN** the town is shown at the gate segment with the new character's name, job and level

---
### Requirement: Town panorama segments

The town SHALL consist of three segments in order: the gate (segment 0), the market (segment 1) and the guild square (segment 2). The panorama image is 1344 × 756; it SHALL be scaled by kp = stage height / 756 so that it fills the stage height, and SHALL be shifted left by 0 at the gate, by 735kp − 195 at the market, and by 1344kp − 390 at the guild square (the panorama's right edge), rounded to whole stage pixels. The portrait and the compass SHALL keep using k = stage height / 844. The market SHALL hold the signs 旅館, 商店街 and 鐵舖; the guild square SHALL hold the signs 勳章所 and 任務板. Each facility sign SHALL be placed by its pin, the middle of the sign's top edge, at panorama point (x, y): the pin's stage position is (x × kp − the segment's shift, y × kp), and the sign itself SHALL NOT be scaled taken before rounding (only the panorama's own shift is rounded). The pins SHALL be 旅館 (612, 290), 商店街 (710, 375), 鐵舖 (850, 435), 勳章所 (1052, 277) and 任務板 (1033, 504). The segment signs SHALL sit at these tops: "‹ 城門口" 470kp and "公會前 ›" 560kp on the market, "‹ 市集" 620kp on the guild square; the gate's "市集 ›" sign SHALL stay at top 372. Changing segment SHALL animate the shift over 750 ms. Each segment's signs SHALL be visible and clickable only while that segment is shown.

#### Scenario: Shift amounts follow the stage height

- **WHEN** the panorama offsets are computed for a stage height
- **THEN** they match the formula

##### Example: offsets at the stage bounds

| Stage height | Market offset | Guild square offset |
| --- | --- | --- |
| 624 | 412 | 719 |
| 780 | 563 | 997 |

#### Scenario: Other segments' signs are inactive

- **WHEN** the market segment is shown
- **THEN** the gate's facility signs and the guild square's signs are hidden and do not respond to clicks

#### Scenario: Facility signs follow their pins

- **WHEN** the market or the guild square is shown
- **THEN** each facility sign's left edge is its pin's stage x minus half the sign's width and its top edge is the pin's stage y

##### Example: sign positions

| Sign | Width | Left, top at 624 | Left, top at 780 |
| --- | --- | --- | --- |
| 旅館 | 104 | 41, 239 | 16, 299 |
| 商店街 | 123 | 113, 310 | 108, 387 |
| 鐵舖 | 138 | 221, 359 | 245, 449 |
| 勳章所 | 86 | 106, 229 | 46, 286 |
| 任務板 | 86 | 90, 416 | 26, 520 |

#### Scenario: The forge sign belongs to the market

- **WHEN** the guild square is shown
- **THEN** the 鐵舖 sign is hidden and does not respond to clicks, and the 勳章所 and 任務板 signs are shown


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

---
### Requirement: Change segment by sign or swipe

Clicking a segment sign SHALL move to the segment it names. A pointer press and release on the stage SHALL count as a swipe when the horizontal distance, measured in stage pixels, is at least 40 and its absolute value is greater than the vertical distance. A leftward swipe SHALL move to the next segment and a rightward swipe to the previous segment, one segment per swipe; a swipe past either end SHALL do nothing. A sign click within 300 ms after a swipe SHALL be ignored. Changing segment SHALL close the bonus list.

#### Scenario: Swipe moves one segment

- **WHEN** the gate is shown and the player swipes left
- **THEN** the market is shown

##### Example: swipe outcomes

| Current segment | Horizontal distance | Vertical distance | Result |
| --- | --- | --- | --- |
| 0 | −60 | 10 | 1 |
| 1 | −60 | 10 | 2 |
| 2 | −60 | 10 | 2 |
| 1 | 60 | 10 | 0 |
| 0 | 60 | 10 | 0 |
| 0 | −39 | 0 | 0 |
| 0 | −60 | 70 | 0 |

#### Scenario: Sign click after a swipe is ignored

- **WHEN** a swipe that starts on the "市集" sign ends and the sign receives a click within 300 ms
- **THEN** the segment changes only once, by the swipe

---
### Requirement: Town status board

The town SHALL show, pinned to the top of the stage and not moving with the panorama, the character's name, job name, level, health points and mana points as bars of current over maximum, and the money with thousands separators. These values SHALL be those of the character at the moment the town was entered and SHALL NOT change while the town is shown. The gate's character sign SHALL show `Lv` followed by the level; the bag and companion signs SHALL show no numbers.

#### Scenario: Status shows the entered character

- **WHEN** the town is entered with a character at level 6 with 317 of 600 health points, 88 of 106 mana points and 12345 money
- **THEN** the status board shows level 6, a health bar at 53%, a mana bar at 83%, the money as `12,345`, and the character sign shows `Lv 6`

---
### Requirement: Town makes no adventure requests

While the town is shown the client SHALL NOT send adventure requests (neither `POST /api/adventure/offline` nor `POST /api/adventure/advance`). Opening the adventure screen from the depart compass SHALL start them (see the `adventure-screen` capability); returning to the town SHALL stop polling and SHALL discard battle playback that has not been shown, so the town shows the latest character returned by the server. The other facility screens SHALL make no adventure requests.

#### Scenario: Idling in the town

- **WHEN** the town stays shown for longer than one polling interval
- **THEN** no request to `POST /api/adventure/advance` or `POST /api/adventure/offline` is sent

#### Scenario: Returning to the town stops polling

- **WHEN** the player opens the adventure screen from the town, then presses "城鎮"
- **THEN** no further adventure requests are sent and the town shows the character from the last adventure response

#### Scenario: A response arriving after returning to the town

- **WHEN** an adventure request or an adventure screen action was sent before the player pressed "城鎮" and its response arrives while the town is shown
- **THEN** the town shows the character from that response, unless the player has opened the adventure screen again since; a response from an earlier opening never replaces the character from a later one


<!-- @trace
source: adventure-screen
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
-->

---
### Requirement: Bonus row and list

The town SHALL show the active lodging and elixirs as a row of badges, the lodging first and then the elixirs in the order of buff kinds (Experience, JobExperience, Attack, Magic, Defense, MagicDefense). The row SHALL be hidden when nothing is active or when loading the bonuses failed. Each badge SHALL show the remaining time as `HH:MM` (minutes rounded down, hours zero-padded) when at least one hour remains and as `MM:SS` (seconds rounded down) otherwise, and SHALL be marked as ending soon when less than 10 minutes remain. Clicking a badge SHALL open a list showing, per bonus, its name, its effect, a remaining bar of (end − now) / (end − start) and the remaining time; clicking anywhere outside the list SHALL close it. An elixir's row SHALL be named by the item last drunk, exactly as the content names it, with the effect line showing the kind name and multiplier (for example `物理傷害 ×1.05`); when that item is unknown the row SHALL be named by the kind name and multiplier and SHALL have no effect line. The lodging's row SHALL be named by the room name with the effect line showing the room's kind name and multiplier.

#### Scenario: Remaining time text

- **WHEN** remaining times are formatted
- **THEN** they follow the format and the ending-soon mark

##### Example: remaining time

| Remaining | Text | Ending soon |
| --- | --- | --- |
| 6130 s | `01:42` | no |
| 3600 s | `01:00` | no |
| 3599 s | `59:59` | no |
| 600 s | `10:00` | no |
| 599 s | `09:59` | yes |
| 30 s | `00:30` | yes |

#### Scenario: Elixir row names the item

- **WHEN** an active Attack elixir ×1.05 records item `神力秘藥LV1`
- **THEN** its list row is named `神力秘藥LV1` with the effect line `物理傷害 ×1.05`

#### Scenario: Unknown elixir item

- **WHEN** an active Defense elixir ×1.05 has no item name
- **THEN** its list row is named `物理護甲 ×1.05` and has no effect line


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
### Requirement: Bonus countdown and refresh

The town SHALL recompute the remaining times from the local clock every second without contacting the server. When any shown bonus's end time has passed, the town SHALL request the elixirs and the lodging again and show only those still active.

#### Scenario: A bonus runs out in the town

- **WHEN** an elixir's end time passes while the town is shown
- **THEN** the town requests `GET /api/characters/me/buffs` and `GET /api/inn` once and the expired elixir is no longer shown

---
### Requirement: Town background follows the time of day

The panorama SHALL use the dawn image from 05:00 to before 08:00, day from 08:00 to before 17:00, dusk from 17:00 to before 19:00 and night otherwise, by the device's local time, re-evaluated every minute.

#### Scenario: Time of day boundaries

- **WHEN** the time of day is determined
- **THEN** it follows the hour boundaries

##### Example: hours

| Local time | Time of day |
| --- | --- |
| 04:59 | night |
| 05:00 | dawn |
| 08:00 | day |
| 16:59 | day |
| 17:00 | dusk |
| 19:00 | night |

---
### Requirement: Town portrait

The gate SHALL show the portrait for the character's job and sex from the content image `portraits/<job id>-male` (sex 1) or `portraits/<job id>-female` (sex 2), and SHALL show the portraits placeholder when that image is missing or fails to load.

#### Scenario: Portrait key

- **WHEN** a female character of job `job-7` is in the town
- **THEN** the portrait is looked up as `portraits/job-7-female`

---
### Requirement: Lodging badge uses the room badge image

The lodging's badge in the bonus row and list SHALL be the content image `room-badges/<room id>` of the active stay's room, obtained through the content image lookup; when the image is missing or fails to load, the room-badges placeholder SHALL be shown.

#### Scenario: Lodging badge for a booked room

- **WHEN** the active stay is in room `fighters-bunk`
- **THEN** the lodging badge shows the image looked up for (`room-badges`, `fighters-bunk`)

#### Scenario: Lodging badge without an image

- **WHEN** the manifest has no `room-badges/quiet-chapel` and the active stay is in `quiet-chapel`
- **THEN** the lodging badge shows the room-badges placeholder

---
### Requirement: Mission board sign shows a dot when something needs attention

Each time the town is shown (after the character is loaded, and on returning from a facility screen or the adventure screen) the client SHALL read the mission board once with `GET /api/missions` and SHALL NOT repeat the request while the town stays shown. The 任務板 sign SHALL show a red dot when at least one active mission is ready to complete, or when at least one available mission is a daily mission and the number of active missions is below `activeLimit`; otherwise it SHALL show no dot. While the first read is in progress, and when the read fails, the sign SHALL show no dot and the town SHALL show no error. While a later read is in progress the sign SHALL keep the result of the previous read. No other sign SHALL show a dot. When the dot is shown the sign's accessible name SHALL say that missions need attention.

#### Scenario: A mission is ready to complete

- **WHEN** the town is shown and the mission board has an active mission that is ready
- **THEN** the 任務板 sign shows the dot

#### Scenario: A daily mission can be accepted

- **WHEN** the board has no ready mission, one available daily mission, 2 active missions and an `activeLimit` of 3
- **THEN** the 任務板 sign shows the dot

#### Scenario: Hands are full

- **WHEN** the board has no ready mission, one available daily mission, 3 active missions and an `activeLimit` of 3
- **THEN** the 任務板 sign shows no dot

#### Scenario: Nothing to do

- **WHEN** the board has only available regular missions and active missions that are not ready
- **THEN** the 任務板 sign shows no dot

#### Scenario: The read fails

- **WHEN** `GET /api/missions` fails while the town is shown
- **THEN** the 任務板 sign shows no dot and the town shows no error

#### Scenario: Returning from the mission board

- **WHEN** the dot is shown, the player completes the ready mission on the mission board and returns to the town, and the new read has no ready mission and no acceptable daily mission
- **THEN** the 任務板 sign shows no dot, and exactly one `GET /api/missions` was sent for that return

##### Example: dot conditions

| ready active | available daily | active / activeLimit | Dot |
| ------------ | --------------- | -------------------- | --- |
| 1            | 0               | 1 / 3                | yes |
| 0            | 1               | 2 / 3                | yes |
| 0            | 1               | 3 / 3                | no  |
| 1            | 1               | 3 / 3                | yes |
| 0            | 0               | 0 / 3                | no  |

<!-- @trace
source: town-mission-dot
updated: 2026-12-06
code:
  - frontend/src/api/schema.ts
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/bag/BagScreen.tsx
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/game/bag.ts
  - frontend/src/game/missions.ts
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/game/missionAttention.ts
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/api/inventoryData.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/theme.css
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/bagText.ts
  - frontend/src/ui/bag/ChestResultPopup.tsx
  - frontend/src/ui/town/TownBonuses.tsx
  - frontend/src/ui/bag/BagScreen.css
tests:
  - frontend/src/game/bagText.test.ts
  - frontend/src/api/client.test.ts
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/missions.test.ts
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/missionAttention.test.ts
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/bag.test.ts
-->

---
### Requirement: The time away is reported on arriving in the town

When the town opens after the 歡迎回來 passage with a catch-up report that meets the conditions of the offline summary popup (see the `adventure-screen` capability, "Offline summary popup": `offline.awaySeconds` 600 or more, with at least one battle or a mercenary report), the hero SHALL report the time away as a talk step over the town, with the same line, card and sections as on the adventure screen, and, when the report's `levelUp` is not null, SHALL go on to the level-up talk step under the same rules (see the `level-up-popup` capability, "Level-up popup follows the offline summary"). The report SHALL be shown once. A report that does not meet the conditions SHALL show nothing. Showing it SHALL send no adventure request (see "Town makes no adventure requests").

#### Scenario: Eight hours away

- **GIVEN** the catch-up on opening the game reported `offline.awaySeconds` 28800 and 2,400 battles
- **WHEN** the town opens after 歡迎回來
- **THEN** the hero reports the time away over the town with "8 小時" and 2,400 battles, and after it is passed the town is as usual

#### Scenario: A short absence

- **WHEN** the catch-up on opening the game reported `offline.awaySeconds` 120
- **THEN** the town opens with no talk step

#### Scenario: Not shown again in the adventure

- **GIVEN** the time away was reported over the town
- **WHEN** the player then opens the adventure screen at once
- **THEN** the adventure screen's offline settlement reports only the time since the catch-up, and the earlier report does not appear again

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