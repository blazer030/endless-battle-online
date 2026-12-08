## ADDED Requirements

### Requirement: Job records carry combat weights

A job record in the admin API SHALL carry `combatWeights` with the ten keys of the `combat-stat-weights` capability, each with `strength`, `intelligence`, `agility` and `spirit`, and `criticalDamage` with `physical` and `magic`. Saving a job SHALL apply the checks of the requirements "Jobs define combat weights" and "Jobs define their critical damage" (including that a bonus on a critical damage target is `Flat`) and SHALL reject a record that breaks it with the draft API's validation error, whose `field` names the broken value (for example `combatWeights.physicalArmor.spirit` or `criticalDamage.physical`) and whose `message` describes the problem; the draft SHALL stay unchanged. Reading a job SHALL return every weight as a number, 0 for a stat the content leaves out, and writing SHALL leave out the stats whose weight is 0.

#### Scenario: Saving valid weights

- **WHEN** an editor saves a job whose `combatWeights.hit` is strength 0.3, intelligence 0, agility 0.7, spirit 0
- **THEN** the draft holds `"hit": {"strength": 0.3, "agility": 0.7}` and reading the job returns the four numbers

#### Scenario: Saving invalid weights is rejected

- **WHEN** an editor saves a job whose `physicalArmor` has a spirit weight of 0.2
- **THEN** the save is rejected with a validation error and the draft is unchanged

#### Scenario: Saving critical damage out of range is rejected

- **WHEN** an editor saves a job whose `criticalDamage.physical` is 90
- **THEN** the save is rejected with a validation error and the draft is unchanged
