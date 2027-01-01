## MODIFIED Requirements

### Requirement: Weighted online rates

The statistics SHALL divide total damage dealt to monsters by the total number of rounds played, and victories by completed fights. Damage SHALL be the full damage of every hit, damage over time tick, reflection and skill of the hero and the pet against the monster, including the part beyond the monster's remaining HP and hits that land after the monster has fallen, and excluding monster self-costs and damage to the hero or the pet. A round SHALL count once it starts, even when the fight ends within it. Defeats, escapes and timeouts SHALL count as non-wins, and their damage and rounds SHALL count. Hourly estimates SHALL scale gross combat experience and money by 3600 divided by accumulated combat and wait seconds. A zero divisor SHALL never produce a non-finite number.

#### Scenario: Complete an encounter

- **WHEN** an encounter ends in an interval or rest
- **THEN** its damage and rounds count toward damage per round, and the time from encounter to closing event and the following wait both count toward hourly estimates

##### Example: Overkill and interval

- **GIVEN** a monster with 120 HP that takes 80 damage in round 1 and a 200 damage finishing hit in round 2
- **WHEN** the win awards 20 experience and 10 money after 5 combat seconds followed by a 5 second interval
- **THEN** damage per round is 140, hourly experience is 7200, hourly money is 3600 and win rate is 100%

##### Example: Hits after the monster has fallen

- **GIVEN** a monster with 120 HP
- **WHEN** a skill hits it three times for 200 in round 1 and the first hit brings it down
- **THEN** damage per round is 600

##### Example: Fights of different lengths

- **GIVEN** one fight of 1 round with 300 damage and one fight of 3 rounds with 100 damage in each
- **WHEN** both are complete
- **THEN** damage per round is 150, the 600 damage of both fights over their 4 rounds

#### Scenario: Non-combat waits and partial rewards

- **WHEN** an NPC interval or standalone rest plays, or a timeout grants experience
- **THEN** non-combat waits affect only hourly estimates and timeout rewards count without a win

##### Example: Wait and timeout

- **GIVEN** a 5 second NPC interval and a 10 second standalone rest
- **WHEN** a 10 second timeout awards 5 experience and has a 5 second wait
- **THEN** hourly experience is 600 and win rate is 0%

### Requirement: Statistics panel and reset

The adventure screen SHALL offer a 統計 button beside the battle log tabs. Its 掛機統計 panel SHALL show only 每回合傷害, 每小時經驗, 每小時金錢 and 勝率, with 每回合傷害 rounded to a whole number. It SHALL keep updating as combat plays, support closing via the close control or device back and provide a 歸零 action independent of combat and log state.

#### Scenario: Inspect and return

- **WHEN** the player opens the panel and a fight completes
- **THEN** the four values update in place and closing restores the selected log tab

##### Example: Preserve the filter

- **GIVEN** the 掉落 tab is selected
- **WHEN** the panel opens and closes
- **THEN** 掉落 is still selected

#### Scenario: Clear the sample

- **WHEN** the player resets during an encounter
- **THEN** all four values show a dash until the next complete encounter and combat and the log continue

##### Example: Mid-fight reset

- **GIVEN** one win and an ongoing second fight
- **WHEN** the player resets, the second fight ends and a third fight times out
- **THEN** only the third fight counts and win rate is 0%
