## MODIFIED Requirements

### Requirement: Drops of the removed doom kingdom monsters stay obtainable in their place

The nine ordinary monsters of each doom kingdom place SHALL have an empty `drops` list. The rare monster of each place SHALL carry the drops of the removed rare monster of that place that had the highest `encounterRate`, in their order and with their `dropRarity`; when two removed monsters share the highest rate, the one later in `monsters.json` SHALL be taken. Each of places 10, 5, 6, 14 and 21 SHALL keep its region egg as the first entry of its `drops` and SHALL add one entry for every item that the other removed monsters of that place dropped, so that no item loses its only source. An item that the official content no longer holds (capability `unused-materials`) SHALL have no entry; removing it SHALL NOT change the other entries. The entries SHALL follow the order of those monsters in `monsters.json` before the change and of each monster's own drops, an item appearing once at its first position. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was. No entry SHALL be equipment (capability `equipment-drops`).

#### Scenario: Shape of the drop tables

- **WHEN** the official content is loaded
- **THEN** the `drops` of each of places 10, 5, 6, 14 and 21 start with the place's own region egg at `dropRarity` 112 followed by at least one other entry, no item appears twice in a place's drops, no entry is equipment, the nine ordinary monsters of each place have no drops and the rare monster has at least one

#### Scenario: Merged drop rarity

##### Example: three removed monsters, one item dropped by two of them

| Monster | Drop of the item | 1 ÷ dropRarity |
| --- | --- | --- |
| A | `dropRarity` 500 | 0.002 |
| B | `dropRarity` 1000 | 0.001 |
| C | none | 0 |

- **WHEN** the three monsters are merged into the place's drops
- **THEN** the item has one entry with `dropRarity` 3 ÷ 0.003 = 1000

#### Scenario: Nothing the removed monsters dropped is lost

- **WHEN** the content before the change and the content after it are compared
- **THEN** every item that the official content still holds and that a removed monster of places 10, 5, 6, 14 and 21 dropped is named by the drops of the same place or of that place's rare monster, and for each place the sum of 1 ÷ `dropRarity` over its entries after the egg, divided by N, equals the average over the merged monsters of the sum of 1 ÷ `dropRarity` of their drops of those items, within rounding
