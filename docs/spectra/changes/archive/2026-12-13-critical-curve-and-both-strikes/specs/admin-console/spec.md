## ADDED Requirements

### Requirement: The skill form edits two-sided strikes

The strike source choice of the skill form SHALL offer `BothDamage`. Choosing it SHALL show two number inputs, one for the physical percentage and one for the magic percentage, and SHALL hide the single percentage, the damage type and the judged side; choosing another source SHALL hide the two inputs and clear their values. Saving SHALL send `physicalPercent` and `magicPercent` for such an entry and no `percent`, `damageType` or `judgedAs`.

#### Scenario: Setting a two-sided strike

- **WHEN** an editor sets a strike's source to `BothDamage`, enters 90 and 120, and saves
- **THEN** the save request carries the entry with `source` `BothDamage`, `physicalPercent` 90 and `magicPercent` 120, without `percent`, `damageType` or `judgedAs`, and reopening the skill shows the two values

#### Scenario: Switching away clears the two percentages

- **WHEN** an editor changes the source of that entry from `BothDamage` to `PhysicalDamage` and saves with percent 150 and damage type `Physical`
- **THEN** the save request carries no `physicalPercent` or `magicPercent` for the entry
