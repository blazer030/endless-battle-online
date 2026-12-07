## MODIFIED Requirements

### Requirement: Battle values come from stats, equipment and the stored maximums

A character's battle values SHALL be: physical damage and magic damage as defined by the combat formulas from its job's damage settings, its effective base stats and its equipment's physical attack and magic attack; physical armor = equipment physical armor; magic armor = equipment magic armor; physical hit and physical evasion = effective agility; magic hit and magic evasion = effective spirit; maximum HP = the character's base maximum HP + equipment maximum HP bonus; maximum SP = the character's base maximum SP. Effective base stats SHALL include equipment bonuses. No base stat SHALL add to physical armor, magic armor, maximum HP or maximum SP.

#### Scenario: Armor without equipment

- **WHEN** a character wears no equipment
- **THEN** its physical armor and magic armor are 0 whatever its base stats are

##### Example: derived values

- **GIVEN** a 戰士 (strength 1.2, agility 0.4, physical share 100) with strength 40, intelligence 12, agility 20, spirit 15, base maximum HP 900 and base maximum SP 80, wearing a sword (physical attack 30, strength 2) and an armor (physical armor 25, magic armor 6, maximum HP 100)
- **WHEN** its battle values are computed
- **THEN** physical damage is 76, magic damage is 0, physical armor is 25, magic armor is 6, physical hit and evasion are 20, magic hit and evasion are 15, maximum HP is 1000 and maximum SP is 80
