## ADDED Requirements

### Requirement: Battle log lines for restores over rounds, follow-up hits and enduring

A skill event of the battle API SHALL carry `triggerKind`: null, `FollowUp` or `Endured`. The battle log SHALL write these lines, with amounts formatted as other amounts in the log; where the table has no line, the existing rules apply. The stage SHALL show the restored amount of a lasting restore as it shows a heal, SHALL play a follow-up hit as it plays a normal attack hit, and SHALL NOT play a skill-use presentation for any of these events.

#### Scenario: The lines are written

##### Example: wording

| Event | Line |
| --- | --- |
| the player's skill event with `lasting` true and heal 30 | `祝福之曲持續作用，你回復 30 點 HP。` |
| the player's skill event with `lasting` true and SP gain 12 | `<skill>持續作用，你回復 12 點 SP。` |
| a monster's skill event with `lasting` true and heal 30 | `<skill>持續作用，<monster>回復 30 點 HP。` |
| the player's skill event with `lasting` true and damage 25 | unchanged: `<skill>持續作用，<monster>受到 25 點傷害。` |
| the player's skill event with `triggerKind` `FollowUp` | `迴響追擊！` |
| a monster's skill event with `triggerKind` `FollowUp` | `<monster>的<skill>追擊！` |
| the player's skill event with `triggerKind` `Endured` | `你以不屈撐住了，剩下 1 點 HP。` |
| a monster's skill event with `triggerKind` `Endured` | `<monster>以<skill>撐住了。` |

#### Scenario: The follow-up hit is written as a hit

- **WHEN** the log receives a `FollowUp` skill event of the player followed by an attack event
- **THEN** the follow-up line is written first and the attack event's line after it, with the wording of a normal attack

## MODIFIED Requirements

### Requirement: Skill rail

Below the bars the status box SHALL show five seals for skill slots 1 to 5, slots 1–3 (active) and 4–5 (passive) separated by a divider. A filled seal SHALL show the skill's icon in the skill frame of its kind (see "Skill icons sit in rounded square frames" in the `character-screen` capability) and SHALL carry the skill's name as its accessible name; an empty seal SHALL show "空" in a dashed square. While a skill event cast by the hero is being played, the seal of the slot holding that skill SHALL glow. Hovering a filled seal with a mouse, or pressing and holding it on a touch screen, SHALL show a tooltip with the skill's name, "Lv" and its level, and the one-sentence trigger condition the skill overview provides. Clicking a seal SHALL open the skill slot sheet for that slot. The rail SHALL show no cooldown number.

#### Scenario: Seals show icons

- **WHEN** slot 1 holds 重斬, slot 2 holds 破滅一擊 and slot 5 is empty
- **THEN** the seals of slots 1 and 2 show the icons of those skills and are named "重斬" and "破滅一擊", and the seal of slot 5 reads "空"

#### Scenario: A cast makes its seal glow

- **WHEN** the hero's skill event for the skill in slot 2 is played
- **THEN** the seal of slot 2 glows and the other seals do not

#### Scenario: Tooltip shows the condition

- **WHEN** the player hovers the seal of a level 3 skill whose condition sentence is "發動率 30%"
- **THEN** the tooltip shows the skill's name with "Lv 3" and "發動率 30%"

### Requirement: Mastery skills in the skill slot sheet and the skill rail

In the skill slot sheet a candidate skill with `mastery` true SHALL appear as the last skill of its job's group, with a "奧義" mark where other candidates show their level (`Lv 3/10`) and the mastery frame on its icon; everything else about the candidate (description, activation and cost line, the slot tag, putting it in and taking it off) SHALL behave like any other skill. On the skill rail a slot holding a mastery skill SHALL have the mastery frame on its seal, and its tooltip SHALL read the skill's name followed by 奧義 instead of a level.

The adventure screen SHALL read the skill overview again whenever the character gains a mastery skill while the screen is open: when playback reaches a level-up entry in which a `levelUp` event has a `masterySkillName`, and when an offline report the screen receives (the one settled on entering, and a kept report shown on entering) has a `levelUp` report with a `masterySkillName`. When the read succeeds the screen SHALL replace its skill overview, and a skill slot sheet that is open SHALL list the new candidates without being reopened. When the read fails the screen SHALL keep the overview it had and SHALL show no error. Level-ups without a `masterySkillName` SHALL NOT cause another read.

#### Scenario: Slotting a mastery skill

- **GIVEN** a character that mastered 戰士, whose mastery skill is passive
- **WHEN** the player opens the sheet for slot 4
- **THEN** the 戰士 group ends with that skill marked "奧義", and choosing it puts it into slot 4 with the mastery frame on the rail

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
- **THEN** no error is shown, the seal of slot 1 still shows 爆氣, and the sheet lists the same candidates as before

#### Scenario: An ordinary level-up reads nothing

- **WHEN** a level-up entry whose events all have `masterySkillName` null is played
- **THEN** the skill overview is not read again

### Requirement: Skill slot sheet

Clicking a seal of the skill rail SHALL open the sheet for that slot, titled "欄位 N・主動" for slots 1–3 and "欄位 N・被動" for slots 4–5. The top SHALL show the skill currently in the slot with a "卸下" button, or nothing when the slot is empty. Below it the sheet SHALL list, grouped under each job's name, every other learned skill (level 1 or higher) of the slot's type from every job the skill overview lists; each card SHALL show the skill's icon in its skill frame, the name, "Lv" with level over maximum level, the description, and the trigger and cost rows of its current level, and SHALL carry "欄位 N" when the skill is in another slot. When there is no such skill the list SHALL read "沒有其他學過的主動技能" or "沒有其他學過的被動技能", or "還沒有學過主動技能" or "還沒有學過被動技能" when the slot itself is also empty.

Clicking a card SHALL put that skill in the slot and save at once; a skill that was in another slot leaves that slot empty. "卸下" SHALL empty the slot and save at once. On success the rail and the sheet SHALL show the saved slots. On failure the slots SHALL return to what they were and the failure popup SHALL show.

#### Scenario: Candidates match the slot type

- **WHEN** the character has learned the active skills 爆氣 (in slot 1), 破滅一擊 (in slot 2) and 嗜血 (in no slot) and the passive skill 正義火雷, and opens slot 1
- **THEN** the sheet is titled "欄位 1・主動", shows 爆氣 on top with "卸下", and lists 破滅一擊 with "欄位 2" and 嗜血, but not 正義火雷

#### Scenario: Equipping moves a skill

- **WHEN** the player clicks the 破滅一擊 card in the sheet of slot 1
- **THEN** the slots are saved with 破滅一擊 in slot 1 and slot 2 empty, and the rail shows 破滅一擊 in slot 1 and "空" in slot 2

#### Scenario: Unequipping

- **WHEN** the player clicks "卸下" in the sheet of slot 1
- **THEN** the slots are saved without slot 1 and its seal shows "空"

#### Scenario: Empty texts

- **WHEN** the character has learned no passive skill and opens slot 4
- **THEN** the sheet reads "還沒有學過被動技能"

#### Scenario: A failed save reverts

- **WHEN** the player clicks a card and the request fails without reaching the server
- **THEN** the rail shows the slots as they were and the failure popup reads "連線失敗"
