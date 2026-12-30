## MODIFIED Requirements

### Requirement: Synthesizing from a recipe

`POST /api/forge/synthesize` with `recipeId` and `attempts` SHALL attempt the recipe `attempts` times; `recipeId` SHALL be the id of a recipe of the content or of a refine stone recipe. An unknown recipe SHALL be answered with 404 and reason `RECIPE_UNKNOWN`. The checks SHALL report only the first failing reason, in this order: `MISSION_INCOMPLETE`, `INVALID_QUANTITY` (`attempts` below 1), `MISSING_MATERIALS` (the bag, excluding equipped and locked items, has fewer than each material's quantity × `attempts`), `NOT_ENOUGH_MONEY` (money below the recipe's cost × `attempts`), `BAG_FULL` (the result category has no room for the result quantity × `attempts` after the materials are taken). Money and room SHALL be checked as if every attempt succeeds.

Each attempt SHALL succeed when an integer roll from 1 to 100 is at most the recipe's success rate. The materials SHALL be taken for every attempt, from unlocked bag entries in bag order, whether it succeeds or not; the recipe's cost SHALL be charged only for each successful attempt; the bag SHALL gain the result quantity for each success. The cost of a recipe of the content is 1,000; the cost of a refine stone recipe is given by "Refine stone recipes". The response SHALL carry `successes`, `attempts`, `cost` and the updated inventory.

The check, the simulated deduction for capacity and the actual deduction SHALL skip exactly the same locked entries. A locked item SHALL still occupy space when testing capacity. Insufficient eligible materials SHALL cause no attempt, charge, output or deduction.

#### Scenario: Materials for every attempt, money for successes

- **WHEN** the player attempts a 70% recipe of the content needing 3 ore 3 times, and 2 attempts succeed
- **THEN** 9 ore are taken, 2,000 money is charged, the bag gains 2 results, and the response reports `successes` 2, `attempts` 3, `cost` 2000

#### Scenario: Money must cover every attempt

- **WHEN** the player has 2,500 money and attempts a recipe of the content 3 times
- **THEN** the response is 400 with reason `NOT_ENOUGH_MONEY` and nothing is taken

#### Scenario: Merging through a refine stone recipe

- **GIVEN** the bag holds 5 `white-1` and the player has 0 money
- **WHEN** the player synthesizes `stone-merge-white-2` with `attempts` 2
- **THEN** the bag has 1 `white-1` and 2 `white-2`, and the response reports `successes` 2, `attempts` 2, `cost` 0

#### Scenario: A failed combination loses the materials

- **GIVEN** the bag holds 1 `white-2` and 1 `yellow-2`, the player has 500 money, and the roll is above 90
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 1
- **THEN** both stones are taken, the bag gains nothing, no money is charged, and the response reports `successes` 0, `attempts` 1, `cost` 0

#### Scenario: A successful combination charges by level

- **GIVEN** the bag holds 1 `white-2` and 1 `yellow-2`, the player has 500 money, and the roll is at most 90
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 1
- **THEN** both stones are taken, the bag gains 1 `sun-2`, the player has 300 money, and the response reports `successes` 1, `cost` 200

#### Scenario: Money for a combination must cover every attempt

- **GIVEN** the bag holds 2 `white-2` and 2 `yellow-2` and the player has 300 money
- **WHEN** the player synthesizes `stone-combine-sun-2` with `attempts` 2
- **THEN** the response is 400 with reason `NOT_ENOUGH_MONEY` and nothing is taken

#### Scenario: Failed rolls cannot consume the protected copy

- **GIVEN** the first matching bag sword is locked and the second is unlocked
- **WHEN** a recipe consumes one sword and the roll fails
- **THEN** only the unlocked sword is taken and no equipment lock changes

#### Scenario: A protected item still occupies space

- **GIVEN** the weapon category is full including a locked sword
- **WHEN** the player attempts to make a weapon with otherwise sufficient non-weapon materials
- **THEN** the request fails with `BAG_FULL` and nothing is taken

#### Scenario: Check totals before any rolls

- **WHEN** the player attempts a recipe twice with one unlocked and one locked sword for a cost of one sword per attempt
- **THEN** the response is `MISSING_MATERIALS` and both swords and the money are unchanged
