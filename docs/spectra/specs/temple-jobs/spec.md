# temple-jobs Specification

## Purpose

The job list, the job detail and changing job, all of which happen in the temple: what each shows, how a change is confirmed and how its result is presented.

## Requirements

### Requirement: Job list in the temple

Choosing "轉職" in the temple's entry menu (see the `rebirth-screen` capability, "Temple entry menu") SHALL show the job list in a tall panel over the temple background, with the back button "神殿" that returns to the entry menu. The list SHALL be built from `GET /api/jobs`.

The current job SHALL be one job row (see the `ui-kit` capability, "Job row") fixed above the tabs, outside the scrolling part, with the status tag `目前`; it SHALL NOT be repeated in the list below. Under it the tabs SHALL read 一階, 二階, 三階, 四階 and 五階; a tier with no job in the content SHALL be disabled and SHALL NOT respond to presses. The list SHALL open on the current job's tier each time it is opened from the entry menu or from the character screen, and changing tab SHALL return the list to its top.

Each other job of the chosen tier SHALL be one job row in the content's order, with the bust of the portrait for the character's sex, the job's scene image, the job name, `熟練度 Lv N` with the progress inside that level, and one requirement tag per condition — every proficiency requirement as `<job name> Lv <required level>` and then every stat requirement as the stat name with the required value — met conditions in the plain look and unmet ones in the error look. A job the character can change to SHALL carry the success status tag `可轉職`. A job that is not eligible SHALL be drawn dimmed and SHALL still open its detail. Rows SHALL NOT show an English name, a Class numeral, a rank name or stat chips. Pressing any row, the current job's included, SHALL open that job's detail.

#### Scenario: Opens on the current tier

- **WHEN** a 戰士 (tier I) opens the job list
- **THEN** the 戰士 row is fixed at the top with `目前`, the tab 一階 is selected, and the list below does not contain 戰士

#### Scenario: Eligible and locked rows

##### Example: a character with 戰士 proficiency level 4 and 樂手 proficiency level 0 looking at 二階

| Job | Requirement tags | Status tag | Dimmed |
| --- | --- | --- | --- |
| 劍士 (requires 戰士 Lv 3) | `戰士 Lv 3` met | `可轉職` | no |
| 騎士 (requires 戰士 Lv 3 and 樂手 Lv 3) | `戰士 Lv 3` met, `樂手 Lv 3` unmet | none | yes |

- **WHEN** the tier is shown
- **THEN** the rows are as in the table, and pressing 騎士 opens its detail

#### Scenario: Tiers without jobs

- **WHEN** the content has jobs of tiers I and II only
- **THEN** the tabs 三階, 四階 and 五階 are disabled and pressing them changes nothing

#### Scenario: A stat requirement

- **WHEN** a job requires 戰士 Lv 3 and 力量 120 and the character has 戰士 level 4 and 力量 90
- **THEN** its row shows `戰士 Lv 3` met and `力量 120` unmet, and the row is dimmed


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
### Requirement: Job detail in the temple

The job detail SHALL replace the list in the same panel with the back button "職業列表", which returns to the list on that job's tier. From top to bottom it SHALL show:

1. A banner with the job's background image, the portrait for the character's sex (dimmed when the job is not eligible and is not the current job; `立繪待補` alone when there is none), the job name, `<tier>階職業` (一 to 五), `熟練度 Lv N` with `inLevel / forNextLevel` and a bar (`Lv Max`, no numbers and a full bar at level 5), and the job's description.
2. `轉職條件`: one line per condition in the content's order — each proficiency requirement as `<job name>熟練度 Lv <required level>` with `目前 Lv <current level>` (`目前 Lv Max` at level 5) at the right, then each stat requirement with the character's current value at the right — the right part in the positive colour when met and the error colour when not. The section SHALL be absent for the current job and for a job without conditions.
3. `每升一級`: six growth ranges in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal), the job's main stat in gold.
4. `職業補正`: the job's `bonuses` as stat tags in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each `+N%` or `−N%` for a percent and `+N` or `−N` for a flat value (minus sign U+2212), negative ones in the error colour; `無` when the job has none.
5. `熟練度獎勵`: five cells for levels 1 to 5, each with `Lv N` and its `proficiencyLevelBonuses` written like job bonuses (持續傷害 for `DamageOverTime`; a percent with a decimal keeps it; critical damage values are followed by `%`); reached cells carry a gold frame.
6. `奧義`, when the job has a `masterySkill`: always expanded, with the skill's icon, name, slot type, description and the skill information block of its single level; when not `mastered` the icon is grey, the status reads `未習得` and an error-framed tag reads `熟練度 Lv Max`. It SHALL NOT offer learning.
7. `職業技能`: one row per skill with its icon, name, type label, `Lv N / M` (`未習得` when not learned) and description; pressing a row SHALL expand it and collapse any other. An expanded skill SHALL show `前置技能：<name> Lv N` when it has one, then a level slider (see the `ui-kit` capability, "Level slider") when the skill has more than one level, then the stat tags and the skill information block of the level the slider is on, marking only what that level adds over the level before it (see the `character-screen` capability, "Skill information block"). The slider SHALL start on the character's level in that skill (level 1 when not learned) each time the row is expanded, and its marked levels SHALL be every level divisible by 5.
8. For a tier I job, `進階路線`: one job row for each job whose parent it is and for each job that names it in a proficiency requirement, each job once and in the order of the job list, each drawn as in the job list (status tag, requirement tags, dimmed when not eligible). For a higher tier job, `前一階職業`: one job row of height 64 without requirement tags for the parent job first and then for every other job named in the job's proficiency requirements, in the content's order, each job once, with the tag `目前` on the current job and `可轉職` on a job the character can change to. Pressing a row in either section SHALL show that job's detail in place of this one, scrolled to its top with no skill expanded; the back button SHALL still read "職業列表" and SHALL return to the list on the tier of the job being shown, not to the detail shown before.

Skill icons SHALL be drawn in the rounded square frames of the `character-screen` capability's "Skill icons sit in rounded square frames", the mastery skill's with its glow. The detail SHALL NOT offer learning a skill.

A bar fixed at the bottom of the panel SHALL hold the "轉職" button at the right and a reason at the left: `目前的職業` in the plain colour for the current job and `條件未達` in the error colour for a job that is not eligible, the button being disabled in both cases with the shared disabled look; an eligible job SHALL have no reason and an enabled button.

#### Scenario: Current job

- **WHEN** a 戰士 opens 戰士's detail
- **THEN** there is no `轉職條件` section, the bar reads `目前的職業` in the plain colour and "轉職" is disabled

#### Scenario: Locked job

- **WHEN** a character with 戰士 level 4 and 樂手 level 0 opens 騎士 (requires 戰士 Lv 3 and 樂手 Lv 3)
- **THEN** `轉職條件` lists `戰士熟練度 Lv 3` with `目前 Lv 4` in the positive colour and `樂手熟練度 Lv 3` with `目前 Lv 0` in the error colour, the portrait is dimmed, the bar reads `條件未達` in the error colour and "轉職" is disabled

#### Scenario: Slider marks every fifth level

##### Example: marked levels by a skill's highest level

| Highest level | Marked levels |
| --- | --- |
| 1 | no slider |
| 5 | 5 |
| 10 | 5, 10 |

- **WHEN** a skill with that highest level is expanded
- **THEN** the slider's larger dots are at those levels, whatever the levels add

#### Scenario: One skill open at a time

- **WHEN** 鐵壁 is expanded and the player presses 連擊
- **THEN** 連擊 is expanded on the character's level in it and 鐵壁 is collapsed

#### Scenario: Routes of a tier I job

- **GIVEN** 騎士 and 祈禱師 name 樂手 in a proficiency requirement, and 吟遊詩人 and 馴獸師 have 樂手 as parent
- **WHEN** 樂手's detail is shown
- **THEN** `進階路線` lists 騎士, 祈禱師, 吟遊詩人 and 馴獸師 in the order of the job list, each with its requirement tags, and there is no `前一階職業`

#### Scenario: Previous tier jobs

- **GIVEN** 騎士 has 戰士 as parent and also requires 樂手 Lv 3
- **WHEN** 騎士's detail is shown
- **THEN** `前一階職業` lists 戰士 and then 樂手, without requirement tags, and there is no `進階路線`

#### Scenario: Following a route and going back

- **WHEN** the player opens 騎士 from 二階, presses 樂手 under `前一階職業`, then presses "職業列表"
- **THEN** 樂手's detail was shown from its top, and the job list is shown on 一階

#### Scenario: Mastery skill not mastered

- **WHEN** the detail of a job whose proficiency is below level 5 is shown and the job has a mastery skill
- **THEN** the `奧義` section shows the skill with a grey icon, `未習得` and the tag `熟練度 Lv Max`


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
### Requirement: Job change is confirmed every time

Pressing an enabled "轉職" SHALL first load `GET /api/inventory` behind the shared wait (dots only after 450 milliseconds) and SHALL then show a confirmation spoken by the priestess in the talk layer, without sending the change, whether or not any equipment would become inactive. The confirmation SHALL show a card reading `<current job> → <target job>`; when equipment would become newly inactive (see the `action-feedback` capability, "Confirmation before equipment becomes inactive") the card SHALL list each item below with its name (` +N` when refined) and its slot name in the error colour. The priestess's line SHALL be `要走上<target job>的道路嗎？` and `至今的努力都會留著喔。`, the second being `有些裝備會暫時用不了喔。` when the list is not empty. The options SHALL be "轉職" (blue) and "取消". Choosing "取消" SHALL return to the detail as it was and send nothing; pressing the background SHALL do nothing.

When the inventory cannot be loaded the screen SHALL show the failure of "Job change result" with the first line `連線失敗` and SHALL send nothing.

#### Scenario: Confirmation without inactive equipment

- **WHEN** a 戰士 whose equipment all stays active presses "轉職" on 劍士
- **THEN** no change is sent, the card reads `戰士 → 劍士` with no item list, the line ends with `至今的努力都會留著喔。`, and the options are "轉職" and "取消"

#### Scenario: Confirmation with inactive equipment

- **WHEN** the change would make a ring newly inactive
- **THEN** the card lists the ring with `飾品` in the error colour and the line ends with `有些裝備會暫時用不了喔。`

#### Scenario: Cancel

- **WHEN** the player chooses "取消"
- **THEN** the detail is shown as before and no request was sent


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
### Requirement: Job change result

Choosing "轉職" in the confirmation SHALL send `POST /api/jobs/change` with the job id once, behind the shared wait; further presses while it is being sent SHALL be ignored.

On success the screen SHALL use the returned character, report it to the screen that opened the temple, reload `GET /api/jobs` (keeping the previous data when that fails), and show the completion: the new job's background image filling the stage and fading in over 0.4 seconds, the new job's whole portrait for the character's sex centred, rising and settling from bright to normal over 0.55 seconds after a 0.1 second delay, no priestess, no back button, and a dialogue box whose first line is `成為<job name>` in the positive colour followed by `新的道路已經為你敞開。` and `去吧，<job name>。`. Neither the background nor the portrait SHALL be blurred. Pressing anywhere SHALL return to the job list on the new job's tier, where the new job is the fixed current row.

On failure the priestess SHALL speak in the talk layer with a first line in the error colour — `已是目前職業` for `SAME_JOB`, `<job name>熟練度未達 Lv <level>` for `PROFICIENCY_LEVEL_TOO_LOW:<jobId>` (name and level from the target job's requirement for that job id), `<stat name>不足` for `STAT_TOO_LOW:<stat>`, and `沒有轉職` when there is no response or no known reason — followed by `祈禱被打斷了……` and `稍後再來一次吧。`. Pressing anywhere SHALL return to the detail; after a rejection with a known reason the screen SHALL reload `GET /api/jobs` so that the detail shows the server's state.

#### Scenario: Successful change

- **WHEN** a 戰士 confirms the change to 劍士 and the request succeeds
- **THEN** one request was sent, the completion shows 劍士's background and whole portrait with `成為劍士`, and after a press the job list shows 二階 with 劍士 as the fixed current row

#### Scenario: Failure lines

##### Example: first line by the response

| Response | First line |
| --- | --- |
| `SAME_JOB` | 已是目前職業 |
| `PROFICIENCY_LEVEL_TOO_LOW:job-6`, the target requiring 戰士 Lv 3 | 戰士熟練度未達 Lv 3 |
| `STAT_TOO_LOW:strength` | 力量不足 |
| no response | 沒有轉職 |

- **WHEN** the change fails with that response
- **THEN** the priestess's first line is the one in the table, in the error colour, and a press returns to the detail with the character's job unchanged

#### Scenario: A second press while sending

- **WHEN** "轉職" is chosen and chosen again before the response arrives
- **THEN** one request is sent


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
### Requirement: Arriving from the character screen

The character screen's "轉職" button SHALL open the temple directly on the job list, without the entry menu and without a greeting. That job list's back button SHALL read "角色" and SHALL return to the character screen, which then shows the latest character; the detail's back button SHALL read "職業列表" as usual, and after a completed change the list is shown again with "角色". The temple opened this way SHALL NOT offer rebirth.

#### Scenario: Round trip

- **WHEN** the player presses "轉職" on the character screen, changes to 劍士 and presses "角色" on the job list
- **THEN** the character screen is shown with 劍士 as the job, and the entry menu was never shown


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
### Requirement: Loading the job list

While `GET /api/jobs` has not answered, the job list SHALL show the panel with its tabs and no rows. When it fails, the priestess SHALL speak in the talk layer with the first line `讀取失敗` in the error colour, `星光有些模糊……` and `請再等我一下。`, and the options "再試一次", which requests it again, and "回公會前" (or "回角色" when the temple was opened from the character screen), which leaves the temple.

#### Scenario: The list cannot be loaded

- **WHEN** `GET /api/jobs` fails after "轉職" is chosen in the entry menu
- **THEN** the options are "再試一次" and "回公會前", and "再試一次" requests the jobs again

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