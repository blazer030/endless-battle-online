## ADDED Requirements

### Requirement: The log and the stage show a lasting restore of the pet by the player's skill

A skill event with `caster` `Pet`, `lasting` true and `heal` above 0 that carries the id of a skill of the player SHALL be written in the log as `<skill>持續作用，<pet>回復 <heal> 點 HP。` and SHALL raise the pet's HP on the stage by that amount. A restore of the pet by the cast itself (`caster` `Pet`, `triggered` true) SHALL be shown as the requirement for the restore by the player's skill already says, whichever skill it comes from.

#### Scenario: 祝福之曲 ticks on the pet

- **GIVEN** the pet 小白 shown at 700 HP
- **WHEN** a skill event with `caster` `Pet`, skill name 祝福之曲, `lasting` true and `heal` 30 is played
- **THEN** the log line is 祝福之曲持續作用，小白回復 30 點 HP。 and the stage shows 小白 at 730 HP

#### Scenario: 治癒術 heals the pet

- **GIVEN** the pet 小白 shown at 400 HP
- **WHEN** the player's skill event of 治癒術 with `heal` 0 and then a skill event with `caster` `Pet`, skill name 治癒術, `triggered` true and `heal` 300 are played
- **THEN** the log has the line a cast of the player always has and then 小白回復了 300 點 HP。, no line says the player regained HP, and the stage shows 小白 at 700 HP
