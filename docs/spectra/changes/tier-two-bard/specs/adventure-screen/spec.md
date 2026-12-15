## MODIFIED Requirements

### Requirement: Battle log lines for restores over rounds, follow-up hits and enduring

A skill event of the battle API SHALL carry `triggerKind`: null, `FollowUp`, `Endured`, `Reflected`, `Executed` or `Amplified`. The battle log SHALL write these lines, with amounts formatted as other amounts in the log; where the table has no line, the existing rules apply. The stage SHALL show the restored amount of a lasting restore as it shows a heal, SHALL play a follow-up hit as it plays a normal attack hit, SHALL show the damage and the heal of a reflection as it shows the damage of a lasting skill and a heal, SHALL show the damage of an execution as it shows the damage of a lasting skill, SHALL show no number for an `Amplified` event, and SHALL NOT play a skill-use presentation for any of these events.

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
| the player's skill event with `triggerKind` `Amplified` | `<skill>！這次的增益效果提高了。` |
| a monster's or the pet's skill event with `triggerKind` `Amplified` | `<name>的<skill>！這次的增益效果提高了。` |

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

#### Scenario: An amplified cast is written after the cast

- **WHEN** the log receives the player's skill event of 戰歌 followed by the player's `Amplified` skill event of 安可 at the same time
- **THEN** the line of the cast is written first and `安可！這次的增益效果提高了。` after it, and the events after them are played at their own times
