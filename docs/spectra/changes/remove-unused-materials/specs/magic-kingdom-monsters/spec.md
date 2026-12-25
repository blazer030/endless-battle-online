## MODIFIED Requirements

### Requirement: Place drop tables of the magic kingdom carry the old drops that are not equipment

Each of places 2, 8, 12 and 15 SHALL keep its region egg entry first in its `drops` and SHALL add one entry for every item that is not equipment (capability `equipment-drops`) that the removed ordinary monsters of that place dropped (the five monsters whose drops went to the rare monsters excepted), so that no such item loses its only drop source. An item that the official content no longer holds (capability `unused-materials`) SHALL have no entry; removing it SHALL NOT change the other entries. The entries SHALL follow the order of those monsters in `monsters.json` before this change and of each monster's own drops, an item appearing once at its first position. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was.

#### Scenario: Shape of the place drop tables

- **WHEN** the official content is loaded
- **THEN** the `drops` of each of places 2, 8, 12 and 15 start with the place's own region egg followed by at least one other entry, no item appears twice in a place's drops and no entry is equipment

#### Scenario: The ordinary monsters drop nothing themselves

- **GIVEN** the player wins against `monster-1044` 燈影蝙蝠 in place 2
- **WHEN** the drops are rolled
- **THEN** only the entries of that place's drop table are rolled
