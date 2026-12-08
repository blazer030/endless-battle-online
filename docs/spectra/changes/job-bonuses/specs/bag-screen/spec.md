## ADDED Requirements

### Requirement: Previews follow job bonuses and inactive equipment

The stats panel's current values and previews SHALL be computed with the inventory's `jobBonuses` and the active state of every equipped item, with the same rules as the server (the `job-bonuses` capability): a preview SHALL recompute which equipped items are active after the swap or the removal, so that an item which becomes inactive or active again because of the previewed change is reflected in the previewed values. The 裝備 action SHALL be disabled when the item would be inactive after being placed in its slot. With no details open, every value SHALL equal the character response's stats.

#### Scenario: Preview shows the loss from an item that would become inactive

- **GIVEN** a character with own agility 48 wearing an active ring with agility 5 and active boots with physical armor 20 that require agility 50
- **WHEN** the player opens the ring's details
- **THEN** the unequip preview shows agility 48 with ▼ and 物理 護甲 0 with ▼

##### Example: job bonus in the preview

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 40 and nothing equipped, and an unequipped sword with strength 2
- **WHEN** the player opens the sword's details
- **THEN** strength shows ▲ 46 (44 before)

##### Example: the equip action follows the adjusted stat

- **GIVEN** `jobBonuses` with strength +10%, a character with own strength 46, and an unequipped axe that requires strength 50
- **WHEN** the player opens the axe's details
- **THEN** the 裝備 action is enabled
