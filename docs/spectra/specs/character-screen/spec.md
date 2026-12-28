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

The registration card SHALL show the character's name; the current job's name and `Lv N`; a "轉職" button; `熟練度 Lv N` for the current job's proficiency level with `inLevel / forNextLevel` on the right and one bar below, taken from the current job's entry in `GET /api/jobs` (`proficiencyLevel`, `proficiencyInLevel`, `proficiencyForNextLevel`); the bar SHALL show only the progress inside the current level, filled to `proficiencyInLevel` ÷ `proficiencyForNextLevel` as a percent rounded down; at level 5 the level SHALL read `Lv Max`, the right side SHALL be empty, and the bar SHALL be full and gold; the sex and birth names from the public settings; `HP current / maximum`, `SP current / maximum` and `EXP N%` (experience divided by the next level's experience, rounded down), each with a bar. Numbers SHALL use thousands separators. The portrait SHALL be the current job's portrait for the character's sex (the female portrait for sex 2, the male portrait otherwise). When the content manifest has no portrait for that job and sex, the portrait area SHALL show `立繪待補` instead, without any image. The card SHALL NOT show a job icon. The "轉職" button SHALL open the temple's job list (see the `temple-jobs` capability, "Arriving from the character screen"); the character screen SHALL have no job list, job detail or job change of its own. The card SHALL NOT show an element.

#### Scenario: Card values

- **GIVEN** a level 162 戰士 named 收尾者 with 12,450 戰士 proficiency points (level 2, 2,450 of 9,000 inside the level), 6,212 of 9,640 HP, 980 of 1,205 SP and 42,000 of 100,000 experience
- **WHEN** the character screen has loaded
- **THEN** the card shows 收尾者, 戰士, `Lv 162`, `熟練度 Lv 2`, `2,450 / 9,000` with the bar filled to 27%, `HP 6,212 / 9,640`, `SP 980 / 1,205` and `EXP 42%`

#### Scenario: Proficiency at level 5

- **WHEN** the current job's proficiency level is 5
- **THEN** the card shows `熟練度 Lv Max`, no numbers beside it, and a full gold bar

#### Scenario: Proficiency at level 0

- **WHEN** the current job has 1,260 proficiency points
- **THEN** the card shows `熟練度 Lv 0`, `1,260 / 4,000` and the bar filled to 31%

#### Scenario: Portrait by sex

- **WHEN** a female 術士 opens the character screen
- **THEN** the portrait is the 術士 female portrait

#### Scenario: Job without a portrait

- **WHEN** a 劍士 (`job-10`) opens the character screen and the manifest has no 劍士 portrait
- **THEN** the portrait area shows `立繪待補` and no image

#### Scenario: No element on the card

- **WHEN** the character screen has loaded
- **THEN** the card shows the sex and birth names and no 屬性 entry

#### Scenario: No job icon beside the job name

- **WHEN** a 戰士 (`job-6`) opens the character screen
- **THEN** the card shows the job name 戰士 as text and contains no job icon image

#### Scenario: The job change button leads to the temple

- **WHEN** the player presses "轉職" on the registration card
- **THEN** the temple's job list is shown with the back button "角色", and pressing it shows the character screen again


<!-- @trace
source: temple-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/temple/hall.webp
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/temple/PriestessTalk.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - frontend/src/ui/feedback/InactiveConfirmPopup.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/game/jobPages.ts
  - frontend/src/ui/feedback/useLoad.ts
  - frontend/src/ui/kit/StatusTag.stories.tsx
  - frontend/src/ui/character/JobList.tsx
  - docs/art/README.md
  - frontend/src/ui/skills/SkillLevelSlider.css
  - frontend/src/ui/temple/templeScreenTesting.tsx
  - frontend/src/ui/kit/Slider.tsx
  - frontend/src/ui/kit/LevelSlider.stories.tsx
  - frontend/src/ui/character/JobRowButton.tsx
  - frontend/src/ui/temple/JobRows.tsx
  - frontend/src/ui/feedback/InactiveConfirmPopup.css
  - frontend/src/ui/ContentImage.tsx
  - frontend/src/ui/kit/LevelSlider.tsx
  - frontend/src/ui/skills/SkillLevelSlider.tsx
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/ui/character/JobPages.css
  - frontend/src/game/inactiveConfirm.ts
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/sliderKeys.ts
  - frontend/src/ui/temple/RebirthCeremony.tsx
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/skillInformation.ts
  - frontend/src/ui/character/JobChangedPopup.tsx
  - frontend/src/ui/character/testing.ts
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/ui/temple/JobDetailPanel.tsx
  - frontend/src/render/portraitFigure.ts
  - frontend/src/game/templeTalk.ts
  - frontend/src/assets/temple/quill.webp
  - frontend/src/ui/kit/StatusTag.tsx
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/assets/temple/interior.webp
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/ui/temple/RebirthPanel.tsx
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/ui/kit/Panel.tsx
  - frontend/src/ui/bag/EquipmentPage.tsx
  - frontend/src/ui/temple/ConfirmationCard.tsx
  - frontend/src/ui/temple/TempleScreen.css
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/temple/JobChangedScene.tsx
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/theme.css
  - frontend/src/game/town.ts
  - frontend/src/motion/timings.ts
  - frontend/src/ui/character/StatDetailPage.css
  - frontend/src/game/rebirth.ts
tests:
  - frontend/src/ui/kit/Panel.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/skillInformation.test.ts
  - frontend/src/game/town.test.ts
  - frontend/src/ui/feedback/useLoad.test.tsx
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/templeTalk.test.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/temple/ChangingJob.test.tsx
  - frontend/src/game/templeJobs.test.ts
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/kit/LevelSlider.test.tsx
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/ui/temple/Rebirth.test.tsx
-->

---
### Requirement: Wallet

The wallet SHALL show the character's money with thousands separators on the skills page only, on a line of its own above the job switcher, at the right; it SHALL stay at the top of the journal together with the switcher while the skills scroll, and SHALL show the new amount as soon as a learning response arrives. The abilities page and the desk edge SHALL NOT show the wallet.

#### Scenario: Money after learning

- **WHEN** learning a skill that costs 2,000 money succeeds with 5,000 money
- **THEN** the wallet shows `3,000`

#### Scenario: The abilities page has no wallet

- **WHEN** the player is on the abilities page
- **THEN** no wallet is shown


<!-- @trace
source: character-journal-slide
updated: 2026-12-26
code:
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/motion/timings.ts
  - admin/src/content/jobs/testData.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/game/statDetail.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/ui/theme.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/journalSlide.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/game/characterScreen.ts
tests:
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/bagStats.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/setup.ts
-->

---
### Requirement: Abilities page

The abilities page SHALL show, in order:

- **能力**: the four base stats (力量, 智力, 敏捷, 精神) in two columns, each as the adjusted value the character response reports (own value, equipment, job bonuses and proficiency rewards together). The parts SHALL NOT be shown separately on this page. Only when the page URL's query string has a `debug` parameter, the heading's right end SHALL hold a "明細" button that opens the stat detail page at its top; otherwise the page SHALL have no way to open the stat detail page.
- **戰鬥數值**: twelve values from the character response — for 物理 and for 魔法 each 傷害, 護甲, 暴擊 and 暴擊抵抗, and the single values 命中, 迴避, 魔法抵抗 and 異常狀態抵抗 — as a table headed 物理 and 魔法 with the rows 傷害, 護甲, 暴擊 and 暴擊抵抗, followed by a two-column grid with 命中 and 迴避 on the left and 魔法抵抗 and 異常狀態抵抗 on the right. 傷害 SHALL show the maximums; every number SHALL have thousands separators and SHALL be shown as a value, never as a percentage. HP 上限 and SP 上限 SHALL NOT be listed here. With the `debug` parameter, the heading's right end SHALL hold a "明細" button that opens the stat detail page scrolled to its 戰鬥數值 section. The page SHALL NOT have a separate section for proficiency rewards.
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
source: combat-stat-weights
updated: 2026-12-09
code:
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Tests/Domain/Battle/CombatantStateTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/skills/SkillEffectFields.tsx
  - admin/src/content/jobs/testData.ts
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattlePetTests.cs
  - frontend/src/ui/bag/testing.ts
  - backend/EndlessBattle.Tests/Fixtures/seven-stat-baseline.json
  - admin/src/content/skills/SkillVo.ts
  - backend/EndlessBattle.Tests/Support/TestSkills.cs
  - frontend/src/api/characterData.ts
  - backend/EndlessBattle.Tests/Api/JobEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/BattleRatingsTests.cs
  - admin/src/report/ReportPage.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminReportTests.cs
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Domain/Battle/BattleRatings.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminBalanceEndpoints.cs
  - backend/EndlessBattle.Api/Endpoints/InventoryEndpoints.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Tests/Support/WarriorHitWeights.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/CombatWeightsTests.cs
  - backend/EndlessBattle.Tests/TestContent/skills.json
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/EndlessBattle.Domain/Characters/DerivedStats.cs
  - backend/EndlessBattle.Tests/Domain/DerivedStatsTests.cs
  - frontend/src/game/bagStats.ts
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Tests/Api/CharacterEndpointsTests.cs
  - frontend/src/game/jobBonus.ts
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/game/inventory.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/MonsterDefinition.cs
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Infrastructure/Content/SkillPartsReader.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Domain/Content/JobBonus.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Tests/Support/SkillPreset.cs
  - backend/content/skills.json
  - admin/src/content/jobs/jobBonuses.ts
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Application/Admin/Content/JobCombatWeightsCheck.cs
  - admin/src/api/report.ts
  - admin/src/content/jobs/jobCombatWeights.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CriticalDamageTests.cs
  - backend/balance-baseline/report.json
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/SkillCasterTests.cs
  - backend/EndlessBattle.Application/Inventory/InventoryView.cs
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/EndlessBattle.Tests/Infrastructure/FileBalanceBaselineStoreTests.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/game/statDetail.ts
  - backend/EndlessBattle.Application/Balance/JobAbilitiesService.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Domain/Battle/RatingPercents.cs
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - admin/src/api/schema.ts
  - backend/EndlessBattle.Api/Endpoints/CharacterEndpoints.cs
  - admin/src/report/JobAbilitiesSection.tsx
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - frontend/src/game/statBreakdown.ts
  - backend/EndlessBattle.Api/Endpoints/Admin/AdminEndpoints.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - frontend/src/ui/debugMode.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Api/Admin/AdminBalanceEndpointsTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Domain/Battle/BattleModifiers.cs
  - backend/EndlessBattle.Application/Admin/ContentJobAbilitiesService.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Application/Inventory/InventoryService.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
tests:
  - admin/src/content/skills/SkillEffect.test.tsx
  - tools/content-sheet/src/tables.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/bagStats.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/game/equipmentActivity.test.ts
  - frontend/src/ui/bag/BagScreen.test.tsx
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/test/fixtures.ts
-->

---

#### Scenario: Opening the detail from 戰鬥數值

- **GIVEN** the page was opened with `?debug` in the URL
- **WHEN** the player presses the "明細" button of the 戰鬥數值 heading
- **THEN** the stat detail page opens with its 戰鬥數值 section in view and every row collapsed

#### Scenario: No detail buttons in normal play

- **WHEN** the abilities page is shown and the URL has no `debug` parameter
- **THEN** neither heading has a "明細" button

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

The skills page SHALL show one job at a time from the skill overview's `jobs`, starting with the current job each time the page opens. A switcher at the top SHALL show the shown job's name, `現職` when it is the current job, and `Class R・rank・已學 L / T 招` for the current job or `Class R・rank・已學 L 招` for another job (R is the Roman class number, rank is 見習, 正式, 精英, 大師 or 傳奇 for classes I to V, L the learned skills and T the job's skills). Pressing the switcher SHALL open the list of the overview's jobs as a layer floating over the skill list, which SHALL NOT move the skills below it; a dim cover SHALL lie behind the layer, and pressing the cover SHALL close the list without changing the job. The layer SHALL have a row of five class tabs I to V and, below it, the jobs of the chosen class in two columns in the overview's order, each with its name and `現職` or `已學 L 招`. A class without a job in the overview SHALL have its tab disabled. The list SHALL open on the class of the shown job. Neither the switcher nor the list SHALL show a job icon or any other image. Choosing a job SHALL close the list and show that job's skills. The skills page SHALL NOT show the words 熟練度 or 技能點.

#### Scenario: Switcher of the current job

- **GIVEN** a 戰士 who has learned 3 of the 戰士's 4 skills
- **WHEN** the skills page opens
- **THEN** the switcher shows 戰士, `現職` and `Class I・見習・已學 3 / 4 招`, and no 技能點

#### Scenario: Choosing a previous job

- **WHEN** the player opens the switcher and chooses 術士
- **THEN** the page lists only the 術士 skills the character has learned

#### Scenario: Job list entries

- **GIVEN** a 戰士 (class I) who learned 2 術士 skills as a 術士 (class I) and 1 劍士 skill as a 劍士 (class II), with 戰士 shown
- **WHEN** the player opens the switcher
- **THEN** the list is on tab I and shows 戰士 with `現職` and 術士 with `已學 2 招`, tab II is enabled, and tabs III to V are disabled

#### Scenario: Changing the class tab

- **WHEN** the player presses tab II in that list
- **THEN** the list shows 劍士 with `已學 1 招` and no class I job

#### Scenario: The list opens on the shown job's class

- **GIVEN** the same character with 劍士 shown
- **WHEN** the player opens the switcher
- **THEN** the list is on tab II

#### Scenario: Pressing outside closes the list

- **WHEN** the player presses the dim cover
- **THEN** the list closes and the shown job is unchanged

#### Scenario: The switcher and its list have no images

- **GIVEN** a 戰士 who learned 2 術士 skills as a 術士
- **WHEN** the player opens the switcher
- **THEN** the switcher and the rows of 戰士 and 術士 contain no image, and each row reads the job name followed by `現職` or `已學 2 招`


<!-- @trace
source: character-journal-slide
updated: 2026-12-26
code:
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/motion/timings.ts
  - admin/src/content/jobs/testData.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/game/statDetail.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/ui/theme.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/journalSlide.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/game/characterScreen.ts
tests:
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/bagStats.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/setup.ts
-->

---
### Requirement: Skill cards

Each skill of the shown job SHALL be a card with the skill icon (active or passive frame), the name, `Lv N/M` or `未習得` when not learned, one diamond per level up to the maximum with the learned ones lit, a tag reading `主動・攻擊` or `主動・輔助` for an active skill (from its `Role` row) and `被動` for a passive skill, and the description. When the description is empty, the card SHALL show `（說明待補）`. Pressing a card's header SHALL expand it and collapse the card expanded before. An expanded card SHALL show one skill information block (see "Skill information block"): for a learned skill below its maximum level, under the heading `Lv N → Lv N+1`, the next level compared with the current level; for a skill not learned, level 1 alone; at the maximum level, the current level alone. Its footer SHALL show:

- At the maximum level: `已達最高等級` and a `精通` seal.
- Otherwise: `升級需要 X 金錢` (or `學習需要` when not learned), with the amount in red when the money is not enough, and a red seal button labelled `升級` (or `學習` when not learned).
- When `canLearn` is false: the seal is disabled and, on the next line, the unmet reasons joined by `・` — `前置技能：＜name＞ Lv N` and `金錢不足`, in that order.

#### Scenario: Disabled reasons

- **WHEN** an expanded card's prerequisite 防禦心得 Lv 3 is not met and its money is not enough
- **THEN** the seal is disabled and the line shows `前置技能：防禦心得 Lv 3・金錢不足`

#### Scenario: Cost line

- **WHEN** a card's next level costs 27,000 money and the money is not enough
- **THEN** the footer shows `升級需要 27,000 金錢` with `27,000 金錢` in red and no skill-point amount

#### Scenario: Maximum level

- **WHEN** a skill is at its maximum level
- **THEN** its footer shows `已達最高等級` and the `精通` seal and no button

#### Scenario: An expanded card compares with the next level

- **WHEN** the player expands 重斬 at level 3 of 5
- **THEN** the card is headed `Lv 3 → Lv 4` and its block reads `消耗 SP 10 → 11` and `造成 156% → 164% 物理傷害`

#### Scenario: A skill not learned shows level 1

- **WHEN** the player expands 鐵壁 that is not learned
- **THEN** the block is level 1 alone, with no arrow and no `新` mark

#### Scenario: The tag carries the role

- **WHEN** the cards of 重斬 (active, `Role` `攻擊`), 爆氣 (active, `Role` `輔助`) and 鐵壁 (passive) are shown
- **THEN** their tags read `主動・攻擊`, `主動・輔助` and `被動`


<!-- @trace
source: skill-info-unified
updated: 2026-12-26
code:
  - frontend/src/assets/content-manifest.json
-->

---
### Requirement: Learning from the skills page

Pressing an enabled seal SHALL send `POST /api/skills/learn` with the skill id and no job id, whichever job is shown, with the shared waiting ink dots (see the `action-feedback` capability). On success the screen SHALL replace the skill overview and the character with the response, stay on the same job with the same card expanded, update the wallet, and show a success popup with one "確定" button that a press outside also closes:

- **升級成功**: the skill icon (with a `精通` seal when the new level is the maximum), the name, `Lv old → Lv new / M`, the diamonds, and the new level's skill information block compared with the previous level.
- **習得成功** (from level 0): the skill icon, the name, `Lv 1 / M`, the diamonds and level 1's skill information block alone.

On failure the screen SHALL keep its state and show the shared failure popup with `連線失敗`, or the text of the first known reason: `金錢不足` for `NOT_ENOUGH_MONEY`, `前置技能：＜name＞ Lv N` for `PREREQUISITE`, `已達最高等級` for `MAX_LEVEL` and `不是這個職業的技能` for `WRONG_JOB`.

#### Scenario: Upgrade with the current job

- **WHEN** the player upgrades 爆氣 from Lv 6 with the current job and the request succeeds
- **THEN** the card shows `Lv 7/10`, the wallet shows the remaining money, and the `升級成功` popup shows `Lv 6 → Lv 7 / 10`

#### Scenario: Upgrade with a previous job shown

- **WHEN** the shown job is 術士 and the player upgrades 魔力增幅
- **THEN** the request carries only the skill id, and the page stays on 術士 with the card expanded

#### Scenario: Learning a new skill

- **WHEN** the player learns 防禦心得 from level 0 and the request succeeds
- **THEN** the `習得成功` popup shows `Lv 1 / 10`

#### Scenario: Server rejection

- **WHEN** learning fails with `NOT_ENOUGH_MONEY`
- **THEN** the failure popup shows `金錢不足` and the card is unchanged

#### Scenario: The upgrade popup compares the two levels

- **WHEN** the player upgrades 鐵壁 from Lv 4 to Lv 5 and the request succeeds
- **THEN** the `升級成功` popup's block reads `受到的物理傷害 -6% → -8%` and `HP 低於 30% 時 受到的物理傷害 -8%` with `新`


<!-- @trace
source: skill-info-unified
updated: 2026-12-26
code:
  - frontend/src/assets/content-manifest.json
-->

---
### Requirement: Character screen layout follows the stage height

With stage height H from 624 to 780, the screen SHALL use the card scale cs = 0.88 + (H − 624) / 156 × 0.12 and the desk edge dt = 16 + 329 × cs + 7. The registration card SHALL keep its top right corner at (right 8, top 16) and scale by cs. The portrait SHALL be 336 × cs tall with its top at dt + 6 − 336 × cs, and the centre of its feet SHALL be at x = 110.5 × cs − 10 after shifting the image by the per-portrait feet offset times the portrait height. At rest the journal tabs SHALL be at dt + 4 and the journal SHALL run from dt + 40 to the bottom of the stage, scrolling inside; the journal moves up from there as "The journal slides over the desk" describes. Text on the card SHALL stay at least 11 px at cs 0.88.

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


<!-- @trace
source: character-journal-slide
updated: 2026-12-26
code:
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/motion/timings.ts
  - admin/src/content/jobs/testData.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/game/statDetail.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/ui/theme.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/journalSlide.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/game/characterScreen.ts
tests:
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/bagStats.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/setup.ts
-->

---
### Requirement: Stat detail page

The stat detail page SHALL slide in from the right like the job list, on the same paper background, with a "角色" back button at the top left that returns to the abilities page and no page title, and SHALL scroll as one page. It SHALL load `GET /api/characters/me/stat-breakdown` when it opens and SHALL show the numbers of that response without recomputing them. It SHALL have two sections: **能力** with the rows 力量, 智力, 敏捷, 精神, and **戰鬥數值** with the rows 物理傷害, 魔法傷害, 物理護甲, 魔法護甲, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 命中, 迴避, 魔法抵抗, 異常狀態抵抗; a damage row SHALL be left out when the response has null for it. Each row SHALL show the name and the result (`value`, or `maximum` for damage) with thousands separators, and SHALL expand and collapse when pressed; several rows MAY be open at once and every row SHALL start collapsed.

An expanded stat, rating or armor row SHALL list, in this order and leaving out every line whose number is 0: the base lines (`基礎 <base>` for a base stat; for a battle rating or an armor, one line per entry of `terms` written `<stat name> <value> × <weight>` with the product, at most one decimal, like the term lines of a damage row), `裝備`, `職業補正` (the job's flat value), `熟練度獎勵` (the flat sum); then, when either percent is not 0, a ruled `小計` line, `職業補正 +N%`, `熟練度獎勵 +N%`, and a ruled last line with the calculation (`<小計> × <100 + percents>%`) on the left and the result on the right. Without a percent, a row with two or more lines SHALL end with `合計 <value>` and a row with one line SHALL have no total line; a row whose numbers are all 0 SHALL show only `基礎 0`. Added amounts SHALL be written with a sign (`+21`, `−10%`, using the minus sign `−`). When the subtotal is negative the calculation SHALL be written as `<小計> ＋ <|小計|> × <percent>%`. The page SHALL take the subtotal and the products of the damage terms from the response (`subtotal`, `product`). When the entry's `floored` is true, the row SHALL end with a `最低 0` line after its other lines.

An expanded damage row SHALL NOT show a 職業倍率 line. It SHALL list one line per entry of `terms` (`<stat name> <value> × <weight>` with the product, at most one decimal), a ruled `基礎傷害` line (at most one decimal), `裝備物理攻擊 +N%` or `裝備魔法攻擊 +N%` only when it is not 0, a ruled `上限` line with the calculation and the maximum, and a `下限` line with `<maximum> × 穩定度 <stability>%` and the minimum.

While the breakdown is loading or when it fails, the page SHALL follow the screen's common loading and load-failure behaviour.

#### Scenario: A stat with flat and percent parts

- **GIVEN** a breakdown whose strength entry has `base` 340, `equipment` 21, `proficiencyFlat` 30, `jobPercent` 10 and `value` 430
- **WHEN** the player expands 力量
- **THEN** the lines are `基礎 340`, `裝備 +21`, `熟練度獎勵 +30`, `小計 391`, `職業補正 +10%`, and `391 × 110%` with 430

##### Example: which lines a row shows

| Entry | Lines |
| --- | --- |
| magic critical: `terms` spirit 168 × 1, `base` 168, everything else 0 | `精神 168 × 1　168` only |
| hit: `terms` strength 430 × 0.3 and agility 171 × 0.7, `base` 249, everything else 0 | `力量 430 × 0.3　129`, `敏捷 171 × 0.7　119.7`, `合計 249` |
| intelligence: `base` 90, `equipment` 6, no percent | `基礎 90`, `裝備 +6`, `合計 96` |
| spirit: `base` 150, `equipment` 10, `jobPercent` −10, `value` 144 | `基礎 150`, `裝備 +10`, `小計 160`, `職業補正 −10%`, `160 × 90%　144` |
| physical armor: `terms` strength 430 × 0.2, `equipment` 785, `subtotal` 871, `jobPercent` 10, `proficiencyPercent` 2, `value` 976 | `力量 430 × 0.2　86`, `裝備 +785`, `小計 871`, `職業補正 +10%`, `熟練度獎勵 +2%`, `871 × 112%　976` |
| magic armor: `terms` spirit 10 × 0.1, `equipment` −21, `subtotal` −20, `jobPercent` −10, `value` −22 | `精神 10 × 0.1　1`, `裝備 −21`, `小計 −20`, `職業補正 −10%`, `−20 ＋ 20 × −10%　−22` |
| magic armor: everything 0 | `基礎 0` only |

##### Example: damage lines

| Damage entry | Lines |
| --- | --- |
| terms strength 430 × 1.2 and agility 171 × 0.4, `baseDamage` 584.4, attack 30, maximum 760, stability 75, minimum 570 | `力量 430 × 1.2　516`, `敏捷 171 × 0.4　68.4`, `基礎傷害 584.4`, `裝備物理攻擊 +30%`, `上限 584.4 × 130%　760`, `下限 760 × 穩定度 75%　570` |
| attack 0, `baseDamage` 107.6, maximum 108 | no attack line, `上限 107.6　108` |
| `magicDamage` null | no 魔法傷害 row |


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
### Requirement: Mastery skills on the skills page

On the skills page a skill of the overview with `mastery` true SHALL be shown as the last card of its job, for the current job and for held jobs alike, with a gold ring on its icon and a "奧義" mark where other cards show the level. Expanded, it SHALL show the skill information block of its single level without a level heading and SHALL NOT show an upgrade row (no cost, no button, no mastered mark). A job row's learned count (`已學 N / M 招`) SHALL NOT count mastery skills.

#### Scenario: Mastery card

- **GIVEN** an overview whose 戰士 entry lists four skills and then a skill with `mastery` true
- **WHEN** the player opens the 戰士 skills
- **THEN** the mastery skill is the fifth card with the "奧義" mark and no level, expanding it shows its block and no upgrade row, and the job row's count is out of 4


<!-- @trace
source: skill-info-unified
updated: 2026-12-26
code:
  - frontend/src/assets/content-manifest.json
-->

---
### Requirement: Skill icons sit in rounded square frames

Every place that shows a skill icon SHALL show it filling a rounded square frame drawn by the page, not a round frame image: the skill cards and the learned-skill popup of the character screen, the skill rows and mastery card of the job pages, the skill rail and the skill slot sheet of the adventure screen, and the weapon skill in the bag's item detail. The frame colour SHALL tell the kind: one colour for active skills, one for passive skills and one, with a glow, for mastery skills of either slot type; the weapon skill in the bag SHALL use the active frame. The icon SHALL be the content image of the skill, cropped to cover the inside of the frame, and SHALL fall back to the skill placeholder when the image is missing or fails to load. While the adventure screen's skill overview is loading, a filled seal of the skill rail SHALL show the frame without an icon. A mastery skill that the character has not gained SHALL be shown on its job page dimmed, with a faint frame and no glow. The round frame images SHALL no longer be used or preloaded.

#### Scenario: Frames tell the kind

##### Example: skill and frame

| Skill | Where | Frame |
| --- | --- | --- |
| 重斬 (active) | character screen skill card | active |
| 鐵壁 (passive) | character screen skill card | passive |
| 不屈 (passive, mastery) | adventure skill rail | mastery |
| 魔力奔流 (active, mastery) | job page mastery card | mastery |
| a weapon's skill | bag item detail | active |

#### Scenario: A skill without an image

- **WHEN** a skill whose id has no image in the content manifest is shown in any of these places
- **THEN** the frame shows the skill placeholder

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
### Requirement: Skill information block

The skills page, the job detail, the learning popups and the adventure screen SHALL show a level of a skill as one skill information block built from that level's detail rows (see "Skill level detail rows" in the `skill-learning` capability):

- A first line of name and value pairs in this order, wrapping when it does not fit: one `發動` pair for the `Timing` row with its text; one pair for the `Trigger` row — `機率` with `N%` when the text is exactly `機率 N%`, nothing when the text is `常駐`, and `發動` with the whole text otherwise; `消耗` with the `Cost` row's text; `冷卻` with the `Cooldown` row's text. A level with none of these SHALL have no first line.
- Below it one line per `Effect` row, in the rows' order, each with a diamond bullet.

The `Role` row SHALL NOT be shown in the block.

When a block is shown compared with an earlier level, two texts count as the same text with other numbers when they are equal once every number (an optional sign, digits, an optional decimal part and an optional `%`) is left out:

- A first-line value that is the earlier value with other numbers SHALL show each changed number as the earlier number, `→` and the new number, the new number in the positive colour and bold; a first-line pair that the earlier level lacks, or whose text differs in more than its numbers, SHALL be shown whole in the positive colour.
- Effect lines SHALL be paired in order, each line with the first unpaired earlier line that is the same text apart from its numbers; a paired line shows its changed numbers as `earlier → new` in the same way.
- A line left unpaired that is an unpaired earlier line followed by more text, or an unpaired earlier line with one parenthesised note inserted, SHALL be paired with that earlier line, the added text shown in the positive colour.
- A line still unpaired SHALL be shown in the positive colour with a `新` mark.
- An earlier line left unpaired SHALL be shown struck through, placed before the first new line, or after the last line when there is no new line.

When a block only marks what a level adds (the job detail), it SHALL show no earlier number and no struck line: only the `新` mark on lines the comparison leaves unpaired and the positive colour on added text.

#### Scenario: A level shown alone

- **WHEN** the block of 重斬 level 3 is shown alone
- **THEN** the first line reads `機率 100%`, `消耗 SP 10`, `冷卻 5 回合` and the only effect line reads `造成 156% 物理傷害`

#### Scenario: A passive level has no first line

- **WHEN** the block of 鐵壁 level 4 (rows: `Trigger` `常駐`, `Effect` `受到的物理傷害 -6%`) is shown
- **THEN** it has no first line and one effect line

#### Scenario: Timing and conditions share the first line

- **WHEN** the block of 魔力吸收 level 1 (rows: `Timing` `魔法命中後`, `Trigger` `常駐`, `Effect` `回復 SP 傷害×1%`) is shown
- **THEN** the first line reads `發動 魔法命中後` and the effect line reads `回復 SP 傷害×1%`

#### Scenario: Comparing two levels

- **WHEN** a block is shown for the later level of a row in the example, compared with the earlier level
- **THEN** it reads as the row says

##### Example: comparisons

| Skill | Earlier level | Later level | Shown |
| --- | --- | --- | --- |
| 重斬 Lv 3 → 4 | `消耗 SP 10`; `造成 156% 物理傷害` | `消耗 SP 11`; `造成 164% 物理傷害` | `消耗 SP 10 → 11`; `造成 156% → 164% 物理傷害`; `機率 100%` and `冷卻 5 回合` unchanged |
| 重斬 Lv 4 → 5 | `冷卻 5 回合` | `冷卻 4 回合` | `冷卻 5 → 4 回合` |
| 鐵壁 Lv 4 → 5 | `受到的物理傷害 -6%` | `受到的物理傷害 -8%`; `HP 低於 30% 時 受到的物理傷害 -8%` | `受到的物理傷害 -6% → -8%`; the second line whole with `新` |
| 流星拳 Lv 4 → 5 | `造成 5 次 48% 物理傷害（視為普通攻擊）`; `自己命中 -30%，1 回合` | `造成 5 次 51% 物理傷害（視為普通攻擊）` | `造成 5 次 48% → 51% 物理傷害（視為普通攻擊）`; `自己命中 -30%，1 回合` struck through after it |
| 魔力吸收 Lv 4 → 5 | `回復 SP 傷害×1.75%` | `回復 SP 傷害×2%（暴擊時 ×2）` | `回復 SP 傷害×1.75% → 2%` followed by `（暴擊時 ×2）` in the positive colour, without `新` |

#### Scenario: Marking only what a level adds

- **WHEN** the block of 鐵壁 level 5 is shown marking what it adds over level 4
- **THEN** it reads `受到的物理傷害 -8%` with no earlier number, and `HP 低於 30% 時 受到的物理傷害 -8%` with `新`

<!-- @trace
source: skill-info-unified
updated: 2026-12-26
code:
  - frontend/src/assets/content-manifest.json
-->

---
### Requirement: The journal slides over the desk

On the abilities page and the skills page the journal (its paper and its two tabs) SHALL have an offset from 0 (at rest, as the layout requirement places it) to dt − 8 (raised, its tabs in the row of the back button and its paper from 48 to the bottom of the stage). The desk, the portrait and the registration card SHALL NOT move; the raised journal covers them. Scrolling anywhere on the screen SHALL be shared between the offset and the journal's content: an upward scroll SHALL first raise the journal and only at the full offset scroll the content; a downward scroll SHALL first scroll the content back to its top and only then lower the journal. While the journal is fully raised the portrait and the registration card SHALL be faded out.

Changing the journal tab or the shown job SHALL keep the offset and put the content at its top. Expanding a skill card SHALL raise the journal just enough to bring the card's footer with its `升級` or `學習` button into view, and only when the full offset is not enough scroll the content, with the card's top no higher than the bottom of the job switcher. Opening the job list of the switcher SHALL raise the journal just enough to show the whole list; closing it SHALL leave the journal where it is.

#### Scenario: An upward scroll raises the journal before the content

- **WHEN** the scroll in the example is applied
- **THEN** the offset and the content position are as the row says

##### Example: sharing a scroll at stage height 624 (full offset 304.52)

| Offset before | Content before | Scroll | Offset after | Content after |
| --- | --- | --- | --- | --- |
| 0 | 0 | up 100 | 100 | 0 |
| 250 | 0 | up 100 | 304.52 | 45.48 |
| 304.52 | 45.48 | up 60 | 304.52 | 105.48 |
| 304.52 | 105.48 | down 80 | 304.52 | 25.48 |
| 304.52 | 25.48 | down 80 | 250 | 0 |
| 0 | 0 | down 50 | 0 | 0 |

#### Scenario: The visible paper

- **WHEN** the journal is at rest and when it is fully raised
- **THEN** the paper shows about 272 px (rest) and 576 px (raised) of content at stage height 624, and about 388 px and 732 px at stage height 780

#### Scenario: The desk does not move

- **WHEN** the journal is fully raised
- **THEN** the portrait and the registration card are at the positions of the layout requirement, faded out, and the back button and the two tabs are shown

#### Scenario: Changing the tab keeps the height

- **GIVEN** the journal is raised by 200 with the abilities scrolled
- **WHEN** the player presses the skills tab
- **THEN** the offset is still 200 and the skills start at their top

#### Scenario: Expanding a card brings its button into view

- **GIVEN** the journal is at rest at stage height 624 and the footer of the card being expanded would end 120 px below the bottom of the stage
- **WHEN** the player expands the card
- **THEN** the offset becomes 120 and the content is not scrolled

<!-- @trace
source: character-journal-slide
updated: 2026-12-26
code:
  - backend/openapi/EndlessBattle.Api_admin.json
  - frontend/src/ui/character/JobPages.css
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - frontend/src/game/statBreakdown.ts
  - frontend/src/ui/character/useJournalSlide.ts
  - backend/EndlessBattle.Domain/Battle/CombatFormulas.cs
  - frontend/src/motion/timings.ts
  - admin/src/content/jobs/testData.ts
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Mercenaries/MercenarySimulatorTests.cs
  - backend/EndlessBattle.Tests/Application/JobServiceTests.cs
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Jobs/ReachedLevelBonusesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - frontend/src/game/statDetail.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/testing.ts
  - backend/EndlessBattle.Tests/Domain/Adventure/AdventureSimulatorTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - backend/EndlessBattle.Tests/Api/PublicEndpointsTests.cs
  - backend/EndlessBattle.Tests/Api/InventoryEndpointsTests.cs
  - frontend/src/api/inventoryData.ts
  - backend/EndlessBattle.Tests/Application/JobAbilitiesServiceTests.cs
  - admin/src/api/schema.ts
  - admin/src/content/jobs/JobConverter.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobDamageDominantAttackKindTests.cs
  - frontend/src/api/schema.ts
  - backend/EndlessBattle.Tests/Domain/Jobs/JobChangeTests.cs
  - frontend/src/game/bagStats.ts
  - frontend/src/game/jobPages.ts
  - backend/EndlessBattle.Domain/Characters/StatBreakdown.cs
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/ui/create/JobBook.css
  - admin/src/report/jobAbilities.ts
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Support/TestJobs.cs
  - backend/EndlessBattle.Tests/Domain/Characters/StatBreakdownTests.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - frontend/src/ui/character/SkillsPage.tsx
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Content/CombatWeights.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - frontend/src/game/inventory.ts
  - frontend/src/ui/character/JobDetail.tsx
  - frontend/src/ui/theme.css
  - frontend/src/api/characterData.ts
  - frontend/src/game/journalSlide.ts
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/jobTexts.ts
  - frontend/src/ui/character/JobList.tsx
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/game/characterScreen.ts
tests:
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/ui/create/JobBook.test.tsx
  - admin/src/report/ReportPage.test.tsx
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/game/jobTexts.test.ts
  - frontend/src/game/statDetail.test.ts
  - frontend/src/api/characterData.test.ts
  - frontend/src/game/bagStats.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/game/jobPages.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/test/setup.ts
-->