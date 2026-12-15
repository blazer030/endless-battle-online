## MODIFIED Requirements

### Requirement: Critical hits are shown by the damage number

The battle stage SHALL mark a critical hit only through its damage number, and SHALL show no plate for it. The damage number and hit shake of a critical hit SHALL be the same whichever side attacks, apart from the side that takes the damage. A hit thrown by a pet and a hit aimed at a pet SHALL follow the same rule. Non-critical hits SHALL use the normal damage number.

#### Scenario: A player's critical hit shows no plate

- **WHEN** a player's physical attack hits critically for 500 damage
- **THEN** the stage effects are the slash, a critical damage number of 500 on the monster and the monster's hit shake, with no plate

#### Scenario: A monster's critical hit uses the same damage number

- **WHEN** a monster's attack hits critically for 45 damage
- **THEN** the stage effects are a critical damage number of 45 on the player and the player's hit shake, with no plate

#### Scenario: A normal hit uses the normal damage number

- **WHEN** a player's attack hits without a critical for 88 damage
- **THEN** the stage effects include a non-critical damage number of 88 on the monster

#### Scenario: Other plates are unaffected

- **WHEN** the hero, a monster or a pet loses its attack to a stun
- **THEN** the stage still shows the 暈眩 plate at that combatant's place

### Requirement: The battle log calls every critical hit 暴擊

The battle log SHALL use the word 暴擊 for a critical hit of the player, of a pet or of a monster, and SHALL NOT use any other name for it. The critical lines of the player SHALL keep the log kind `trigger`, and the critical lines of a monster SHALL keep the log kind `normal`. The critical lines of a pet SHALL have the log kind `trigger`.

#### Scenario: Critical lines name the attacker's action

##### Example: critical log lines

| Attacker | Kind | Damage | Log line | Log kind |
| -------- | ---- | ------ | -------- | -------- |
| player | physical | 120 | 暴擊！你攻擊史萊姆，造成 120 點傷害！ | trigger |
| player | magic | 88 | 暴擊！你施放魔法，史萊姆受到 88 點傷害！ | trigger |
| monster | physical | 45 | 史萊姆暴擊！你受到 45 點傷害！ | normal |
| monster | magic | 1,900 | 史萊姆暴擊！你受到 1,900 點傷害！ | normal |

#### Scenario: A pet's critical line says 暴擊

- **WHEN** a pet named 小白 hits 史萊姆 critically for 30 damage
- **THEN** the log line is 小白暴擊！史萊姆受到 30 點傷害！ with the log kind `trigger`
