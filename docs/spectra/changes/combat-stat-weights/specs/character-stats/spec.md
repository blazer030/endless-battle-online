## MODIFIED Requirements

### Requirement: Battle values come from stats, equipment and the stored maximums

A character's battle values SHALL be: physical damage and magic damage as defined by the combat formulas from its job's damage settings, its effective base stats and its equipment's physical attack and magic attack; physical armor and magic armor = the base armor from the job's combat weights plus the equipment's armor; the eight battle ratings (hit, evasion, physical critical, magic critical, physical critical resistance, magic critical resistance, magic resistance, status resistance) = the sum of the base stats weighted by the job's combat weights plus the equipment's bonus to that rating, both as the `combat-stat-weights` capability defines them; maximum HP = the character's base maximum HP + equipment maximum HP bonus; maximum SP = the character's base maximum SP. Effective base stats SHALL include the bonuses of active equipment, and the job bonuses defined by the `job-bonuses` capability SHALL be applied to the base stats, the battle ratings and the armor as that capability orders them. Equipment that is inactive SHALL count for none of these values, including maximum HP. No base stat SHALL add to maximum HP or maximum SP.

#### Scenario: Armor without equipment

- **WHEN** a character wears no equipment
- **THEN** its physical armor and magic armor are its base armor from its stats and its job's combat weights

##### Example: derived values

- **GIVEN** a job with no bonuses (damage weights strength 1.2, agility 0.4, physical multiplier 1; agility 1 for hit, evasion, physical critical and physical critical resistance; spirit 1 for the other four ratings; `physicalArmor` strength 0.2; `magicArmor` spirit 0.1) and a character of that job with strength 40, intelligence 12, agility 20, spirit 15, base maximum HP 900 and base maximum SP 80, wearing a sword (physical attack 30, strength 2) and an armor (physical armor 25, magic armor 6, maximum HP 100)
- **WHEN** its battle values are computed
- **THEN** physical damage is 76, magic damage is 0, physical armor is 33 (42 × 0.2 = 8.4, plus 25), magic armor is 8 (15 × 0.1 = 1.5 rounds to 2, plus 6), hit, evasion, physical critical and physical critical resistance are 20, magic critical, magic critical resistance, magic resistance and status resistance are 15, maximum HP is 1000 and maximum SP is 80

---

##### Example: an inactive item gives no maximum HP

- **GIVEN** a character with base maximum HP 900 wearing an armor with maximum HP 100 whose requirement is not met
- **WHEN** its battle values are computed
- **THEN** maximum HP is 900
