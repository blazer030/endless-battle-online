## MODIFIED Requirements

### Requirement: Mastery skills in the skill slot sheet and the skill rail

In the skill slot sheet a candidate skill with `mastery` true SHALL appear as the last skill of its job's group, with a "奧義" mark where other candidates show their level (`Lv 3/10`) and a gold ring on its icon; everything else about the candidate (description, activation and cost line, the slot tag, putting it in and taking it off) SHALL behave like any other skill. On the skill rail a slot holding a mastery skill SHALL have a gold ring on its seal, and its tooltip SHALL read the skill's name followed by 奧義 instead of a level.

The adventure screen SHALL read the skill overview again whenever the character gains a mastery skill while the screen is open: when playback reaches a level-up entry in which a `levelUp` event has a `masterySkillName`, and when an offline report the screen receives (the one settled on entering, and a kept report shown on entering) has a `levelUp` report with a `masterySkillName`. When the read succeeds the screen SHALL replace its skill overview, and a skill slot sheet that is open SHALL list the new candidates without being reopened. When the read fails the screen SHALL keep the overview it had and SHALL show no error. Level-ups without a `masterySkillName` SHALL NOT cause another read.

#### Scenario: Slotting a mastery skill

- **GIVEN** a character that mastered 戰士, whose mastery skill is passive
- **WHEN** the player opens the sheet for slot 4
- **THEN** the 戰士 group ends with that skill marked "奧義", and choosing it puts it into slot 4 with a gold ring on the rail

#### Scenario: A mastery skill gained while watching can be slotted at once

- **GIVEN** the adventure screen is open with a 戰士 one level-up short of proficiency level 5, and the skill overview read on opening has no mastery skill
- **WHEN** playback reaches a level-up entry whose event has `masterySkillName` 不屈, and the player then opens the sheet for slot 4 without leaving the screen
- **THEN** the skill overview has been read again, the 戰士 group ends with 不屈 marked "奧義", and choosing it puts it into slot 4

#### Scenario: A mastery skill gained while away

- **GIVEN** the offline report settled on entering the adventure has a `levelUp` report with `masterySkillName` 不屈, and the skill overview read on opening came back before that settlement
- **WHEN** the player closes the popups and opens the sheet for slot 4
- **THEN** the 戰士 group ends with 不屈 marked "奧義"

#### Scenario: The sheet is open when the mastery skill arrives

- **GIVEN** the sheet for slot 4 is open
- **WHEN** playback reaches a level-up entry with a `masterySkillName` and the skill overview is read again
- **THEN** the open sheet lists the mastery skill without being closed and reopened

#### Scenario: The second read fails

- **GIVEN** slot 1 holds 爆氣 and the screen is open
- **WHEN** a level-up entry with a `masterySkillName` is played and reading the skill overview fails
- **THEN** no error is shown, the seal of slot 1 still reads "爆氣", and the sheet lists the same candidates as before

#### Scenario: An ordinary level-up reads nothing

- **WHEN** a level-up entry whose events all have `masterySkillName` null is played
- **THEN** the skill overview is not read again
