## MODIFIED Requirements

### Requirement: Four base stats

A character SHALL have exactly four base stats: strength, intelligence, agility and spirit, with the codes `strength`, `intelligence`, `agility` and `spirit` and the labels 力量, 智力, 敏捷 and 精神. Life, vitality, charisma and faith SHALL NOT exist as stats of characters, monsters, items, jobs or skills. Every battle rule that read charisma SHALL read spirit instead, except the magic critical rating, which follows the weights of the `combat-stat-weights` capability: the magic critical resistance, a pet's activation, skill effects that raise or lower a stat, skill scaling, and equipment requirements. The battle formulas and the order of random draws inside a battle SHALL otherwise stay as they were.

#### Scenario: Magic critical resistance reads spirit

- **WHEN** the ratings of a combatant without a job that has spirit 20 and no ratings in its content are computed
- **THEN** its magic critical resistance rating is 20

#### Scenario: A monster carries spirit

- **WHEN** the content is loaded
- **THEN** each monster taken over from the original game has a spirit value equal to the charisma value it had before this change, and no monster has vitality or faith; the monsters designed afterwards (capability `central-continent-monsters`) state their own spirit
