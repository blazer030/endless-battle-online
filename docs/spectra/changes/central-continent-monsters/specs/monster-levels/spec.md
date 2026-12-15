## MODIFIED Requirements

### Requirement: Existing content keeps its strength

The official content SHALL be converted so that every monster that could be met before, other than the ordinary monsters of places 1, 3, 7 and 13 that the `central-continent-monsters` capability replaces, can be met in the same places and sub-places at level 1 with the same HP, damage, armor, stats, experience and drops, and every monster that could not be met still cannot: one row with `minimumLevel` 1 and `maximumLevel` 1 for each of its sub-places, one row per sub-place of its place when it listed none, one global row when its place was 0, and no row when its place is not in `world.json`. Its `money` SHALL be the average of the removed formula for that monster at its level before the conversion: the midpoint of each of the two rolls (whose bounds the formula truncated toward zero to integers) multiplied together and by 0.4, rounded half away from zero, and 0 when the monster's damage and magic damage add up to 0.

#### Scenario: A converted monster

- **GIVEN** the monster 魔女 (`monster-7`) that was in sub-places 2 and 4 of place 2 before the conversion
- **WHEN** the official content is loaded
- **THEN** `encounters.json` has exactly two rows for `monster-7`, in place 2, sub-places 2 and 4, levels 1 to 1, and the monster record has no `level`, `placeId` or `subPlaces`

#### Scenario: Money is the removed formula's average

- **WHEN** the `money` of every monster that came from the original data and is still in the content is compared with the removed formula's average, worked out directly from the monster's level, HP, damage and magic damage before the conversion without sampling
- **THEN** each of those monsters' `money` equals that average rounded half away from zero

#### Scenario: Fights are the same as before

- **WHEN** the same seeded adventures are run, in places other than 1, 3, 7 and 13, with the content before and after the conversion, with the random numbers the removed money formula drew taken out of the sequence
- **THEN** every fight has the same monster, outcome, rounds, experience and drops
