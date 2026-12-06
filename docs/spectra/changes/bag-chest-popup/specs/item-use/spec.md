## ADDED Requirements

### Requirement: Using an item reports the items it granted

The response of `POST /api/inventory/use` SHALL carry `obtained`, a list with one entry per distinct item the use put into the bag, in the order the items were drawn. Each entry SHALL hold `itemId`, `name`, `category` (the item's bag category) and `quantity` (how many of that item this use granted). A use that grants no items SHALL return an empty list.

#### Scenario: A stone box grants one stone

- **WHEN** a player opens a `stone-box` that draws the stone `test-fire-stone`
- **THEN** `obtained` is one entry with `itemId` `test-fire-stone`, that stone's name, `category` `Stone` and `quantity` 1

#### Scenario: A large stone box grants two stones

- **WHEN** a player opens a `large-stone-box`
- **THEN** `obtained` has two entries with different `itemId`, each with `quantity` 1, in the order drawn

#### Scenario: A use that grants nothing

- **WHEN** a player uses an experience capsule
- **THEN** `obtained` is an empty list
