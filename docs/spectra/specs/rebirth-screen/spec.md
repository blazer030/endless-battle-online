# rebirth-screen Specification

## Purpose

The temple screen is where the player reads what a rebirth would keep and carries it out. It is entered from the town's guild square and shows the priestess 瑟蕾娜 and the rebirth oath.

## Requirements

### Requirement: Enter and leave the temple from the guild square

The guild square segment of the town SHALL show a sign reading "神殿" with the small label "轉職・轉生". Pressing it SHALL open the temple on its entry menu (see "Temple entry menu"). The entry menu's back button SHALL read "公會前"; pressing it SHALL return to the town with the guild square shown. The sign SHALL be visible and clickable only while the guild square is shown, like the other signs of that segment.

#### Scenario: Open the temple

- **WHEN** the guild square is shown and the player presses the "神殿" sign
- **THEN** the temple opens on its entry menu

#### Scenario: Back returns to the guild square

- **WHEN** the player presses "公會前" on the entry menu
- **THEN** the town is shown at the guild square segment

#### Scenario: Sign is inactive on other segments

- **WHEN** the market segment is shown
- **THEN** the "神殿" sign is hidden and does not respond to clicks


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
### Requirement: Retain percent scale

The rebirth panel SHALL show the retain percent as a large figure with the label "保留", and beside it a scale from level 100 at the left end to level 500 at the right end with three threshold labels "Lv100 5%", "Lv300 10%" and "Lv500 20%". For an eligible character the large figure SHALL be the retain percent followed by "%", the scale SHALL be filled from the left end to the character's level, a marker SHALL sit at that level, and every threshold the character has reached SHALL be emphasised. The marker position SHALL be (level − 100) ÷ 400 of the scale width, limited to the range 0 to 1. For a character below level 100 the large figure SHALL be "—", the scale SHALL be unfilled with no marker, and no threshold SHALL be emphasised. The positions SHALL be computed in `src/game`. There SHALL be no info button beside the label.

#### Scenario: Eligible character

- **WHEN** a level 180 character whose preview reports retain percent 5 opens the rebirth panel
- **THEN** the figure reads `5%`, the marker sits at 20% of the scale, and only "Lv100 5%" is emphasised

#### Scenario: Below level 100

- **WHEN** a level 62 character opens the rebirth panel
- **THEN** the figure reads `—`, the scale is unfilled without a marker, and no threshold is emphasised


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
### Requirement: Ability rows show now and after rebirth

For an eligible character the rebirth panel SHALL show a table with the column headings 現在, 本輪, 保留 and 轉生後 and six rows in the order 力量, 智力, 敏捷, 精神, HP, SP. Each row SHALL show the name, the current value, `+<growth>`, `+<retained>` and the value after rebirth. All numbers SHALL come from the rebirth preview and SHALL use thousands separators.

#### Scenario: A row of the table

- **GIVEN** a preview reporting 力量 now 1240, growth 1000, retained 100, after 340
- **WHEN** the rebirth panel is shown
- **THEN** the 力量 row reads `1,240`, `+1,000`, `+100` and `340` under 現在, 本輪, 保留 and 轉生後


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
### Requirement: Rebirth is confirmed before it is sent

Pressing the "轉生" button SHALL every time first load `GET /api/inventory` behind the shared wait and SHALL then show a confirmation spoken by the priestess in the talk layer, without sending the rebirth. The confirmation SHALL show a card with `Lv <level> → Lv 1` and `保留 <percent>%`; when equipment would become newly inactive the card SHALL list each item below with its name (` +N` when refined) and its slot name in the error colour, in the order 武器, 頭部, 身體, 手部, 腳部, 飾品, and otherwise SHALL have no list. The list SHALL be computed in `src/game` with the rules of the `job-bonuses` capability, using the preview's values after rebirth as the character's own stats. The priestess's lines SHALL be `要把這段旅程交給星光嗎？` and `交出去，就不能復原了喔。`. The options SHALL be "轉生" in red and "取消". Choosing "取消" SHALL return to the panel and do nothing else; pressing the background SHALL do nothing. Choosing "轉生" SHALL send the rebirth request once. When the inventory cannot be loaded the failure of "Temple load and send failures" SHALL be shown with the first line `連線失敗` and nothing SHALL be sent.

#### Scenario: Confirmation without inactive equipment

- **WHEN** a level 180 character whose preview reports retain percent 5 and whose equipment all stays active presses "轉生"
- **THEN** no rebirth is sent, the card reads `Lv 180 → Lv 1` and `保留 5%` without a list, and the options are "轉生" and "取消"

#### Scenario: Confirmation lists equipment that turns inactive

- **WHEN** a ring would become newly inactive with the stats after rebirth
- **THEN** the card lists the ring with `飾品` in the error colour

#### Scenario: Already inactive equipment is not listed

- **WHEN** the only equipment that is inactive after rebirth is already inactive now
- **THEN** the card has no list

#### Scenario: Cancel sends nothing

- **WHEN** the player chooses "取消"
- **THEN** the rebirth panel is shown as before and no rebirth request was sent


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
### Requirement: The offline report of a rebirth is kept for the adventure screen

The offline report carried by the rebirth response SHALL be kept and shown on next entering the adventure screen under the same rules as a report from using an item (see "An offline report from using an item is shown on entering the adventure" in the `adventure-screen` capability), except that it SHALL be kept without its `levelUp`, so that no level-up popup follows it. The temple screen itself SHALL NOT show the offline summary or a level-up popup.

#### Scenario: Two hours settled by a rebirth

- **WHEN** the rebirth response carries an offline report of 2 hours with 300 battles and the player then enters the adventure screen
- **THEN** the offline summary popup shows that report once, and closing it opens no level-up popup

#### Scenario: A short settlement is not kept

- **WHEN** the rebirth response carries an offline report of 40 seconds
- **THEN** nothing is kept


<!-- @trace
source: rebirth
updated: 2026-12-10
code:
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthTests.cs
  - backend/EndlessBattle.Infrastructure/Persistence/CharacterRepository.cs
  - backend/EndlessBattle.Tests/Domain/Progression/LevelUpTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - frontend/src/ui/inn/InnScreen.tsx
  - frontend/src/ui/shop/shopLayout.ts
  - frontend/src/api/client.ts
  - frontend/src/assets/shop/keeper-5.webp
  - backend/EndlessBattle.Domain/Progression/RebirthRules.cs
  - backend/EndlessBattle.Api/Endpoints/RebirthEndpoints.cs
  - backend/EndlessBattle.Tests/Api/RebirthEndpointsTests.cs
  - frontend/src/assets/temple/stamp.webp
  - frontend/src/game/town.ts
  - backend/EndlessBattle.Tests/Domain/Progression/RebirthRulesTests.cs
  - frontend/src/ui/honour/HonourScreen.css
  - frontend/src/ui/temple/RebirthConfirmPopup.tsx
  - frontend/src/ui/town/TownScreen.css
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/game/shop.ts
  - backend/EndlessBattle.Domain/Adventure/SavedWait.cs
  - frontend/src/assets/temple/interior.webp
  - backend/EndlessBattle.Api/Program.cs
  - frontend/src/assets/town/panorama-dusk.webp
  - frontend/src/ui/theme.css
  - frontend/src/assets/shop/keeper-6.webp
  - frontend/src/assets/town/panorama-day.webp
  - frontend/src/assets/companions/mira.webp
  - frontend/src/game/missions.ts
  - frontend/src/assets/shop/keeper-1.webp
  - frontend/src/assets/forge/smith.webp
  - backend/db/dml/V000000034__fill_character_rebirth_growth.sql
  - backend/EndlessBattle.Api/Endpoints/Contracts.cs
  - frontend/src/assets/temple/quill.webp
  - frontend/src/assets/town/panorama-night.webp
  - frontend/src/game/forgeScreen.ts
  - frontend/src/api/rebirthData.ts
  - backend/EndlessBattle.Tests/Infrastructure/MigrationTests.cs
  - docs/art/README.md
  - backend/EndlessBattle.Tests/Domain/Items/ConsumableUseTests.cs
  - docs/art/prompts/demo/AssetsJArt.md
  - frontend/src/assets/shop/keeper-2.webp
  - frontend/src/game/companions.ts
  - frontend/src/assets/inn/innkeeper.webp
  - backend/EndlessBattle.Domain/Progression/Rebirth.cs
  - frontend/src/ui/inn/InnScreen.css
  - backend/db/ddl/V000000033__add_character_rebirth_growth.sql
  - backend/EndlessBattle.Domain/Characters/RoundGrowth.cs
  - docs/art/prompts/demo/AssetsJ.md
  - docs/art/prompts/demo/AssetsJBg.md
  - frontend/src/ui/forge/ForgeScreen.css
  - frontend/src/game/equipmentActivity.ts
  - backend/EndlessBattle.Domain/Characters/Character.cs
  - frontend/src/game/rebirth.ts
  - frontend/src/assets/shop/keeper-7.webp
  - backend/EndlessBattle.Application/Rebirth/RebirthService.cs
  - backend/EndlessBattle.Domain/Progression/LevelUp.cs
  - frontend/src/ui/temple/RebirthDonePopup.tsx
  - frontend/src/game/inn.ts
  - backend/EndlessBattle.Infrastructure/Persistence/EndlessBattleDbContext.cs
  - frontend/src/assets/temple/priest.webp
  - frontend/src/assets/town/panorama-dawn.webp
  - frontend/src/ui/town/TownScreen.tsx
  - frontend/src/ui/temple/TempleScreen.tsx
  - backend/openapi/EndlessBattle.Api.json
  - frontend/src/ui/forge/ForgeScreen.tsx
  - frontend/src/ui/create/CreateScreen.css
  - frontend/src/assets/title/clerk.webp
  - frontend/src/ui/GameScreen.tsx
  - backend/EndlessBattle.Tests/Infrastructure/CharacterRepositoryTests.cs
  - frontend/src/ui/companions/CompanionsScreen.css
  - frontend/src/assets/shop/keeper-3.webp
  - frontend/src/assets/temple/oath-paper.webp
  - frontend/src/assets/companions/barton.webp
  - frontend/src/api/schema.ts
  - frontend/src/assets/shop/keeper-4.webp
  - frontend/src/game/stageLayout.ts
  - docs/art/prompts/demo/AssetsJSpare.md
  - frontend/src/ui/temple/TempleScreen.css
  - docs/art/prompts/demo/generations.jsonl
  - backend/EndlessBattle.Infrastructure/Persistence/Models/Character.cs
  - frontend/src/game/honour.ts
tests:
  - frontend/src/ui/forge/ForgeScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
  - frontend/src/ui/temple/TempleScreen.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/game/rebirth.test.ts
  - frontend/src/ui/App.test.tsx
  - frontend/src/game/honour.test.ts
  - frontend/src/game/shop.test.ts
  - frontend/src/ui/useAdventureLoop.test.tsx
  - frontend/src/ui/town/TownScreen.test.tsx
  - frontend/src/test/fixtures.ts
  - frontend/src/api/client.test.ts
  - frontend/src/api/rebirthData.test.ts
  - frontend/src/game/forgeScreen.test.ts
  - frontend/src/game/missions.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/inn.test.ts
-->

---
### Requirement: Temple load and send failures

While the rebirth preview has not answered, the rebirth panel SHALL show its title and bottom bar with an empty middle and a disabled button. When the preview fails to load, the priestess SHALL speak in the talk layer with the first line `讀取失敗` in the error colour, `星光有些模糊……` and `請再等我一下。`, and the options "再試一次", which requests the preview again, and "回公會前", which leaves the temple; the shared in-page load failure popup SHALL NOT be used. While the rebirth request is being sent the shared wait SHALL be shown (dots only after 450 milliseconds) and further presses SHALL be ignored. When the rebirth request fails for any reason, the priestess SHALL speak in the talk layer with the first line `沒有轉生` in the error colour, `祈禱被打斷了……` and `稍後再來一次吧。`; a press SHALL return to the rebirth panel, whose numbers SHALL be as they were and whose button SHALL be usable again.

#### Scenario: Preview fails to load

- **WHEN** the rebirth preview fails after "轉生" is chosen in the entry menu
- **THEN** the options are "再試一次" and "回公會前", and "再試一次" requests the preview again

#### Scenario: Rebirth request fails

- **WHEN** the rebirth request fails
- **THEN** 瑟蕾娜's first line is `沒有轉生`, and after a press the panel shows the same numbers with "轉生" enabled

#### Scenario: Second press while sending is ignored

- **WHEN** "轉生" is chosen in the confirmation and the screen is pressed again before the answer
- **THEN** one rebirth request is sent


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
### Requirement: Temple entry menu

Opening the temple from the guild square SHALL show the temple background, the back button "公會前", the priestess 瑟蕾娜 in the talk layer with the lines `歡迎回來，旅人。` and `今天要向星光祈求什麼呢？`, and the two options "轉職" and "轉生". The options are a menu: pressing the background SHALL do nothing. The lines SHALL be the same whatever the character's level. The temple SHALL request `GET /api/jobs` and the rebirth preview when it opens. Choosing "轉職" SHALL show the job list (see the `temple-jobs` capability); choosing "轉生" SHALL show the rebirth panel. Both SHALL have the back button "神殿", which returns to this menu.

#### Scenario: Menu options

- **WHEN** the temple opens from the guild square
- **THEN** 瑟蕾娜 says `歡迎回來，旅人。今天要向星光祈求什麼呢？` and the options are "轉職" and "轉生"

#### Scenario: Back from the rebirth panel

- **WHEN** the player chooses "轉生" and then presses "神殿"
- **THEN** the entry menu is shown again and the temple is still open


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
### Requirement: Rebirth panel

The rebirth panel SHALL be a tall panel over the temple background titled `轉生`, with the character's job name and `Lv <level>` at the right of the title. From top to bottom it SHALL show the retain percent block (see "Retain percent scale"), the ability table (see "Ability rows show now and after rebirth") or the progress to level 100 (see "Below level 100 the panel shows progress"), and the heading `全部保留` with nine tags, always visible: 職業, 熟練度, 奧義, 技能等級, 裝備, 道具, 金錢, 同伴, 密藥能力. A bar fixed at the bottom SHALL show `Lv <level> → Lv 1` at the left in the plain colour and the "轉生" button (blue) at the right. The panel SHALL NOT show an oath sheet, a signature, a quill, a seal or the character's name, and SHALL NOT show any other text explaining what a rebirth resets. The middle part SHALL scroll inside the panel when it does not fit.

#### Scenario: Panel of an eligible character

- **WHEN** a level 180 戰士 opens the rebirth panel
- **THEN** the title row reads `轉生` and `戰士 Lv 180`, the nine `全部保留` tags are shown without pressing anything, and the bar reads `Lv 180 → Lv 1` with an enabled "轉生"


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
### Requirement: Below level 100 the panel shows progress

For a character below level 100 the rebirth panel SHALL show `Lv <level> / 100` with a progress bar filled to level ÷ 100 in place of the ability table, the bar at the bottom SHALL show `Lv 100 開放` in the error colour in place of `Lv <level> → Lv 1`, and the "轉生" button SHALL be disabled with the shared disabled look and no press feedback.

#### Scenario: Level 62

- **WHEN** a level 62 character opens the rebirth panel
- **THEN** it shows `Lv 62 / 100` with the bar filled to 62%, the bottom bar reads `Lv 100 開放`, and "轉生" is disabled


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
### Requirement: Rebirth ceremony

After a successful rebirth the screen SHALL play a ceremony of 3.4 seconds in place of a popup: the temple turns to a night-blue scene, the character's whole portrait stands with the centre of its feet on the centre of a magic circle, a beam of light falls and withdraws, the level counts down from the level before the rebirth to 1, and the result appears. There SHALL be no priestess and no back button, and the scene SHALL NOT be blurred. At its end the screen SHALL show `Lv 1`, `保留 <percent>%`, six cells with the retained amounts as `+<amount>` in the order 力量, 智力, 敏捷, 精神, HP, SP, and a dialogue box whose first line is `轉生完成` in the positive colour followed by `星光記住你的努力了。` and `從這裡，重新出發吧。`. The amounts and the percent SHALL come from the rebirth response, not from the preview shown before, because the settlement that precedes the rebirth can change them.

A press during the ceremony SHALL jump to its end; a press at the end SHALL return to the rebirth panel, which then shows the character as level 1 from a freshly requested preview. The character held in `src/game` SHALL be the one returned by the rebirth response and SHALL be reported to the screen that opened the temple. When the system asks for reduced motion the end SHALL be shown directly.

#### Scenario: Result of the ceremony

- **GIVEN** a rebirth response with retain percent 10 and retained 力量 100, 智力 20, 敏捷 60, 精神 20, HP 800, SP 150
- **WHEN** the ceremony reaches its end
- **THEN** it shows `Lv 1`, `保留 10%`, the cells `+100`, `+20`, `+60`, `+20`, `+800`, `+150` in that order, and `轉生完成`

#### Scenario: Pressing twice

- **WHEN** the player presses once 1 second into the ceremony and once more
- **THEN** the first press shows the end and the second returns to the rebirth panel, which reads `Lv 1 / 100`

#### Scenario: Reduced motion

- **WHEN** the rebirth succeeds while the system asks for reduced motion
- **THEN** the end of the ceremony is shown at once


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
### Requirement: Device back key in the temple

The temple SHALL register its layers with the `device-back-key` capability so that the device's back key does what the visible way back does:

| Shown | Back key |
| --- | --- |
| entry menu | leaves to the guild square |
| job list or rebirth panel | returns to the entry menu (to the character screen when the temple was opened from it) |
| job detail | returns to the job list |
| a confirmation | the same as choosing "取消" |
| a failure line, a completed job change, the end of the rebirth ceremony | the same as pressing the screen |
| the rebirth ceremony while it plays | jumps to its end |
| a request being sent | nothing |
| the load failure options | the same as the second option (leaving) |

#### Scenario: Back key on the job detail

- **WHEN** a job detail is shown and the player presses the device's back key
- **THEN** the job list is shown and the temple is still open

#### Scenario: Back key while sending

- **WHEN** "轉生" was chosen in the confirmation, the answer has not arrived and the player presses the back key
- **THEN** nothing changes and one request was sent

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