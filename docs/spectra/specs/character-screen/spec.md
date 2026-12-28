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

Each time the character screen opens, it SHALL request `GET /api/characters/me`, `GET /api/accounts/me`, `GET /api/characters/me/buffs`, `GET /api/inn`, `GET /api/skills`, `GET /api/public/settings` and `GET /api/jobs`. While any of them is loading, the summary SHALL show `—` in place of every name and number with empty bars, the portrait SHALL not be shown, "轉職" SHALL NOT be pressable, the abilities page SHALL show `—` for every value with no bonus rows and no account name, the skills page SHALL show no job row and no skill rows, and the wallet SHALL show `—`. The two tabs SHALL stay usable while loading.

When any of them fails, the character screen SHALL NOT show the shared load failure popup: the player's character SHALL say it in a talk step with the failure result `讀取失敗`, the line `奇怪，我一時想不起來……` and the options `再試一次` (primary) and `回城鎮`, while what lies behind keeps its loading look. The speaker SHALL be drawn from the character the game already holds. `再試一次` SHALL close the talk step and request all seven again; when that load fails the talk step SHALL be shown again. `回城鎮` SHALL leave for the town the same way the back button does. The stat detail page is not part of this: when its breakdown fails to load it SHALL keep showing the shared load failure popup with `再試一次` and `關閉` (see the `action-feedback` capability, "Shared load failure popup").

#### Scenario: Loading

- **WHEN** the character screen opens and the requests have not answered
- **THEN** the summary shows `—` for the name, the abilities page shows `—` for 力量, and no portrait is shown

#### Scenario: Retry after a failure

- **WHEN** `GET /api/jobs` fails and the player presses `再試一次`
- **THEN** the failure `讀取失敗` was spoken with `奇怪，我一時想不起來……` and no popup, the seven requests are sent again, and the screen shows the loaded character when they succeed

#### Scenario: Retry fails again

- **WHEN** the player presses `再試一次` and the load fails again
- **THEN** the same talk step is shown again

#### Scenario: Leaving after a failed load

- **WHEN** the load fails and the player chooses `回城鎮`
- **THEN** the town is shown at the gate


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Wallet

The wallet SHALL show the character's money with thousands separators on the skills page only — its job list included — at the top right of the stage, in the row of the back button; it SHALL stay there whatever the panel's offset and SHALL show the new amount as soon as a learning response arrives. The abilities page SHALL NOT show the wallet.

#### Scenario: Money after learning

- **WHEN** learning a skill that costs 2,000 money succeeds with 5,000 money
- **THEN** the wallet shows `3,000`

#### Scenario: The abilities page has no wallet

- **WHEN** the player is on the abilities page
- **THEN** no wallet is shown


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Abilities page

The abilities page SHALL show, in order, without the headings 能力 and 戰鬥數值:

- The four base stats 力量, 智力, 敏捷 and 精神 in one row of four, each as the adjusted value the character response reports (own value, equipment, job bonuses and proficiency rewards together). The parts SHALL NOT be shown separately on this page.
- Twelve battle values from the character response — for 物理 and for 魔法 each 傷害, 護甲, 暴擊 and 暴擊抵抗, and the single values 命中, 迴避, 魔法抵抗 and 異常狀態抵抗 — as a table headed 物理 and 魔法 with the rows 傷害, 護甲, 暴擊 and 暴擊抵抗, followed by a two-column grid with 命中 and 迴避 on the left and 魔法抵抗 and 異常狀態抵抗 on the right. 傷害 SHALL show the maximums; every number SHALL have thousands separators and SHALL be shown as a value, never as a percentage. HP 上限 and SP 上限 SHALL NOT be listed here. The page SHALL NOT have a separate section for proficiency rewards.
- **密藥與住宿**: the active lodging and elixirs, in the same order, names, effect texts and remaining-time format as the town's bonus list, each row with its picture (the lodging's room badge, the elixir's item picture, the placeholder when it is missing). Each remaining time counts down every second and is in the error colour when less than 10 minutes remain. When nothing is active, the section shows `目前沒有`. When a bonus's end time passes, it disappears without a new request.
- **Sign-out row**: `帳號`, the account's username and a "登出" button.

Only when the page URL's query string has a `debug` parameter, the right end of the tab row SHALL hold a "明細" button while the abilities page is shown; pressing it SHALL open the stat detail page at its top. Otherwise the screen SHALL have no way to open the stat detail page.

#### Scenario: Stat with an equipment bonus

- **WHEN** the base strength is 412 and the effective strength is 430
- **THEN** 力量 shows `430` and no `+18`

#### Scenario: Battle values of a physical job

- **WHEN** the character response's stats have physical damage 1128, magic damage 0, physical armor 864, magic armor 302, hit 3420, evasion 3420, physical critical 3460, magic critical 2560, physical critical resistance 3420, magic critical resistance 2560, magic resistance 2560 and status resistance 2585
- **THEN** the page shows 物理 傷害 `1,128` and 魔法 傷害 `0`, 護甲 `864` and `302`, 暴擊 `3,460` and `2,560`, 暴擊抵抗 `3,420` and `2,560`, 命中 `3,420`, 迴避 `3,420`, 魔法抵抗 `2,560` and 異常狀態抵抗 `2,585`, no percent sign, and no HP 上限 or SP 上限

#### Scenario: Bonus list

- **WHEN** the character has an active lodging and an Attack elixir
- **THEN** the lodging row is first, then the elixir row, each with the town's remaining-time text

#### Scenario: Nothing active

- **WHEN** no lodging and no elixir is active
- **THEN** the section shows `目前沒有`

#### Scenario: No section headings

- **WHEN** the abilities page has loaded
- **THEN** it shows no heading reading 能力 or 戰鬥數值

#### Scenario: Opening the detail with the debug parameter

- **GIVEN** the page was opened with `?debug` in the URL
- **WHEN** the player presses "明細" on the abilities page
- **THEN** the stat detail page opens at its top with every row collapsed

#### Scenario: No detail button in normal play

- **WHEN** the abilities page is shown and the URL has no `debug` parameter
- **THEN** no "明細" button is shown


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Sign out from the abilities page

Pressing "登出" SHALL NOT open a popup: the player's character SHALL ask in a talk step with the line `今天就到這裡，／先去休息吧？` and the options `登出` (primary) and `取消`. The question SHALL NOT name the account. `取消` SHALL close the talk step and show the abilities page as it was. `登出` SHALL clear the stored access token without a server request and show the title screen.

#### Scenario: Confirm sign out

- **WHEN** the player presses "登出" and then chooses `登出`
- **THEN** the stored access token is removed, no request was sent, and the title screen is shown

#### Scenario: Cancel sign out

- **WHEN** the player presses "登出" and then `取消`
- **THEN** the talk step closes and the abilities page stays


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Skills page job switcher

The skills page SHALL show one job at a time from the skill overview's `jobs`, starting with the current job each time the character screen opens. Below the tabs, fixed above the skill rows, a job row (see the `ui-kit` capability, "Job row") 64 high SHALL show the shown job: its scene, the bust of its portrait for the character's sex, its name, the tag `現職` when it is the current job, and `N階・已學 L / T 招` for the current job or `N階・已學 L 招` for another job (N is 一 to 五 for tiers 1 to 5, L the learned skills and T the job's skills).

When the overview holds a job besides the current one, pressing the job row SHALL open the job list in place of the panel's content, with the panel's top at 56: the current job's row fixed at the top, below it five tabs 一階 to 五階, and below them the rows of the chosen tier's jobs in the overview's order, the current job left out. A tier without a row SHALL have its tab disabled. The row of the job being shown SHALL be marked as selected. The list SHALL open on the tier of the shown job, or on the lowest tier that has a row when that tier has none. While the job list is open the back button SHALL read `技能`; pressing it SHALL close the list without changing the job. Pressing a row SHALL close the list and show that job's skills from the top. After the list closes, the panel SHALL be at the offset it had before the list opened.

When the overview holds only the current job, the job row SHALL NOT be pressable. The skills page SHALL NOT show the words 熟練度 or 技能點.

#### Scenario: Job row of the current job

- **GIVEN** a 劍士 (tier 2) who has learned 2 of the 劍士's 3 skills
- **WHEN** the skills page opens
- **THEN** the job row shows 劍士, `現職` and `二階・已學 2 / 3 招`, and no 技能點

#### Scenario: Job list entries

- **GIVEN** a 劍士 (tier 2) who learned 2 戰士 skills and 1 術士 skill (both tier 1), with 劍士 shown
- **WHEN** the player presses the job row
- **THEN** the list shows 劍士 fixed at the top with `現職`, is on tab 一階 with 戰士 `一階・已學 2 招` and 術士 `一階・已學 1 招`, and tabs 二階 to 五階 are disabled

#### Scenario: The list opens on the shown job's tier

- **GIVEN** a 戰士 (tier 1) who learned skills as a 術士 (tier 1) and as a 劍士 (tier 2), with 劍士 shown
- **WHEN** the player presses the job row
- **THEN** the list is on tab 二階 and the 劍士 row is marked as selected

#### Scenario: Choosing a previous job

- **WHEN** the player opens the job list and presses 術士
- **THEN** the list closes and the page lists only the 術士 skills the character has learned, with the job row showing 術士

#### Scenario: Back from the job list

- **WHEN** the job list is open and the player presses `技能`
- **THEN** the list closes and the shown job is unchanged

#### Scenario: Only the current job

- **WHEN** the overview holds only the current job
- **THEN** pressing the job row does nothing


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Learning from the skills page

Choosing an enabled `升級` or `學習` on a skill card SHALL send `POST /api/skills/learn` with the skill id and no job id, whichever job is shown, with the shared waiting ink dots (see the `action-feedback` capability); while it is being sent no option and no back control SHALL react. On success the screen SHALL replace the skill overview and the character with the response, report the character to the game screen, update the wallet, stay on the same job, and keep the card open on the same skill in its new state with a success result as the first line — `學會了＜name＞` after learning from level 0 and `升到 Lv N` after an upgrade — and no success popup:

| New state | Level heading and block | Line | Options |
| --- | --- | --- | --- |
| below the maximum, `canLearn` true | `Lv N → Lv N+1`, the next level compared with the new level | 手感更好了，／要繼續練嗎？ | `升級` with the next cost, `好了` |
| below the maximum, prerequisite not met | the same | 我得先把＜name＞／練到 Lv N。 | `升級` disabled, `好了` |
| below the maximum, prerequisite met, money not enough | the same | 錢不夠了，／我得再存一些。 | `升級` disabled, `好了` |
| at the maximum | `Lv M`, the new level alone | 這一招，／我已經練到頂了。 | none |

`好了` SHALL close the card as `取消` does. On failure the card SHALL be replaced by a talk step without a card and without options, marked failed, whose first line is `連線失敗` when the request did not reach the server or carried no reason code the screen knows, or the text of the first known reason — `金錢不足` for `NOT_ENOUGH_MONEY`, `前置技能：＜name＞ Lv N` for `PREREQUISITE`, `已達最高等級` for `MAX_LEVEL` and `不是這個職業的技能` for `WRONG_JOB` — with the line `剛才沒能集中精神……／我等一下再試試。`; the screen SHALL NOT show the shared failure popup, and pressing the screen SHALL show the same skill's card again.

#### Scenario: Upgrade with the current job

- **WHEN** the player upgrades 十字斬 from Lv 4 with enough money left for another level and the request succeeds
- **THEN** the card stays open with the first line `升到 Lv 5`, the heading `Lv 5 → Lv 6`, the line `手感更好了，／要繼續練嗎？` and the options `升級` and `好了`, the wallet shows the remaining money, and no popup is shown

#### Scenario: Upgrade with a previous job shown

- **WHEN** the shown job is 術士 and the player upgrades 魔力增幅
- **THEN** the request carries only the skill id, and after `好了` the page is still on 術士

#### Scenario: Learning a new skill

- **WHEN** the player learns 斬鐵 from level 0 and the request succeeds
- **THEN** the first line reads `學會了斬鐵` and the card is headed `Lv 1 → Lv 2`

#### Scenario: Not enough money for the next level

- **WHEN** the player upgrades 十字斬 from Lv 4 and the money left is below the cost of level 6
- **THEN** the first line reads `升到 Lv 5`, the character says `錢不夠了，／我得再存一些。`, `升級` is disabled and the other option reads `好了`

#### Scenario: Reaching the maximum level

- **WHEN** the player upgrades a skill from Lv 9 of 10 and the request succeeds
- **THEN** the first line reads `升到 Lv 10`, the character says `這一招，／我已經練到頂了。`, there are no options, and pressing the screen closes the card

#### Scenario: Server rejection

- **WHEN** learning fails with `NOT_ENOUGH_MONEY`
- **THEN** the failure `金錢不足` is spoken with `剛才沒能集中精神……／我等一下再試試。`, no popup is shown, and after pressing the screen the skill's card is shown again

#### Scenario: The request does not reach the server

- **WHEN** the player chooses `升級` and the request fails without reaching the server
- **THEN** the failure `連線失敗` is spoken and announced as an alert

#### Scenario: Second press while sending is ignored

- **WHEN** the player chooses `升級` twice before the answer arrives
- **THEN** one request was sent


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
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

On the skills page a skill of the overview with `mastery` true SHALL be shown as the last row of its job, for the current job and for held jobs alike, in the mastery frame and with `奧義` where other rows show the level, and with no cost. Its card SHALL show the skill information block of its single level without a level heading and without options (see "Skill card"). A job row's learned count (`已學 L / T 招`) SHALL NOT count mastery skills.

#### Scenario: Mastery row

- **GIVEN** an overview whose 戰士 entry lists four skills and then a skill with `mastery` true
- **WHEN** the player opens the 戰士 skills
- **THEN** the mastery skill is the fifth row with `奧義` and no level, pressing it shows its block with the line `這是我練到最後，／才領悟的一招。` and no options, and the job row's count is out of 4


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Skill icons sit in rounded square frames

Every place that shows a skill icon SHALL show it filling a rounded square frame drawn by the page, not a round frame image: the skill rows and the skill card of the character screen, the skill rows and mastery card of the job pages, the skill rail and the skill slot sheet of the adventure screen, and the weapon skill in the bag's item detail. The frame colour SHALL tell the kind: one colour for active skills, one for passive skills and one, with a glow, for mastery skills of either slot type; the weapon skill in the bag SHALL use the active frame. The icon SHALL be the content image of the skill, cropped to cover the inside of the frame, and SHALL fall back to the skill placeholder when the image is missing or fails to load. While the adventure screen's skill overview is loading, a filled seal of the skill rail SHALL show the frame without an icon. A mastery skill that the character has not gained SHALL be shown on its job page dimmed, with a faint frame and no glow. The round frame images SHALL no longer be used or preloaded.

#### Scenario: Frames tell the kind

##### Example: skill and frame

| Skill | Where | Frame |
| --- | --- | --- |
| 重斬 (active) | character screen skill row | active |
| 鐵壁 (passive) | character screen skill row | passive |
| 不屈 (passive, mastery) | adventure skill rail | mastery |
| 魔力奔流 (active, mastery) | job page mastery card | mastery |
| a weapon's skill | bag item detail | active |

#### Scenario: A skill without an image

- **WHEN** a skill whose id has no image in the content manifest is shown in any of these places
- **THEN** the frame shows the skill placeholder


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Skill information block

The character screen's skill card, the job detail and the adventure screen SHALL show a level of a skill as one skill information block built from that level's detail rows (see "Skill level detail rows" in the `skill-learning` capability):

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
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Character summary and portrait

The character screen SHALL fill the stage with the current job's background picture (the `job-backgrounds` content image) and show the current job's portrait for the character's sex on the right (the female portrait for sex 2, the male portrait otherwise). When the content manifest has no portrait for that job and sex, the portrait area SHALL show `立繪待補` instead, without any image.

On the left it SHALL show the character summary: the character's name; the current job's name and a `Lv N` tag; the sex and birth names from the public settings joined by `・`; a "轉職" button; and four bars with their values:

- `熟練度 Lv N` for the current job's proficiency level with `inLevel / forNextLevel` on the right, taken from the current job's entry in `GET /api/jobs` (`proficiencyLevel`, `proficiencyInLevel`, `proficiencyForNextLevel`); the bar SHALL show only the progress inside the current level, filled to `proficiencyInLevel` ÷ `proficiencyForNextLevel` as a percent rounded down; at level 5 the level SHALL read `Lv Max`, the right side SHALL be empty, and the bar SHALL be full.
- `HP current / maximum` and `SP current / maximum`.
- `經驗 N%` (experience divided by the next level's experience, rounded down).

Numbers SHALL use thousands separators. A name longer than 7 characters SHALL be drawn in the smaller name size. The summary SHALL NOT show a job icon or an element. The "轉職" button SHALL open the temple's job list (see the `temple-jobs` capability, "Arriving from the character screen"); the character screen SHALL have no job detail or job change of its own.

#### Scenario: Summary values

- **GIVEN** a level 162 戰士 named 收尾者 with 12,450 戰士 proficiency points (level 2, 2,450 of 9,000 inside the level), 6,212 of 9,640 HP, 980 of 1,205 SP and 42,000 of 100,000 experience
- **WHEN** the character screen has loaded
- **THEN** the summary shows 收尾者, 戰士, `Lv 162`, `熟練度 Lv 2`, `2,450 / 9,000` with the bar filled to 27%, `HP 6,212 / 9,640`, `SP 980 / 1,205` and `經驗 42%`

#### Scenario: Proficiency at level 5

- **WHEN** the current job's proficiency level is 5
- **THEN** the summary shows `熟練度 Lv Max`, no numbers beside it, and a full bar

#### Scenario: Proficiency at level 0

- **WHEN** the current job has 1,260 proficiency points
- **THEN** the summary shows `熟練度 Lv 0`, `1,260 / 4,000` and the bar filled to 31%

#### Scenario: Portrait by sex

- **WHEN** a female 術士 opens the character screen
- **THEN** the portrait is the 術士 female portrait

#### Scenario: Job without a portrait

- **WHEN** a character whose job and sex have no portrait in the manifest opens the character screen
- **THEN** the portrait area shows `立繪待補` and no image

#### Scenario: No job icon and no element

- **WHEN** the character screen has loaded
- **THEN** the summary shows the job name as text, the sex and birth names, no job icon image and no 屬性 entry

#### Scenario: The job change button leads to the temple

- **WHEN** the player presses "轉職" in the summary
- **THEN** the temple's job list is shown with the back button "角色", and pressing it shows the character screen again


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Character screen layout

With stage height H from 624 to 780, the panel that holds the two tabs SHALL rest with its top at y0 = 268 + (H − 624) × 0.44 and run to 8 pixels above the bottom of the stage, 8 pixels from each side. The portrait SHALL be drawn on a 500 × 500 canvas whose top is at 40 + (H − 624) × 0.08 and placed so that the portrait's head centre is at x = 292. The summary SHALL be 188 wide at left 14, from y = 58 to y0 − 10, with its content centred vertically. The back button SHALL be at the top left.

#### Scenario: Layout by stage height

- **WHEN** the layout is computed for a stage height
- **THEN** it matches the table

##### Example: layout values

| Stage height | Panel top (y0) | Portrait canvas top | Summary height |
| --- | --- | --- | --- |
| 624 | 268 | 40 | 200 |
| 683 | 293.96 | 44.72 | 225.96 |
| 780 | 336.64 | 52.48 | 268.64 |


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: The panel slides over the portrait

On the abilities page and the skills page the panel SHALL have an offset from 0 (at rest, its top at y0) to y0 − 56 (raised, its top at 56). The background, the portrait and the summary SHALL NOT move; the raised panel covers them. Scrolling anywhere on the screen SHALL be shared between the offset and the panel's content: an upward scroll SHALL first raise the panel and only at the full offset scroll the content; a downward scroll SHALL first scroll the content back to its top and only then lower the panel. As the panel rises the summary SHALL fade out, and at the full offset the summary SHALL NOT be shown and the portrait SHALL be faded to 30% opacity.

Changing the tab or the shown job SHALL keep the offset and put the content at its top.

#### Scenario: Raising before scrolling

- **WHEN** the panel is at rest and the player scrolls up by less than y0 − 56
- **THEN** the panel's offset grows by that amount and its content stays at its top

#### Scenario: Scrolling the content at the full offset

- **WHEN** the panel is fully raised and the player scrolls up
- **THEN** the offset stays and the content scrolls

#### Scenario: Lowering after the content is back at its top

- **WHEN** the panel is fully raised with its content scrolled and the player scrolls down past the content's top
- **THEN** the content first returns to its top and the rest of the scroll lowers the panel

#### Scenario: Changing the tab keeps the offset

- **WHEN** the panel is fully raised on the abilities page with its content scrolled and the player presses the 技能 tab
- **THEN** the panel stays fully raised and the skills page is shown from its top


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Skill rows

Below the job row the skills page SHALL list the shown job's skills from the skill overview, one row each, in the overview's order. A row SHALL show the skill icon (see "Skill icons sit in rounded square frames"), the name, a tag reading `主動・攻擊` or `主動・輔助` for an active skill (from its `Role` row) and `被動` for a passive skill, at the right `Lv N / M` for a learned skill or `未習得` for one not learned, and the description; when the description is empty the row SHALL show `（說明待補）`. Below the description:

- A skill whose prerequisite is not met SHALL show `需要` followed by a tag in the error colour reading the prerequisite skill's name and `Lv N`.
- A skill below its maximum level SHALL show the money its next level costs with thousands separators, in the error colour when the character's money is less than the cost.
- A skill at its maximum level SHALL show no cost.

The rows SHALL NOT show level diamonds, a `精通` seal or the text `已達最高等級`, and SHALL NOT expand in place. Pressing a row SHALL open that skill's card (see "Skill card").

#### Scenario: Rows of a job

- **GIVEN** 186,500 money and a shown job whose skills are 十字斬 (active, `Role` `攻擊`, level 4 of 10, next level 180,000), 戰吼 (active, `Role` `輔助`, level 9 of 10, next level 1,800,000) and 斬鐵 (passive, not learned, level 1 costs 5,000, prerequisite 十字斬 Lv 5)
- **WHEN** the skills page is shown
- **THEN** the rows read as in the table

##### Example: rows

| Skill | Tag | Right side | Prerequisite line | Cost |
| --- | --- | --- | --- | --- |
| 十字斬 | 主動・攻擊 | Lv 4 / 10 | none | 180,000 |
| 戰吼 | 主動・輔助 | Lv 9 / 10 | none | 1,800,000 in the error colour |
| 斬鐵 | 被動 | 未習得 | 需要 十字斬 Lv 5 | 5,000 |

#### Scenario: A skill at its maximum level

- **WHEN** a skill is at level 10 of 10
- **THEN** its row shows `Lv 10 / 10` and no cost

#### Scenario: A skill without a description

- **WHEN** a skill's description is empty
- **THEN** its row shows `（說明待補）`


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Skill card

Pressing a skill row SHALL open a talk step spoken by the player's character — the character's name on the name plate, the current job's portrait for the character's sex as the speaker — with a card and, where the table says so, options. The card SHALL show the skill icon, the name, the kind (`主動・攻擊`, `主動・輔助` or `被動`), a level heading and one skill information block (see "Skill information block"). The options that send a request SHALL be primary and SHALL carry the money the level costs with thousands separators.

| Skill's state | Level heading | Block | Line | Options |
| --- | --- | --- | --- | --- |
| learned, below the maximum, `canLearn` true | `Lv N → Lv N+1` | the next level compared with the current level | 再多練練，／這招還能更強。 | `升級` with the cost, `取消` |
| not learned, `canLearn` true | `Lv 1` | level 1 alone | 這一招，／我想學起來。 | `學習` with the cost, `取消` |
| prerequisite not met | as the two rows above | as the two rows above | 我得先把＜name＞／練到 Lv N。 | the first option disabled, `取消` |
| prerequisite met, money not enough | as the two rows above | as the two rows above | 錢不夠了，／我得再存一些。 | the first option disabled, `取消` |
| at the maximum level | `Lv M` | the current level alone | 這一招，／我已經練到頂了。 | none |
| mastery skill | none | its single level alone | 這是我練到最後，／才領悟的一招。 | none |

When the prerequisite is not met the card SHALL end with `需要` and the prerequisite's name and `Lv N` in the error colour. `取消` SHALL close the card and show the skills page as it was. A card without options SHALL close when the player presses anywhere. While the card is shown the page behind SHALL be set back as "Talk steps set the page back" describes. The card SHALL be 236 wide and no taller than the stage height minus 312 pixels, scrolling inside itself when its content is taller.

#### Scenario: A skill that can be upgraded

- **WHEN** the player presses 十字斬 at level 4 of 10 with enough money for the 180,000 of level 5
- **THEN** the card is headed `Lv 4 → Lv 5`, its block compares level 5 with level 4, the character says `再多練練，／這招還能更強。`, and the options are `升級` with `180,000` and `取消`

#### Scenario: A skill not learned

- **WHEN** the player presses 斬鐵 that is not learned, whose prerequisite is met, with enough money
- **THEN** the card is headed `Lv 1`, its block is level 1 alone with no arrow and no `新` mark, and the options are `學習` with `5,000` and `取消`

#### Scenario: Prerequisite not met

- **WHEN** the player presses 斬鐵 whose prerequisite 十字斬 Lv 5 is not met
- **THEN** the character says `我得先把十字斬／練到 Lv 5。`, the card ends with `需要 十字斬 Lv 5`, and `學習` is disabled

#### Scenario: Money not enough

- **WHEN** the player presses 十字斬 with 3,200 money and a next level that costs 180,000
- **THEN** the character says `錢不夠了，／我得再存一些。` and `升級` is disabled

#### Scenario: Prerequisite and money both missing

- **WHEN** the player presses a skill whose prerequisite is not met and whose cost is above the character's money
- **THEN** the character says the prerequisite line

#### Scenario: Maximum level

- **WHEN** the player presses a skill at level 10 of 10
- **THEN** the card is headed `Lv 10`, shows the block of level 10 alone, the character says `這一招，／我已經練到頂了。`, there are no options, and pressing the screen closes the card

#### Scenario: Cancel

- **WHEN** the player presses `取消` on a card
- **THEN** the card closes, no request was sent, and the skills page shows the same job at the same scroll position


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Talk steps set the page back

While the character speaks on the character screen (a skill card, a learning result, the sign-out question or a load failure), the job background SHALL be blurred, darkened and slightly enlarged, the summary and the panel SHALL be blurred, and the portrait behind SHALL be hidden. The back button and, on the skills page, the wallet SHALL stay sharp. No talk step on this screen is exempt.

#### Scenario: A skill card over the skills page

- **WHEN** a skill card is open
- **THEN** the portrait at the right is not shown, the panel is blurred, and the wallet is sharp


<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->

---
### Requirement: Device back key on the character screen

The character screen SHALL register its layers with the `device-back-key` capability so that the device's back key does what the visible way back does:

| Shown | Back key |
| --- | --- |
| the abilities page or the skills page with nothing open | leaves to the town |
| the job list of the skills page | returns to the skills page |
| the stat detail page | returns to the abilities page |
| the load failure popup of the stat detail page | the same as its `關閉` button |
| a skill card with options | the same as its second option (`取消` or `好了`) |
| a skill card without options, a failed learning | the same as pressing the screen |
| the sign-out question | the same as `取消` |
| a request being sent | nothing |
| the load failure options | the same as `回城鎮` |

#### Scenario: Back key on the job list

- **WHEN** the job list is open and the player presses the device's back key
- **THEN** the skills page is shown with the same job and the character screen is still open

#### Scenario: Back key on a skill card

- **WHEN** a skill card with `升級` and `取消` is open and the player presses the back key
- **THEN** the card closes and no request was sent

#### Scenario: Back key while sending

- **WHEN** `升級` was chosen, the answer has not arrived and the player presses the back key
- **THEN** nothing changes and one request was sent

<!-- @trace
source: character-talk-screen
updated: 2026-12-28
code:
  - frontend/src/assets/character/tier-shield-selected.webp
  - frontend/src/ui/character/CharacterSummary.tsx
  - frontend/src/ui/character/RegistrationCard.tsx
  - frontend/src/motion/timings.ts
  - frontend/src/assets/character/room.webp
  - frontend/src/game/characterSkills.ts
  - frontend/src/ui/character/CharacterScreen.tsx
  - frontend/src/game/characterScreen.ts
  - frontend/src/game/journalSlide.ts
  - frontend/src/ui/theme.css
  - frontend/src/ui/character/SkillsPage.tsx
  - frontend/src/ui/character/StatDetailPage.tsx
  - frontend/src/ui/character/characterScreenTesting.tsx
  - frontend/src/ui/GameScreen.tsx
  - frontend/src/ui/character/useJournalSlide.ts
  - frontend/src/ui/character/SkillCard.tsx
  - frontend/src/ui/kit/ProgressBar.tsx
  - frontend/src/ui/kit/Tabs.tsx
  - frontend/src/ui/kit/TalkLayer.tsx
  - frontend/src/ui/kit/TopBar.tsx
  - frontend/src/ui/skills/SkillInformation.css
  - frontend/src/ui/character/usePanelSlide.ts
  - frontend/src/ui/character/CharacterScreen.css
  - frontend/src/ui/character/AbilitiesPage.tsx
  - frontend/src/ui/character/SkillCard.css
  - frontend/src/ui/skills/SkillInformation.tsx
  - frontend/src/ui/stage/screenImages.ts
  - frontend/src/assets/character/tier-shield.webp
  - frontend/src/ui/kit/DialogueBox.tsx
  - frontend/src/ui/adventure/AdventureSkillRail.tsx
  - frontend/src/ui/temple/JobListPanel.tsx
  - frontend/src/ui/kit/JobRow.tsx
  - frontend/src/ui/adventure/AdventureSkillSlot.tsx
  - frontend/src/ui/character/panelBox.ts
  - frontend/src/game/panelSlide.ts
  - frontend/src/assets/character/level-pip.webp
  - frontend/src/game/characterStage.ts
  - frontend/src/render/portraitFigure.ts
  - frontend/src/ui/character/CharacterPortrait.tsx
  - frontend/src/ui/character/LearnedPopup.tsx
  - frontend/src/ui/skills/SkillPicture.tsx
  - frontend/src/ui/character/CharacterTalkLayer.tsx
  - frontend/src/game/templeJobs.ts
  - frontend/src/ui/kit/TalkLayer.stories.tsx
  - frontend/src/assets/character/guild-hall.webp
  - frontend/src/assets/character/job-button.webp
  - frontend/src/ui/kit/ListRow.tsx
  - frontend/src/assets/character/journal.webp
  - frontend/src/game/jobTiers.ts
  - frontend/src/ui/kit/JobRow.stories.tsx
  - frontend/src/game/town.ts
  - frontend/src/ui/kit/ProgressBar.stories.tsx
  - frontend/src/assets/character/level-pip-lit.webp
  - frontend/src/ui/temple/JobSkills.tsx
  - frontend/src/ui/kit/ChevronIcon.tsx
  - frontend/src/render/portraitPoints.ts
  - frontend/src/ui/character/CharacterPanel.tsx
  - frontend/src/ui/character/JobListPanel.tsx
  - frontend/src/assets/character/tab.webp
  - frontend/src/game/characterTalk.ts
tests:
  - frontend/src/game/panelSlide.test.ts
  - frontend/src/ui/kit/JobRow.test.tsx
  - frontend/src/render/portraitPoints.test.ts
  - frontend/src/game/characterScreen.test.ts
  - frontend/src/game/characterStage.test.ts
  - frontend/src/ui/kit/TalkLayer.test.tsx
  - frontend/src/ui/kit/ProgressBar.test.tsx
  - frontend/src/game/town.test.ts
  - frontend/src/ui/character/CharacterSkills.test.tsx
  - frontend/src/game/characterSkills.test.ts
  - frontend/src/ui/kit/ListRow.test.tsx
  - frontend/src/game/characterTalk.test.ts
  - frontend/src/ui/stage/screenImages.test.ts
  - frontend/src/game/journalSlide.test.ts
  - frontend/src/ui/character/CharacterScreen.test.tsx
  - frontend/src/ui/GameScreen.test.tsx
-->