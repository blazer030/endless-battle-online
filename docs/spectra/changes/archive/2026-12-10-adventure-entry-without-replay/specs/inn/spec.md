## MODIFIED Requirements

### Requirement: Automatic rest

Before each fight during adventure settlement (before the fight an advance would open, and before each idle fight) the character SHALL rest when dead, when HP × 100 is below the HP threshold × max HP, or, only when an active skill is equipped, when SP × 100 is below the SP threshold × max SP; a threshold of −1 SHALL skip that condition. Resting SHALL restore HP and SP to their maximum including equipment and SHALL begin a wait of 10 seconds, or 20 seconds when dead; in idle time the next encounter begins after one and a half times that wait, 15 or 30 seconds (see `battle-pacing` "Idle waits are one and a half times as long"). The rest event SHALL carry 10 or 20 in both cases. Resting SHALL be free at level 100 or below. Above level 100 it SHALL cost max(round(10 × level × coefficient), 10 × level), where the coefficient is 2.1 when dead, 1.8 when HP is below a tenth of max HP, and otherwise 1.4 × (max HP − HP) / max HP; when the character cannot pay, no money SHALL be taken and the experience SHALL become round(experience × 0.8) (midpoint away from zero).

#### Scenario: Rest triggers

- **WHEN** the rest conditions are evaluated before a fight
- **THEN** the character rests as listed

##### Example: rest triggers (max HP 100, max SP 100)

| HP | SP | HP threshold | SP threshold | Active skill | Rests |
| --- | --- | --- | --- | --- | --- |
| 0 | 100 | −1 | −1 | no | yes |
| 14 | 100 | 15 | 15 | no | yes |
| 15 | 100 | 15 | 15 | no | no |
| 100 | 10 | 15 | 15 | no | no |
| 100 | 10 | 15 | 15 | yes | yes |
| 10 | 100 | −1 | 15 | yes | no |

#### Scenario: Rest cost

- **WHEN** a character rests
- **THEN** the cost follows the level, HP and money

##### Example: rest cost (max HP 100)

| Level | HP | Money | Cost | Experience after (from 1000) |
| --- | --- | --- | --- | --- |
| 100 | 0 | 0 | 0 | 1000 |
| 101 | 0 | 5000 | 2121 | 1000 |
| 120 | 5 | 5000 | 2160 | 1000 |
| 120 | 50 | 5000 | 1200 | 1000 |
| 120 | 50 | 100 | 0 | 800 |

#### Scenario: Rest waiting time

- **WHEN** a living character rests, and when a dead character rests
- **THEN** the rest event's wait is 10 seconds for the living character and 20 seconds for the dead one, with no further interval; while watching the next encounter can begin at the end of that wait, and in idle time it begins 15 and 30 seconds after the rest began
