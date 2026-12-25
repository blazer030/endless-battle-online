# doom-kingdom-monsters Specification

## Purpose

The redesigned monsters of the fourth area, 末日王城 (area `doom`: 灼熱荒漠, 古代遺跡, 久遠戰場, 失落古船 and 血之魔域): how many monsters each place has, at which levels they are met, how their monster-only skills are written, what leaves the official content with the monsters they replace and where the old drops go. It states the structure only; the roster and its values are data kept in the change's design, so that a character who finished the wild frontier has places designed for levels 61 to 85.

## Requirements

### Requirement: Each doom kingdom place has ten redesigned monsters and one of them is rare

In the official content the monsters with an encounter row in places 10, 5, 6, 14 and 21 SHALL be exactly the 50 monsters `monster-1124` to `monster-1173`: `monster-1124` to `monster-1133` in place 10, `monster-1134` to `monster-1143` in place 5, `monster-1144` to `monster-1153` in place 6, `monster-1154` to `monster-1163` in place 14 and `monster-1164` to `monster-1173` in place 21. None of them SHALL have an encounter row in another place, a `missionId` or a `hatchable` field. In each place exactly one monster, the last id of its range, SHALL be the rare monster: it SHALL state `rarity` `Rare` and an `encounterRate` above 0. The other nine SHALL have `encounterRate` 0 and SHALL NOT state `rarity`. Every monster record of the official content SHALL have at least one encounter row, so the monsters these replace are no longer in `monsters.json`, `encounters.json` or `monster-skills.json`. The area `doom` SHALL keep its id, its name 末日王城, its places and their order, and the places SHALL keep their names and sub-places.

#### Scenario: Ten monsters per place

- **WHEN** the official content is loaded
- **THEN** each of places 10, 5, 6, 14 and 21 has encounter rows for exactly the ten monsters of its range and for no other monster

##### Example: monsters per place

| Place | Monsters with an encounter row | Rare monster |
| --- | --- | --- |
| 10 | `monster-1124` to `monster-1133` | `monster-1133` |
| 5 | `monster-1134` to `monster-1143` | `monster-1143` |
| 6 | `monster-1144` to `monster-1153` | `monster-1153` |
| 14 | `monster-1154` to `monster-1163` | `monster-1163` |
| 21 | `monster-1164` to `monster-1173` | `monster-1173` |

#### Scenario: One rare monster per place

- **WHEN** the official content is loaded
- **THEN** among the 50 monsters only the five of the example state `rarity`, each `Rare` with an `encounterRate` above 0, and the other 45 have `encounterRate` 0

#### Scenario: No monster is left without an encounter

- **WHEN** the official content is loaded
- **THEN** every record of `monsters.json` is named by at least one row of `encounters.json`, and every row of `monster-skills.json` names a monster of `monsters.json`

---
### Requirement: Doom kingdom monsters are met at levels 31 to 39

Each of places 10, 5, 6, 14 and 21 SHALL cover five levels starting at its base level: 31 for place 10, 32 for place 5, 33 for place 6, 34 for place 14 and 35 for place 21, so neighbouring places share four levels and the first place starts two levels above the base of the last place of the wild frontier. Every encounter row of sub-place k (1 to 4) of such a place SHALL have `minimumLevel` base + k − 1 and `maximumLevel` base + k, so neighbouring sub-places share one level. A monster SHALL have one row for each sub-place it appears in, and every sub-place SHALL have at least three monsters. The `recommended` levels SHALL be 61 to 65 for place 10, 66 to 70 for place 5, 71 to 75 for place 6, 76 to 80 for place 14 and 81 to 85 for place 21: they are the levels of the character, and SHALL NOT be derived from the levels of the monsters. The monster records SHALL hold the values of level 1, as the `monster-levels` and `monster-baseline` capabilities define.

#### Scenario: Levels per sub-place

- **WHEN** the official content is loaded
- **THEN** every encounter row of the five places has the levels of its sub-place in the example, every sub-place has at least three rows, and the places have the recommended levels shown

##### Example: levels

| Place | Recommended | Sub-place 1 | Sub-place 2 | Sub-place 3 | Sub-place 4 |
| --- | --- | --- | --- | --- | --- |
| 10 | 61 to 65 | 31 to 32 | 32 to 33 | 33 to 34 | 34 to 35 |
| 5 | 66 to 70 | 32 to 33 | 33 to 34 | 34 to 35 | 35 to 36 |
| 6 | 71 to 75 | 33 to 34 | 34 to 35 | 35 to 36 | 36 to 37 |
| 14 | 76 to 80 | 34 to 35 | 35 to 36 | 36 to 37 | 37 to 38 |
| 21 | 81 to 85 | 35 to 36 | 36 to 37 | 37 to 38 | 38 to 39 |

#### Scenario: A monster is met inside the levels of its sub-place

- **GIVEN** a character adventuring in place 6, sub-place 2 while the area has one star
- **WHEN** a fight starts
- **THEN** the monster is one of `monster-1144` to `monster-1153` and its level is 34 or 35

---
### Requirement: Doom kingdom monster skills are monster-only

The 19 skills `skill-1046` to `skill-1064` SHALL exist in the official `skills.json` for monsters only: no job SHALL teach them, no item SHALL carry one as its weapon skill, and their learning cost SHALL be 0 at every level. Each SHALL have slot type `Active`, timing `BeforeAttack`, 8 levels, a `Chance` condition of 100 and a skill point cost at every level, and the same cooldown and cost at every level. A skill of role `Attack` among them SHALL have strikes at every level and an empty `effects` list; a skill of role `Support` SHALL have effects and no strikes. Every row of `monster-skills.json` for `monster-1124` to `monster-1173` SHALL have `level` 1, a `rate` from 1 to 100 and a skill that no job teaches and whose id number is 1001 or above, so the level the monster uses follows its own level (capability `monster-levels`).

#### Scenario: The skills are written the same way

- **WHEN** the official content is loaded
- **THEN** each of `skill-1046` to `skill-1064` is `Active` with timing `BeforeAttack` and 8 levels, every level costs 0 to learn and has a `Chance` condition of 100, a skill point cost and the cooldown of its level 1, the `Attack` ones have strikes and no effects at every level and the `Support` ones have effects and no strikes

#### Scenario: No job or weapon uses them

- **WHEN** the official content is loaded
- **THEN** no job–skill pair and no weapon skill names a skill from `skill-1046` to `skill-1064`

#### Scenario: Rows of the doom kingdom monsters

- **WHEN** the official content is loaded
- **THEN** every `monster-skills.json` row of `monster-1124` to `monster-1173` has `level` 1 and a `rate` from 1 to 100, and names a skill whose id number is 1001 or above

#### Scenario: The skill level follows the monster's level

- **GIVEN** a doom kingdom monster met at level 31 whose row names a skill of 8 levels at `level` 1
- **WHEN** it casts the skill
- **THEN** the skill event carries skill level 4

---
### Requirement: A monster's magic strike can drain

The skill parts SHALL allow, for a monster as the caster and without any change to the rules of the parts, a strike of source `MagicDamage` and damage type `Magic` whose `onHit` holds a `Restore` of `HitPoints` with `percentOfDamage`. Content with a monster skill written this way SHALL load, and in a fight the parts SHALL act as they do for a physical strike that drains (capability `wild-frontier-monsters`).

#### Scenario: A draining magic strike heals the monster

- **GIVEN** content built by the test with a monster whose skill has one strike of source `MagicDamage`, 120%, damage type `Magic`, with `onHit` `Restore` of `HitPoints` at `percentOfDamage` 30, and the monster has lost hit points
- **WHEN** the monster casts the skill and the strike hits for 200 damage
- **THEN** the monster recovers 60 hit points, not above its maximum

#### Scenario: A resisted draining magic strike heals from the halved damage

- **GIVEN** the same content
- **WHEN** the monster casts the skill and the strike, 200 after armor, is resisted by the opponent's magic resistance and deals 100 damage
- **THEN** the monster recovers 30 hit points

---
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

---
### Requirement: Doom kingdom monsters show the placeholder images until their images are imported

This change SHALL NOT add any entry for `monster-1124` to `monster-1173` to the content image manifest. Until their images are imported, the content image lookup SHALL return the monster placeholder image for each of them and the battle stage SHALL show the generic monster battle sprite, as they already do for any monster without an image.

#### Scenario: A doom kingdom monster without an image

- **GIVEN** the manifest has no image for `monster-1124`
- **WHEN** the content image lookup is asked for that monster's image and for its battle sprite
- **THEN** it returns the monster placeholder image and the generic monster battle sprite

#### Scenario: The manifest is not changed

- **WHEN** this change is finished
- **THEN** `frontend/src/assets/content-manifest.json` has no entry whose key is one of `monster-1124` to `monster-1173`
