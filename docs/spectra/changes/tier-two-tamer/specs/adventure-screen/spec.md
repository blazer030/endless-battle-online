## MODIFIED Requirements

### Requirement: Battle log lines for restores over rounds, follow-up hits and enduring

A skill event of the battle API SHALL carry `triggerKind`: null, `FollowUp`, `Endured`, `Reflected`, `Executed` or `PetRevived`. The battle log SHALL write these lines, with amounts formatted as other amounts in the log; where the table has no line, the existing rules apply. The stage SHALL show the restored amount of a lasting restore as it shows a heal, SHALL play a follow-up hit as it plays a normal attack hit, SHALL show the damage and the heal of a reflection as it shows the damage of a lasting skill and a heal, SHALL show the damage of an execution as it shows the damage of a lasting skill, and SHALL NOT play a skill-use presentation for any of these events.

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
| the player's skill event with `triggerKind` `PetRevived` | `<skill>！` (log kind trigger) |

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

#### Scenario: A pet that returns

- **WHEN** the log receives a pet-defeat event of 小白, then the player's `PetRevived` skill event of 不離不棄, then a pet-enter event of 小白
- **THEN** the log has, in order, 小白倒下了。, 不離不棄！ and 小白登場！

## ADDED Requirements

### Requirement: The stage and the log show a pet restored or returned by a skill

A skill event with `caster` `Pet`, `triggered` true and `heal` above 0 that reports a restore by the player's skill SHALL be written in the log as `<pet>回復了 <heal> 點 HP。`, SHALL raise the pet's HP on the stage by `heal`, up to its maximum, and SHALL be shown the way a heal of the pet is shown; no skill-use presentation SHALL be played for it. When a pet-enter event follows a pet-defeat event of the same fight, the stage state SHALL show the pet on the field with the HP of the pet-enter event and SHALL NOT keep it marked as fallen, in the round of the return and in the rounds after it. The existing presentation of a pet entering, being healed and falling SHALL be used; no new animation SHALL be added.

#### Scenario: The pet's heal by 呼喚

- **GIVEN** 小白 on the stage at 400 of 1000 HP
- **WHEN** a skill event with `caster` `Pet`, skill name 呼喚, `triggered` true and `heal` 150 is played
- **THEN** the log line is 小白回復了 150 點 HP。 and the stage shows 小白 at 550 HP

#### Scenario: The pet is back on the field

- **GIVEN** a stage on which 小白 is on the field
- **WHEN** a pet-defeat event and then a pet-enter event with `healthPoints` 300 and `maxHealthPoints` 1000 are applied, and then the next round event
- **THEN** after the pet-enter event and after the round event the stage state has the pet on the field, not fallen, at 300 of 1000 HP
