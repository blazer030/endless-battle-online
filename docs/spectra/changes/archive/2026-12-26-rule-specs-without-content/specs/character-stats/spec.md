## ADDED Requirements

### Requirement: Refine stones roll maximum HP and removed stat keys are refused

A refine stone SHALL be able to roll maximum HP. Random stones and refining SHALL roll in the order strength, intelligence, agility, spirit, attack, magic attack, defense, magic defense, maximum HP. Content loading SHALL fail, naming the record, when an item, job or monster uses `life`, `vit`, `be` or `au`, or a skill uses `charisma`, `vitality` or `faith`.

#### Scenario: A removed key is refused

- **WHEN** the content has an item whose bonus uses the key `vit`
- **THEN** content loading fails and the error names that item

## MODIFIED Requirements

### Requirement: Jobs define the main stat and the HP and SP growth

Every job in the content SHALL define a main stat (one of the four base stats), a growth range per level for each of the four base stats, and a growth range per level for maximum HP and for maximum SP. Every first-tier job SHALL also define a starting maximum HP and a starting maximum SP. Content loading SHALL fail, naming the job, when any of these is missing.

#### Scenario: A first-tier job without starting values

- **WHEN** the content has a first-tier job with no starting maximum HP
- **THEN** content loading fails and the error names that job

### Requirement: Stat potions raise base stats or the base maximum HP

Using a stat potion SHALL add the potion's strength, intelligence, agility and spirit bonus to the character's base stats and its maximum HP bonus to the character's base maximum HP, permanently.

#### Scenario: Drinking a maximum HP potion

- **WHEN** a character with base maximum HP 350 uses a stat potion whose maximum HP bonus is 75
- **THEN** its base maximum HP is 425 and its base stats are unchanged

## REMOVED Requirements

### Requirement: Content written for the seven stats is converted by value

**Reason**: One-time history of how the released content was converted or imported; it states what the content held at that time, not a rule of the game. The archived change keeps the record.

**Migration**: The rules it also held — refine stones roll maximum HP, the roll order, and loading refusing the removed stat keys — move unchanged to the new requirement "Refine stones roll maximum HP and removed stat keys are refused" of this capability.
