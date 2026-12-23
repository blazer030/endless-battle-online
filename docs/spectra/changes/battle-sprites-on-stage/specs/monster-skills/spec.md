## MODIFIED Requirements

### Requirement: The stage and log show monster skills

The battle log SHALL describe a monster's skill with the monster's name and the amounts it healed, restored, dealt and removed, and SHALL NOT describe the monster's costs. The battle stage SHALL show a monster's cast (a skill event with caster `Monster` that is neither lasting nor triggered) with the monster's casting frame and the skill's name in large text over the monster's head, as the `adventure-screen` capability's "Monster poses" and "Skill names over the caster" say, with no plate and no full-screen flash, and SHALL update both sides' HP from the event. A stunned player SHALL be shown with a 暈眩 plate over the player and a log line.

#### Scenario: Log lines for a monster's skill

##### Example: skill events with caster `Monster` against 史萊姆

| Event | Log lines |
| --- | --- |
| 爆氣 cast, no amounts | `史萊姆施展了爆氣！` |
| 治癒術 cast, heal 50 | `史萊姆施展了治癒術！`, `史萊姆回復了 50 點 HP。` |
| 魔力吸收 cast, SP gain 30 | `史萊姆施展了魔力吸收！`, `史萊姆回復了 30 點 SP。` |
| 星芒 cast, damage 120 | `史萊姆施展了星芒！`, `你受到 120 點傷害。` |
| 燃燒魔力 cast, opponent SP loss 40 | `史萊姆施展了燃燒魔力！`, `你失去 40 點 SP。` |
| 施毒 lasting, damage 25 | `施毒持續作用，你受到 25 點傷害。` |
| 爆氣 cast, SP cost 4 | `史萊姆施展了爆氣！` |

- **WHEN** the log describes the event
- **THEN** the lines are exactly as in the table, and the cast line has kind `trigger`

#### Scenario: A stunned player's log line

- **WHEN** an attack event has attacker `Player` and stunned true
- **THEN** the log line is `你暈眩中，無法行動。` with kind `muted`

#### Scenario: Stage effects of a monster's cast

- **WHEN** a skill event with caster `Monster` and name 爆氣 is shown, not lasting
- **THEN** the monster shows its casting frame and the name 爆氣 over its head for 0.5 seconds, with no plate and no skill flash

#### Scenario: Stage effects of a stunned player

- **WHEN** an attack event has attacker `Player` and stunned true
- **THEN** the stage shows one 暈眩 plate over the player and the hero plays no attack motion

#### Scenario: Stage HP follows a monster's skill

##### Example: stage at monster HP 100 of 500 and player HP 800 of 1000

| Event with caster `Monster` | Monster HP | Player HP |
| --- | --- | --- |
| heal 50 | 150 | 800 |
| heal 450 | 500 | 800 |
| HP cost 10 | 90 | 800 |
| opponent HP after 700 | 100 | 700 |

- **WHEN** the event is applied to the stage
- **THEN** the HP values are as in the table

#### Scenario: The summary ignores monster casts

- **GIVEN** a skill event with caster `Monster`
- **WHEN** the adventure summary counts skills cast
- **THEN** the event is not counted as a skill cast
