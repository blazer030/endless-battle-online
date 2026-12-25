## MODIFIED Requirements

### Requirement: Place drop tables carry the old drops

Each of places 1, 3, 7 and 13 SHALL keep its region egg entry first in its `drops` and SHALL add one entry for every item that is not equipment (capability `equipment-drops`) that the removed ordinary monsters of that place dropped (the four monsters whose drops went to the rare monsters excepted), so that no such item loses its only drop source. An item that the official content no longer holds (capability `unused-materials`) SHALL have no entry; removing it SHALL NOT change the other entries. The entries SHALL follow the order of those monsters in `monsters.json` before this change and of each monster's own drops, an item appearing once at its first position; the entries for equipment that these tables held before the `equipment-drops` capability SHALL NOT be in them, and the remaining entries SHALL keep their order and `dropRarity`. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was.

#### Scenario: Shape of the place drop tables

- **WHEN** the official content is loaded
- **THEN** the `drops` of each of places 1, 3, 7 and 13 start with the place's own region egg followed by at least one other entry, no item appears twice in a place's drops and no entry is equipment

#### Scenario: The ordinary monsters drop nothing themselves

- **GIVEN** the player wins against `monster-1001` 香茅史萊姆 in place 1
- **WHEN** the drops are rolled
- **THEN** only the entries of that place's drop table are rolled
