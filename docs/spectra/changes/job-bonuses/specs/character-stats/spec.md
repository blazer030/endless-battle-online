## MODIFIED Requirements

### Requirement: Battle values come from stats, equipment and the stored maximums

A character's battle values SHALL be: physical damage and magic damage as defined by the combat formulas from its job's damage settings, its effective base stats and its equipment's physical attack and magic attack; physical armor = equipment physical armor; magic armor = equipment magic armor; the eight battle ratings (hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance, status resistance) as the combat formulas define them, each its effective agility or spirit × 10 plus the equipment's bonus to that rating; maximum HP = the character's base maximum HP + equipment maximum HP bonus; maximum SP = the character's base maximum SP. Effective base stats SHALL include the bonuses of active equipment, and the job bonuses defined by the `job-bonuses` capability SHALL be applied to the base stats, the battle ratings and the armor as that capability orders them. Equipment that is inactive SHALL count for none of these values, including maximum HP. No base stat SHALL add to physical armor, magic armor, maximum HP or maximum SP.

#### Scenario: Armor without equipment

- **WHEN** a character wears no equipment
- **THEN** its physical armor and magic armor are 0 whatever its base stats are

##### Example: derived values

- **GIVEN** a job with no bonuses (damage weights strength 1.2, agility 0.4, physical multiplier 1) and a character of that job with strength 40, intelligence 12, agility 20, spirit 15, base maximum HP 900 and base maximum SP 80, wearing a sword (physical attack 30, strength 2) and an armor (physical armor 25, magic armor 6, maximum HP 100)
- **WHEN** its battle values are computed
- **THEN** physical damage is 76, magic damage is 0, physical armor is 25, magic armor is 6, hit, evasion, physical critical and physical critical resistance are 200, magic critical, magic critical resistance, magic resistance and status resistance are 150, maximum HP is 1000 and maximum SP is 80



---

##### Example: an inactive item gives no maximum HP

- **GIVEN** a character with base maximum HP 900 wearing an armor with maximum HP 100 whose requirement is not met
- **WHEN** its battle values are computed
- **THEN** maximum HP is 900

