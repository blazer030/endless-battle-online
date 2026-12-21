## ADDED Requirements

### Requirement: Battle log lines for layered and critical damage over time

A skill event of the battle API SHALL carry `critical`, true only for a tick of damage over time that landed as a critical, and `layers`, the number of layers of a tick of a layered damage over time and null for every other event. The battle log SHALL write the tick of damage over time with these lines, with amounts formatted as other amounts in the log; a tick with `critical` false and `layers` null SHALL keep its existing line. The stage SHALL show a critical tick's number as it shows the number of a critical hit, in the true-damage colour, and SHALL NOT play a skill-use presentation or show the layers. The line of a critical tick SHALL be a log entry of the kind the critical hit line of the same combatant is (the player's and the pet's are highlighted entries, a monster's is a plain entry); the other lines SHALL keep the kind of the existing line.

#### Scenario: The lines are written

##### Example: wording

| Event | Line |
| --- | --- |
| the player's skill event with `lasting` true, damage 40 and `layers` 2 | `<skill>持續作用（2 層），<monster>受到 40 點傷害。` |
| the player's skill event with `lasting` true, damage 60 and `critical` true | `<skill>持續作用，暴擊！<monster>受到 60 點傷害。` |
| the player's skill event with `lasting` true, damage 60, `layers` 2 and `critical` true | `<skill>持續作用（2 層），暴擊！<monster>受到 60 點傷害。` |
| a monster's skill event with `lasting` true, damage 40, `layers` 3 and `opponent` `Player` | `<skill>持續作用（3 層），你受到 40 點傷害。` |
| the player's skill event with `lasting` true, damage 25, `layers` null and `critical` false | unchanged: `<skill>持續作用，<monster>受到 25 點傷害。` |

- **WHEN** the log receives the event of a row
- **THEN** it writes the line of the row, and only the second and third rows are highlighted entries

#### Scenario: A critical tick that ends the fight

- **WHEN** the log receives a player's lasting skill event with `critical` true that leaves the monster at 0 HP
- **THEN** the line is written and the fight ends as it does after any lethal tick of damage over time
