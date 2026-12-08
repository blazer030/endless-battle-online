# character-screen Specification

## Purpose

The character screen is the player's equipment room: the current job's portrait, the adventurer registration card, and a journal with an abilities page and a skills page. It shows the character's profile, stats and active bonuses, lets the player sign out, and lets the player learn and upgrade skills with the current job's or a previous job's skill points.

## Requirements

### Requirement: Enter and leave the character screen

Pressing "角色" at the town gate SHALL open the character screen with a 0.55-second circular reveal centred on the stage point (311, 193) at every stage height, the same reveal as the inn, the companions, the honour hall and the mission board. The "城鎮" button at the top left SHALL close it with the reverse reveal to the same point and show the town at the gate segment with the latest character. The character screen SHALL open on the abilities page. While the character screen is shown, the client SHALL NOT request `POST /api/adventure/advance`.

#### Scenario: Open from the gate

- **WHEN** the player presses "角色" at the gate
- **THEN** the character screen opens on the abilities page and the old tabbed screen is not shown

#### Scenario: Back to the gate

- **WHEN** the player presses "城鎮" after learning a skill
- **THEN** the town is shown at the gate segment with the money left after learning

#### Scenario: No adventure requests

- **WHEN** the character screen is open
- **THEN** no `POST /api/adventure/advance` request is sent

---
### Requirement: Loading and load failure

Each time the character screen opens, it SHALL request `GET /api/characters/me`, `GET /api/accounts/me`, `GET /api/characters/me/buffs`, `GET /api/inn`, `GET /api/skills`, `GET /api/public/settings` and `GET /api/jobs`. While any of them is loading, the registration card SHALL keep the place of every name and number as a faint block with empty bars, the portrait SHALL not be shown, the wallet number SHALL be a faint block, and the journal SHALL show blank lines. When any of them fails, the screen SHALL show the load failure popup with `回城鎮` (see the `action-feedback` capability, "Shared load failure popup"); behind it the card and the journal SHALL keep their loading look, and pressing `再試一次` SHALL request all seven again.

#### Scenario: Loading

- **WHEN** the character screen opens and the requests have not answered
- **THEN** the card shows faint blocks instead of text and the journal shows blank lines

#### Scenario: Retry after a failure

- **WHEN** `GET /api/jobs` fails and the player presses "再試一次"
- **THEN** the seven requests are sent again and the screen shows the loaded character when they succeed


<!-- @trace
source: load-failure-popup
updated: 2026-12-05
code:
  - docs/art/prompts/demo/AssetsJArt.md
  - docs/art/prompts/demo/AssetsJSpare.md
  - docs/art/prompts/demo/AssetsJ.md
-->

---
### Requirement: Registration card and portrait

The registration card SHALL show the character's name; the current job's icon, name and `Lv N`; a "轉職" button; `熟練度 N%` with `value / 3,500` and a bar for the current job's proficiency, where N is the proficiency percent rounded down and capped at 100; the sex, element and birth names from the public settings; `HP current / maximum`, `SP current / maximum` and `EXP N%` (experience divided by the next level's experience, rounded down), each with a bar. Numbers SHALL use thousands separators. The portrait SHALL be the current job's portrait for the character's sex (the female portrait for sex 2, the male portrait otherwise). When the content manifest has no portrait for that job and sex, the portrait area SHALL show the job icon and `立繪待補` instead. The "轉職" button SHALL open the job list (see "Job list").

#### Scenario: Card values

- **GIVEN** a level 162 戰士 named 收尾者 with 2,450 戰士 proficiency, 6,212 of 9,640 HP, 980 of 1,205 SP and 42,000 of 100,000 experience
- **WHEN** the character screen has loaded
- **THEN** the card shows 收尾者, 戰士, `Lv 162`, `熟練度 70%`, `2,450 / 3,500`, `HP 6,212 / 9,640`, `SP 980 / 1,205` and `EXP 42%`

#### Scenario: Proficiency at the cap

- **WHEN** the current job's proficiency is 3,500
- **THEN** the card shows `熟練度 100%`

#### Scenario: Portrait by sex

- **WHEN** a female 術士 opens the character screen
- **THEN** the portrait is the 術士 female portrait

#### Scenario: Job without a portrait

- **WHEN** a 狂戰士 (`job-10`) opens the character screen and the manifest has no 狂戰士 portrait
- **THEN** the portrait area shows the 狂戰士 icon and `立繪待補`

#### Scenario: Job change button

- **WHEN** the player presses "轉職" on the card
- **THEN** the job list slides in over the character screen and the old tabbed screen is not opened


<!-- @trace
source: character-jobs
updated: 2026-12-02
code:
  - tools/assets/src/process.ts
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/AdventureScreen.tsx
  - frontend/src/ui/character/JobChangedPopup.tsx
  - tools/assets/src/preview.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/assets/placeholders/job-seals.svg
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/JobRowButton.tsx
  - docs/art/README.md
  - frontend/src/ui/SkillsScreen.tsx
  - frontend/src/render/portraitFigure.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/assets/placeholders/job-scenes.svg
  - frontend/src/assets/character/sheet.webp
  - frontend/src/game/skills.ts
  - frontend/src/ui/PortraitFigure.css
  - backend/EndlessBattle.Domain/Equipment/Unequipping.cs
  - frontend/src/ui/character/JobList.tsx
  - frontend/src/assets/character/sheet-top.webp
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/assets/placeholders/job-backgrounds.svg
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Equipment/UnequippingTests.cs
  - frontend/src/assets/character/info-frame.webp
  - frontend/src/ui/create/flavor.ts
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/characterScreen.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - docs/superpowers/specs/2026-10-21-wog-remake-design.md
  - tools/assets/src/missing.ts
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - frontend/src/game/skillOverview.ts
  - frontend/src/ui/PortraitFigure.tsx
  - frontend/src/render/contentAssets.ts
  - frontend/src/ui/SkillsScreen.css
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/assets/character/tier-shield-selected.webp
tests:
  - tools/assets/src/missing.test.ts
  - frontend/src/render/contentAssets.test.ts
  - tools/assets/src/process.test.ts
  - frontend/src/ui/SkillsScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/ui/AdventureScreen.test.tsx
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/skills.test.ts
  - tools/assets/src/cli.test.ts
  - frontend/src/test/fixtures.ts
-->

---
### Requirement: Wallet

The wallet at the left of the desk edge SHALL show the character's money with thousands separators on both journal pages, and SHALL show the new amount as soon as a learning response arrives.

#### Scenario: Money after learning

- **WHEN** learning a skill that costs 2,000 money succeeds with 5,000 money
- **THEN** the wallet shows `3,000`

---
### Requirement: Abilities page

The abilities page SHALL show, in order:

- **能力**: the four base stats (力量, 智力, 敏捷, 精神) in two columns, each as its effective value (base value plus equipment bonus). The equipment bonus SHALL NOT be shown separately.
- **戰鬥數值**: twelve values from the character response — for 物理 and for 魔法 each 傷害, 護甲, 暴擊 and 暴擊抵抗, and the single values 命中, 迴避, 魔法抵抗 and 異常狀態抵抗 — as a table headed 物理 and 魔法 with the rows 傷害, 護甲, 暴擊 and 暴擊抵抗, followed by a two-column grid with 命中 and 迴避 on the left and 魔法抵抗 and 異常狀態抵抗 on the right. 傷害 SHALL show the maximums; every number SHALL have thousands separators and SHALL be shown as a value, never as a percentage. HP 上限 and SP 上限 SHALL NOT be listed here.
- **密藥與住宿**: the active lodging and elixirs, in the same order, names, effect lines and remaining-time format as the town's bonus list. Each remaining time counts down every second and is marked red when less than 10 minutes remain. When nothing is active, the section shows `沒有生效中的密藥或住宿`. When a bonus's end time passes, it disappears without a new request.
- **Sign-out row**: the account's username and a "登出" button.

#### Scenario: Stat with an equipment bonus

- **WHEN** the base strength is 412 and the effective strength is 430
- **THEN** the 力量 row shows `430` and no `+18`

#### Scenario: Battle values of a physical job

- **WHEN** the character response's stats have physical damage 1128, magic damage 0, physical armor 864, magic armor 302, hit 3420, evasion 3420, physical critical 3460, magic critical 2560, physical critical resistance 3420, magic critical resistance 2560, magic resistance 2560 and status resistance 2585
- **THEN** the section shows 物理 傷害 `1,128` and 魔法 傷害 `0`, 護甲 `864` and `302`, 暴擊 `3,460` and `2,560`, 暴擊抵抗 `3,420` and `2,560`, 命中 `3,420`, 迴避 `3,420`, 魔法抵抗 `2,560` and 異常狀態抵抗 `2,585`, no percent sign, and no HP 上限 or SP 上限

#### Scenario: Bonus list

- **WHEN** the character has an active lodging and an Attack elixir
- **THEN** the lodging row is first, then the elixir row, each with the town's remaining-time text

#### Scenario: Nothing active

- **WHEN** no lodging and no elixir is active
- **THEN** the section shows `沒有生效中的密藥或住宿`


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
### Requirement: Sign out from the abilities page

Pressing "登出" SHALL open a confirmation with `要登出 ＜username＞ 嗎？`, "取消" and "登出". "取消" or a press outside the confirmation SHALL close it. Confirming SHALL clear the stored access token without a server request and show the title screen.

#### Scenario: Confirm sign out

- **WHEN** the player presses "登出" and then confirms with "登出"
- **THEN** the stored access token is removed and the title screen is shown

#### Scenario: Cancel sign out

- **WHEN** the player presses "登出" and then "取消"
- **THEN** the confirmation closes and the abilities page stays

---
### Requirement: Skills page job switcher

The skills page SHALL show one job at a time from the skill overview's `jobs`, starting with the current job each time the page opens. A switcher at the top SHALL show the shown job's icon and name, `現職` when it is the current job, `Class R・rank・已學 L / T 招` for the current job or `Class R・rank・已學 L 招` for a held job (R is the Roman class number, rank is 見習, 正式, 精英, 大師 or 傳奇 for classes I to V, L the learned skills and T the job's skills), and `技能點` with that job's skill points. Pressing the switcher SHALL open the list of held jobs grouped by class (`CLASS R・rank` with the job count), each job showing `現職` or `技能點 N`. Choosing a job SHALL close the list and show that job's skills. The skills page SHALL NOT show the word 熟練度.

#### Scenario: Switcher of the current job

- **GIVEN** a 戰士 with 2,587 skill points who has learned 3 of the 戰士's 4 skills
- **WHEN** the skills page opens
- **THEN** the switcher shows 戰士, `現職`, `Class I・見習・已學 3 / 4 招` and `技能點 2,587`

#### Scenario: Choosing a previous job

- **WHEN** the player opens the switcher and chooses 術士
- **THEN** the page lists only the 術士 skills the character has learned

---
### Requirement: Skill cards

Each skill of the shown job SHALL be a card with the skill icon (active or passive frame), the name, `Lv N/M` or `未習得` when not learned, one diamond per level up to the maximum with the learned ones lit, `主動` or `被動`, and the description. When the description is empty, the card SHALL show `（說明待補）`. Pressing a card's header SHALL expand it and collapse the card expanded before. An expanded card SHALL show a column for the current level (`尚未學習` when not learned) and a column for the next level, each listing the detail rows named 發動, 消耗, 效果 and 冷卻, with the next level's values that differ from the current level in green. Its footer SHALL show:

- At the maximum level: `已達最高等級` and a `精通` seal.
- Otherwise: `升級需要 X 金錢 Y 技能點` (or `學習需要` when not learned), with an amount that is not enough in red, and a red seal button labelled `升級` (or `學習` when not learned).
- When `canLearn` is false: the seal is disabled and, on the next line, the unmet reasons joined by `・` — `前置技能：＜name＞ Lv N`, `技能點不足` and `金錢不足`, in that order.

#### Scenario: Disabled reasons

- **WHEN** an expanded card's prerequisite 防禦心得 Lv 3 is not met and its skill points are not enough
- **THEN** the seal is disabled and the line shows `前置技能：防禦心得 Lv 3・技能點不足`

#### Scenario: Cost line

- **WHEN** a card's next level costs 27,000 money and 2,587 skill points, and the money is not enough
- **THEN** the footer shows `升級需要 27,000 金錢 2,587 技能點` with `27,000 金錢` in red

#### Scenario: Maximum level

- **WHEN** a skill is at its maximum level
- **THEN** its footer shows `已達最高等級` and the `精通` seal and no button

---
### Requirement: Learning from the skills page

Pressing an enabled seal SHALL send `POST /api/skills/learn` with the skill id and, when the shown job is not the current job, the shown job's id, with the shared waiting ink dots (see the `action-feedback` capability). On success the screen SHALL replace the skill overview and the character with the response, stay on the same job with the same card expanded, update the wallet, and show a success popup with one "確定" button that a press outside also closes:

- **升級成功**: the skill icon (with a `精通` seal when the new level is the maximum), the name, `Lv old → Lv new / M`, the diamonds, and the new level's detail rows, with the rows that differ from the previous level in green.
- **習得成功** (from level 0): the skill icon, the name, `Lv 1 / M`, the diamonds and level 1's detail rows.

On failure the screen SHALL keep its state and show the shared failure popup with `連線失敗`, or the text of the first known reason: `金錢不足` for `NOT_ENOUGH_MONEY`, `技能點不足` for `NOT_ENOUGH_PROFICIENCY`, `前置技能：＜name＞ Lv N` for `PREREQUISITE`, `已達最高等級` for `MAX_LEVEL`, `不是這個職業的技能` for `WRONG_JOB` and `尚未學會這個技能` for `NOT_LEARNED`.

#### Scenario: Upgrade with the current job

- **WHEN** the player upgrades 爆氣 from Lv 6 with the current job and the request succeeds
- **THEN** the card shows `Lv 7/10`, the switcher shows the remaining skill points, and the `升級成功` popup shows `Lv 6 → Lv 7 / 10`

#### Scenario: Upgrade with a previous job

- **WHEN** the shown job is 術士 and the player upgrades 魔力增幅
- **THEN** the request carries `jobId` `job-7` and the 術士's skill points in the switcher decrease

#### Scenario: Learning a new skill

- **WHEN** the player learns 防禦心得 from level 0 and the request succeeds
- **THEN** the `習得成功` popup shows `Lv 1 / 10`

#### Scenario: Server rejection

- **WHEN** learning fails with `NOT_ENOUGH_MONEY`
- **THEN** the failure popup shows `金錢不足` and the card is unchanged

---
### Requirement: Character screen layout follows the stage height

With stage height H from 624 to 780, the screen SHALL use the card scale cs = 0.88 + (H − 624) / 156 × 0.12 and the desk edge dt = 16 + 329 × cs + 7. The registration card SHALL keep its top right corner at (right 8, top 16) and scale by cs. The portrait SHALL be 336 × cs tall with its top at dt + 6 − 336 × cs, and the centre of its feet SHALL be at x = 110.5 × cs − 10 after shifting the image by the per-portrait feet offset times the portrait height. The journal tabs SHALL be at dt + 4 and the journal SHALL run from dt + 40 to the bottom of the stage, scrolling inside. Text on the card SHALL stay at least 11 px at cs 0.88.

#### Scenario: Layout at the extremes

- **WHEN** the layout is computed for the shortest and the tallest stage
- **THEN** it matches the table

##### Example: layout values

| Stage height | cs | dt | Portrait top | Feet centre x | Journal top |
| --- | --- | --- | --- | --- | --- |
| 624 | 0.88 | 312.52 | 22.84 | 87.24 | 352.52 |
| 780 | 1 | 352 | 22 | 100.5 | 392 |

#### Scenario: Feet offset

- **WHEN** the 術士 male portrait (feet offset +0.035) is 336 px tall
- **THEN** the image shifts left by 11.76 px so its feet stay at the feet centre

---
### Requirement: Job list

The job list SHALL slide in from the right over the whole stage (0.35 seconds) and SHALL have a "角色" back button that slides it out to the character screen. It SHALL show `Job Class` tabs I to V; tiers above the highest tier in the content SHALL look dimmed and, when chosen, SHALL show a `敬請期待` card with the line `更高階的職業會在之後的版本開放` instead of rows. The list SHALL open on the current job's tier each time. Under the tabs a heading SHALL show `CLASS <roman>・<rank>` (ranks 見習、正式、精英、大師、傳奇 for I to V). Each job of the chosen tier SHALL be one row, in the content's order, with the job's scene image as its background, a bust of the job's portrait for the character's sex (or the job icon and `立繪待補` when the manifest has no portrait), the English name, the job name, `value / 3,500` with a bar for that job's proficiency, and chips. The current job's row SHALL carry the tag `現職` and a green frame. A job that is not current and not eligible SHALL be locked: its bust and scene SHALL be darkened, it SHALL carry the tag `Lv <unlockLevel> 解鎖` when the level condition is unmet and `條件未達` otherwise, and its chips SHALL be the first two unmet conditions (`Lv <unlockLevel>`, `<parent name>熟練 <value>/<required>`, or the stat name). Other rows SHALL have one chip: the job's main stat. Pressing a row SHALL open that job's detail.

#### Scenario: Opens on the current tier

- **WHEN** a 狂戰士 presses "轉職"
- **THEN** the list shows `CLASS II・正式` with the eight Class II jobs and 狂戰士 tagged `現職`

#### Scenario: Locked Class II job

- **GIVEN** a level 120 戰士 with 1,000 戰士 proficiency
- **WHEN** the player chooses Class II
- **THEN** 狂戰士's row is darkened, tagged `Lv 150 解鎖`, with chips `Lv 150` and `戰士熟練 1,000/3,500`

#### Scenario: Higher tiers are not open yet

- **WHEN** the player chooses Class III
- **THEN** the list shows the `敬請期待` card and no rows

##### Example: row tags and chips

| Character | Row | Tag | Chips |
| --- | --- | --- | --- |
| level 162 戰士, 戰士 proficiency 3,500 | 戰士 | `現職` | 力量 |
| level 162 戰士, 戰士 proficiency 3,500 | 狂戰士 | none | 力量 |
| level 162 術士, 戰士 proficiency 0 | 騎士 | `條件未達` | `戰士熟練 0/3,500` |
| level 120 戰士, 戰士 proficiency 1,000 | 狂戰士 | `Lv 150 解鎖` | `Lv 150`, `戰士熟練 1,000/3,500` |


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

---
### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or the job icon and `立繪待補` when there is none), and a panel with the job icon, name and `Class <roman> <rank>`, `熟練度 N%` with `value / 3,500` and a bar, and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled with the line `還有 N 項條件未達成` for a locked job (N is the number of unmet conditions), and enabled otherwise. A parchment SHALL first show `成長與補正`, one card with two parts: `每升一級` with six growth ranges in one row in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal; the job's main stat highlighted), and `職業補正` with the job's `bonuses`, four to a row, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name above its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus. The parchment SHALL then list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand one line per level from 1 to M with that level's detail rows, highlighting the character's current level, with `前置技能：<name> Lv N` first when the skill has one. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is; a higher tier job SHALL list `轉職條件` with one line per condition (角色等級 `current / unlockLevel`, `<parent name>熟練度 current / required`, and each stat requirement), each marked ✓ or ✕, followed by `前一階職業` and the parent job's row. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

Scrolling up SHALL first raise the parchment over the portrait until its torn edge sits directly below the back button, with the seal fully visible; from there further scrolling SHALL move only the parchment's content, which SHALL be cut off below the seal instead of passing under it, while the torn edge and the seal stay in place. Scrolling down SHALL first return the content to its top and only then lower the parchment. One continuous drag SHALL carry from one stage into the other. Opening another job's detail SHALL start with the parchment lowered and its content at the top.

#### Scenario: Current job

- **WHEN** a 戰士 opens 戰士's detail
- **THEN** the button reads `目前職業` and is disabled, and `進階路線` lists 狂戰士 and 騎士

#### Scenario: Locked advanced job

- **GIVEN** a level 120 戰士 with 1,000 戰士 proficiency
- **WHEN** the player opens 狂戰士's detail
- **THEN** the button is disabled with `還有 2 項條件未達成`, and `轉職條件` shows ✕ 角色等級 `120 / 150` and ✕ 戰士熟練度 `1,000 / 3,500`

#### Scenario: Skill levels

- **WHEN** a character with 爆氣 at level 6 expands 爆氣 in 戰士's detail
- **THEN** ten level lines are shown and the Lv 6 line is highlighted

#### Scenario: Learning updates the job detail

- **WHEN** the player upgrades 爆氣 from Lv 6 on the skills page and then opens 戰士's detail
- **THEN** 爆氣 shows `Lv 7 / 10`

#### Scenario: Bonuses of 狂戰士

- **GIVEN** 狂戰士 with bonuses strength +15%, physical critical +15% and spirit −10%
- **WHEN** the player opens 狂戰士's detail
- **THEN** `職業補正` shows 力量 `+15%`, 精神 `−10%` and 物理暴擊 `+15%` in that order, the first and third in the positive colour and the second in the negative colour

#### Scenario: A job without bonuses

- **WHEN** the player opens the detail of a job with no bonuses
- **THEN** `職業補正` shows `無`

#### Scenario: A flat bonus has no percent sign

- **WHEN** the player opens the detail of a job with a flat strength bonus of 10
- **THEN** `職業補正` shows 力量 `+10`

#### Scenario: The parchment stops below the back button

- **WHEN** the player scrolls 戰士's detail up as far as it goes
- **THEN** the seal is fully visible below the back button and the last row of the parchment's content is visible

#### Scenario: Scrolling back returns the content first

- **GIVEN** the parchment raised and its content scrolled down
- **WHEN** the player scrolls down
- **THEN** the content returns to its top before the parchment starts to lower

#### Scenario: Growth of 狂戰士

- **WHEN** the player opens 狂戰士's detail
- **THEN** `每升一級` shows HP `+45–70`, SP `+2–4`, 力量 `+3–5` highlighted, 智力 `+0–1`, 敏捷 `+1–3` and 精神 `+1–2`


<!-- @trace
source: job-bonuses
updated: 2026-12-08
code:
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeScreen.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.tsx
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/bag/BagScreen.css
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.css
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/forge/ForgePage.css
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/VitalsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Domain/Characters/Vitals.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - frontend/src/game/jobBonus.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/character.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/bag/testing.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/game/skillOverview.ts
  - admin/src/content/jobs/JobListPage.tsx
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/equipmentStats.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobBook.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - frontend/src/ui/bag/ItemDetails.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
tests:
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
-->

---
### Requirement: Job change from the job detail

Pressing an enabled "轉職" button SHALL first load `GET /api/inventory` behind the shared waiting ink dots and check whether the change would make equipment newly inactive (see "Confirmation before equipment becomes inactive" in the `action-feedback` capability); when the inventory cannot be loaded the screen SHALL keep its state and show the shared failure popup with `連線失敗`. When equipment would become newly inactive the shared confirmation popup SHALL be shown, and the change SHALL continue only after its "轉職" button is pressed. The change SHALL send `POST /api/jobs/change` with the job id, with the shared waiting ink dots (see the `action-feedback` capability). The `轉職成功` popup SHALL NOT list inactive equipment. On success the screen SHALL, after the dots are removed, use the returned character, reload `GET /api/skills` and `GET /api/jobs` (keeping the previous data for any that fails), stay on the same detail, and show a `轉職成功` popup with the job's scene image behind the portrait bust for the character's sex (or the job icon and `立繪待補`), the English name in script, the job icon and name, `Class <roman>・<rank>`, and one "確定" button that a press outside also closes. Behind the popup the registration card, the portrait, the skills page's current job and the job list SHALL already show the new job. On failure the screen SHALL keep its state and show the shared failure popup with the text of the first known reason — `已是目前職業` for `SAME_JOB`, `等級不足` for `LEVEL_TOO_LOW`, `前置職業熟練度不足` for `PARENT_PROFICIENCY_TOO_LOW`, `<stat name>不足` for `STAT_TOO_LOW:<stat>` — or `連線失敗` when there is no response or no known reason.

#### Scenario: Successful change

- **GIVEN** a level 162 戰士 with 3,500 戰士 proficiency
- **WHEN** the player presses "轉職" on 狂戰士's detail and the request succeeds
- **THEN** the `轉職成功` popup shows 狂戰士 and `Class II・正式`, the detail's button reads `目前職業`, and after closing the popup and the job list the card shows 狂戰士

#### Scenario: Server rejection

- **WHEN** the change fails with `LEVEL_TOO_LOW`
- **THEN** the failure popup shows `等級不足` and the character is unchanged

#### Scenario: No response

- **WHEN** the change request gets no response
- **THEN** the failure popup shows `連線失敗`

#### Scenario: A change that makes equipment inactive asks first

- **GIVEN** a character whose boots would become inactive as 術士
- **WHEN** the player presses "轉職" on 術士's detail
- **THEN** `POST /api/jobs/change` is not sent and the confirmation popup lists the boots

#### Scenario: Confirming goes on to the certificate

- **GIVEN** the confirmation popup for changing to 術士
- **WHEN** the player presses its "轉職" and the request succeeds
- **THEN** the `轉職成功` popup shows 術士 without any list of equipment, and closing it shows no other popup

#### Scenario: Cancelling keeps the job

- **GIVEN** the confirmation popup for changing to 術士
- **WHEN** the player presses "取消"
- **THEN** no change request is sent and the detail still offers "轉職"

#### Scenario: The inventory cannot be loaded

- **WHEN** the player presses "轉職" and `GET /api/inventory` gets no response
- **THEN** the failure popup shows `連線失敗` and no change request is sent

<!-- @trace
source: job-bonuses
updated: 2026-12-08
code:
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Application/Inventory/HealthPointsCap.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Items/Buffs.cs
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/api/inventoryData.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/forgeScreen.ts
  - frontend/src/game/bagText.ts
  - backend/EndlessBattle.Application/Honour/HonourService.cs
  - frontend/src/ui/character/JobDetail.tsx
  - backend/EndlessBattle.Domain/Equipment/EquipmentRules.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentBonusTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.tsx
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - backend/EndlessBattle.Tests/Api/ForgeEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminContentReadTests.cs
  - backend/EndlessBattle.Application/Inventory/EquipmentBonusLoader.cs
  - backend/EndlessBattle.Application/Balance/BalanceReportService.cs
  - frontend/src/game/honour.ts
  - frontend/src/ui/shop/testing.ts
  - frontend/src/ui/bag/BagScreen.css
  - admin/src/content/jobs/JobVo.ts
  - frontend/src/api/skillData.ts
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/Jobs/PublicJobService.cs
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - admin/src/content/monsters/MonsterFormModal.tsx
  - backend/EndlessBattle.Tests/Application/HonourServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - backend/EndlessBattle.Application/Jobs/JobService.cs
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Application/Skills/EquippedSkills.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - frontend/src/ui/feedback/InactiveConfirmPopup.css
  - backend/EndlessBattle.Application/Pets/PetService.cs
  - backend/EndlessBattle.Tests/Application/AdventureServiceTests.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/forge/EquipmentLedger.tsx
  - backend/EndlessBattle.Domain/Characters/JobBonusRules.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - frontend/src/ui/create/JobBook.css
  - backend/EndlessBattle.Domain/Mercenaries/MercenarySimulator.cs
  - frontend/src/ui/create/JobBook.tsx
  - frontend/src/ui/forge/ForgePage.css
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/VitalsTests.cs
  - frontend/src/ui/bag/BagScreen.tsx
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Api/Endpoints/JobEndpoints.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - frontend/src/api/publicData.ts
  - backend/EndlessBattle.Domain/Adventure/AdventureSimulator.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - backend/EndlessBattle.Application/Forge/ForgeService.cs
  - backend/EndlessBattle.Domain/Characters/Vitals.cs
  - backend/EndlessBattle.Tests/Application/ForgeServiceTests.cs
  - backend/EndlessBattle.Tests/Domain/Adventure/RestRulesTests.cs
  - backend/EndlessBattle.Tests/Content/OfficialJobStatsTests.cs
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentRulesTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Forge/Socket.cs
  - frontend/src/game/jobBonus.ts
  - frontend/src/game/inventory.ts
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/game/character.ts
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Application/Admin/Content/JobBonusCheck.cs
  - frontend/src/ui/bag/testing.ts
  - backend/content/jobs.json
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Application/Adventure/AdventureService.cs
  - backend/EndlessBattle.Application/Characters/CharacterService.cs
  - docs/superpowers/specs/2026-10-23-deferred-backlog.md
  - frontend/src/game/skillOverview.ts
  - admin/src/content/jobs/JobListPage.tsx
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Domain/Equipment/Loadout.cs
  - backend/EndlessBattle.Tests/TestContent/items.json
  - backend/EndlessBattle.Tests/Content/BalanceTests.cs
  - backend/EndlessBattle.Domain/Equipment/EquipmentBonus.cs
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - frontend/src/game/equipmentActivity.ts
  - frontend/src/game/equipmentStats.ts
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - frontend/src/game/inactiveConfirm.ts
  - backend/EndlessBattle.Tests/Application/InventoryServiceTests.cs
  - frontend/src/game/jobBook.ts
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/openapi/EndlessBattle.Api.json
  - admin/src/api/schema.ts
  - frontend/src/ui/bag/ItemDetails.tsx
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Domain/Items/BuffsTests.cs
  - frontend/src/ui/forge/testing.ts
  - backend/EndlessBattle.Api/Endpoints/PublicEndpoints.cs
  - frontend/src/ui/shop/MenuPage.tsx
  - frontend/src/ui/shop/PurchaseCard.tsx
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Tests/Domain/Equipment/EquipmentActivityTests.cs
tests:
  - frontend/src/api/inventoryData.test.ts
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/forge/ForgeSocket.test.tsx
  - frontend/src/game/shop.test.ts
  - frontend/src/game/bagText.test.ts
  - frontend/src/game/inventory.test.ts
  - frontend/src/game/forgeRecipes.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/game/characterScreen.test.ts
  - admin/src/content/monsters/MonsterFormModal.test.tsx
  - frontend/src/ui/create/JobBook.test.tsx
  - frontend/src/game/jobBonus.test.ts
  - frontend/src/api/skillData.test.ts
  - frontend/src/game/forge.test.ts
  - frontend/src/ui/bag/BagInactiveMarks.test.tsx
  - frontend/src/ui/shop/ShopPurchase.test.tsx
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/forge/ForgeLedger.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/game/forgeResults.test.ts
  - frontend/src/api/publicData.test.ts
  - frontend/src/ui/bag/BagInactiveConfirm.test.tsx
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
-->