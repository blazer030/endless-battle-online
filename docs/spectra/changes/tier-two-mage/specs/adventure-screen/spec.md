## MODIFIED Requirements

### Requirement: Battle log lines for restores over rounds, follow-up hits and enduring

A skill event of the battle API SHALL carry `triggerKind`: null, `FollowUp`, `Endured`, `Reflected`, `Executed`, `Rescued`, `Amplified` or `Delayed`. The battle log SHALL write these lines, with amounts formatted as other amounts in the log; where the table has no line, the existing rules apply. The stage SHALL show the restored amount of a lasting restore as it shows a heal, SHALL play a follow-up hit and the hits that follow a `Delayed` skill event as it plays a normal attack hit, SHALL show the damage and the heal of a reflection as it shows the damage of a lasting skill and a heal, SHALL show the damage of an execution as it shows the damage of a lasting skill, SHALL show the heal of a rescue as it shows a heal, SHALL show no number for an `Amplified` event, and SHALL NOT play a skill-use presentation for any of these events. A skill event of the player or of the pet that silences the monster (`silenceRounds` above 0) SHALL be followed, after the line of the skill itself, by the muted line `<monster>被沉默了。`; an event with `silenceRounds` 0 SHALL NOT write it.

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
| the player's skill event with `triggerKind` `Reflected` and damage 45 | `<skill>反射，<monster>受到 45 點傷害。` |
| the player's skill event with `triggerKind` `Reflected`, damage 45 and heal 30 | `<skill>反射，<monster>受到 45 點傷害，你回復 30 點 HP。` |
| a monster's skill event with `triggerKind` `Reflected` and damage 45 | `<monster>的<skill>反射，你受到 45 點傷害。` |
| a monster's skill event with `triggerKind` `Reflected`, damage 45 and heal 30 | `<monster>的<skill>反射，你受到 45 點傷害，<monster>回復 30 點 HP。` |
| the player's skill event with `triggerKind` `Executed` and damage 140 | `<skill>直取要害，<monster>受到 140 點傷害。` |
| a monster's skill event with `triggerKind` `Executed` and damage 140 | `<monster>的<skill>直取要害，你受到 140 點傷害。` |
| the player's skill event with `triggerKind` `Rescued` and heal 400 | `<skill>發動，你回復 400 點 HP。` |
| a monster's skill event with `triggerKind` `Rescued` and heal 400 | `<monster>的<skill>發動，<monster>回復 400 點 HP。` |
| the player's skill event with `triggerKind` `Amplified` | `<skill>！這次的增益效果提高了。` |
| a monster's or the pet's skill event with `triggerKind` `Amplified` | `<name>的<skill>！這次的增益效果提高了。` |
| the player's skill event with `triggerKind` `Delayed` | `<skill>落下！` |
| a monster's or the pet's skill event with `triggerKind` `Delayed` | `<name>的<skill>落下！` |

#### Scenario: The follow-up hit is written as a hit

- **WHEN** the log receives a `FollowUp` skill event of the player followed by an attack event
- **THEN** the follow-up line is written first and the attack event's line after it, with the wording of a normal attack

#### Scenario: A reflection that ends the fight

- **WHEN** the log receives a player's `Reflected` skill event that leaves the monster at 0 HP
- **THEN** the reflection line is written and the fight ends as it does after a lethal hit

#### Scenario: An execution that ends the fight

- **WHEN** the log receives a player's `Executed` skill event that leaves the monster at 0 HP
- **THEN** the execution line is written and the fight ends as it does after a lethal hit

#### Scenario: An execution the opponent endures

- **WHEN** the log receives a player's `Executed` skill event followed by the monster's `Endured` skill event
- **THEN** the execution line is written first and the enduring line after it

#### Scenario: A rescue after enduring

- **WHEN** the log receives an attack event on the player followed by the player's `Endured` skill event and then the player's `Rescued` skill event with heal 400
- **THEN** the enduring line is written first and the rescue line after it

#### Scenario: A lasting restore that takes no time

- **WHEN** the log and the stage receive a round event and, at the same time, the player's skill event with `lasting` true and SP gain 10
- **THEN** the line `<skill>持續作用，你回復 10 點 SP。` is written after the round's line, and the event that follows is played at its own time without waiting for a skill-use presentation

#### Scenario: A lasting restore that shares its time with the event after it

- **WHEN** the log and the stage receive a monster's skill event with `lasting` true and damage 25, then the player's skill event with `lasting` true and SP gain 10 one action later, and then an event at that same later time
- **THEN** the damage line is written first, the restore line after it and the line of the last event after that, and the last event is played at its own time without waiting for the restore

#### Scenario: The player silences the monster

- **GIVEN** a fight against 飛兔
- **WHEN** the log receives the player's skill event of 葬心 with damage 40 and `silenceRounds` 1, then the player's skill event of 葬心 with damage 40 and `silenceRounds` 0
- **THEN** after the line of the first event the log has the muted line 飛兔被沉默了。, and the second event adds no such line

#### Scenario: An amplified cast is written after the cast

- **WHEN** the log receives the player's skill event of 戰歌 followed by the player's `Amplified` skill event of 安可 at the same time
- **THEN** the line of the cast is written first and `安可！這次的增益效果提高了。` after it, and the events after them are played at their own times

#### Scenario: The delayed hit is written as a hit

- **WHEN** the log receives a `Delayed` skill event of the player followed by an attack event, right after a round event
- **THEN** the line `<skill>落下！` is written first and the attack event's line after it, with the wording of a normal attack, and no skill-use presentation is played

#### Scenario: A delayed hit that ends the fight

- **WHEN** the log receives a player's `Delayed` skill event followed by an attack event that leaves the monster at 0 HP
- **THEN** both lines are written and the fight ends as it does after a lethal hit

## ADDED Requirements

### Requirement: Battle log shows damage taken from SP

An attack event of the battle API SHALL carry `targetManaPointsLoss`, the part of that hit's damage that was taken from the target's SP, 0 when there is none. When it is above 0 the battle log SHALL write one more line right after the line of that hit: `你失去 <n> 點 SP。` when the target is the player, `<monster>失去 <n> 點 SP。` when it is the monster and `<pet>失去 <n> 點 SP。` when it is the pet, with the amount formatted as other amounts in the log; when the target is the player the SP in the status box SHALL go down by that amount. A skill event with `lasting` true or with `triggerKind` `Reflected` that carries `opponentManaPointsLoss` above 0 SHALL get the same extra line for the side it damaged; other skill events already write that line. Every skill event whose `opponent` is the player and that carries `opponentManaPointsLoss` above 0 SHALL lower the SP in the status box by that amount, not below 0. The damage an attack event reports for a hit that landed is never 0 (the SP share is at most 99 percent, capability `skill-effects`), so the hit's own line SHALL be written as for any other hit. The stage SHALL show no number for the SP taken. With `targetManaPointsLoss` 0 the log and the stage SHALL be as before this requirement existed.

#### Scenario: A hit partly taken from the player's SP

- **GIVEN** the player at 80 SP in the status box
- **WHEN** the log receives a monster's attack event on the player with damage 150 and `targetManaPointsLoss` 50
- **THEN** the hit's line reports 150 damage as before, the next line is `你失去 50 點 SP。`, and the status box shows 30 SP

#### Scenario: A lasting skill takes SP from the player

- **GIVEN** the player at 80 SP in the status box
- **WHEN** the log receives a monster's skill event with `lasting` true, `opponent` `Player`, damage 50 and `opponentManaPointsLoss` 50
- **THEN** the line of the lasting damage is followed by `你失去 50 點 SP。` and the status box shows 30 SP

#### Scenario: A hit almost wholly taken from SP

- **WHEN** the log receives a monster's attack event on the player with damage 2 and `targetManaPointsLoss` 198
- **THEN** the hit's line reports 2 damage with the wording of any hit, and the next line is `你失去 198 點 SP。`

#### Scenario: The lines by target

##### Example: wording

| Event | Extra line |
| --- | --- |
| an attack event on the player with `targetManaPointsLoss` 1,200 | `你失去 1,200 點 SP。` |
| the player's attack event on 史萊姆 with `targetManaPointsLoss` 40 | `史萊姆失去 40 點 SP。` |
| an attack event with `targetManaPointsLoss` 0 | none |
| a monster's skill event with `lasting` true, damage 50 and `opponentManaPointsLoss` 50 on the player | `你失去 50 點 SP。` |
| the player's skill event with `triggerKind` `Reflected`, damage 30 and `opponentManaPointsLoss` 30 | `<monster>失去 30 點 SP。` |

- **WHEN** the log receives the event of a row
- **THEN** the extra line of the row follows the event's own line
