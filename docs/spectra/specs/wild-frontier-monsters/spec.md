# wild-frontier-monsters Specification

## Purpose

The redesigned monsters of the third area, renamed 蠻荒邊境 (area `jungle`: 迷霧森林, 無淵洞窟, 冷峰寒地 and 星落河谷): the names of the area and its fourth place, how many monsters each place has, at which levels they are met, how their monster-only skills are written, what leaves the official content with the monsters they replace and where the old drops go. It states the structure only; the roster and its values are data kept in the change's design, so that a character who finished the magic kingdom has places designed for levels 41 to 60.

## Requirements

### Requirement: The third area is 蠻荒邊境 and place 9 is 星落河谷

The area `jungle` of the official `world.json` SHALL be named 蠻荒邊境 and SHALL keep its id, its places and their order. Place 9 SHALL be named 星落河谷 and its four sub-places SHALL be, in order, 流星之丘, 銀砂河灘, 三角洲 and 河源裂谷. The region egg of place 9 (`region-egg-9`) SHALL be named 星落河谷的蛋 and SHALL keep its id. The origin option 3 that the game offers at character creation SHALL be named 蠻荒邊境 and SHALL keep its number, so a character created with origin 3 before the rename shows the new name. No place id, sub-place number or area id SHALL change, and no migration SHALL be added.

#### Scenario: The origin option carries the new name

- **WHEN** the public game data is requested
- **THEN** the origin options are 1 to 4 and option 3 is named 蠻荒邊境

#### Scenario: The world carries the new names

- **WHEN** the official content is loaded
- **THEN** the area `jungle` is named 蠻荒邊境 with the places 4, 11, 16 and 9 in that order, place 9 is named 星落河谷 with the sub-places 流星之丘, 銀砂河灘, 三角洲 and 河源裂谷, and `region-egg-9` is named 星落河谷的蛋

#### Scenario: A character keeps its place through the rename

- **GIVEN** a character saved in place 9, sub-place 3 before the rename
- **WHEN** the adventure state is loaded after the rename
- **THEN** the character is in place 9, sub-place 3, now shown as 星落河谷 and 三角洲

---
### Requirement: Each wild frontier place has ten redesigned monsters and one of them is rare

In the official content the monsters with an encounter row in places 4, 11, 16 and 9 SHALL be exactly the 40 monsters `monster-1084` to `monster-1123`: `monster-1084` to `monster-1093` in place 4, `monster-1094` to `monster-1103` in place 11, `monster-1104` to `monster-1113` in place 16 and `monster-1114` to `monster-1123` in place 9. None of them SHALL have an encounter row in another place, a `missionId` or a `hatchable` field. In each place exactly one monster, the last id of its range, SHALL be the rare monster: it SHALL state `rarity` `Rare` and an `encounterRate` above 0. The other nine SHALL have `encounterRate` 0 and SHALL NOT state `rarity`. Every monster record of the official content SHALL have at least one encounter row, so the monsters these replace are no longer in `monsters.json`, `encounters.json` or `monster-skills.json`.

#### Scenario: Ten monsters per place

- **WHEN** the official content is loaded
- **THEN** each of places 4, 11, 16 and 9 has encounter rows for exactly the ten monsters of its range and for no other monster

##### Example: monsters per place

| Place | Monsters with an encounter row | Rare monster |
| --- | --- | --- |
| 4 | `monster-1084` to `monster-1093` | `monster-1093` |
| 11 | `monster-1094` to `monster-1103` | `monster-1103` |
| 16 | `monster-1104` to `monster-1113` | `monster-1113` |
| 9 | `monster-1114` to `monster-1123` | `monster-1123` |

#### Scenario: One rare monster per place

- **WHEN** the official content is loaded
- **THEN** among the 40 monsters only the four of the example state `rarity`, each `Rare` with an `encounterRate` above 0, and the other 36 have `encounterRate` 0

#### Scenario: No monster is left without an encounter

- **WHEN** the official content is loaded
- **THEN** every record of `monsters.json` is named by at least one row of `encounters.json`, and every row of `monster-skills.json` names a monster of `monsters.json`

---
### Requirement: Wild frontier monster skills are monster-only

The 15 skills `skill-1031` to `skill-1045` SHALL exist in the official `skills.json` for monsters only: no job SHALL teach them, no item SHALL carry one as its weapon skill, and their learning cost SHALL be 0 at every level. Each SHALL have slot type `Active`, timing `BeforeAttack`, 8 levels, a `Chance` condition of 100 and a skill point cost at every level, and the same cooldown and cost at every level. A skill of role `Attack` among them SHALL have strikes at every level and an empty `effects` list; a skill of role `Support` SHALL have effects and no strikes. Every row of `monster-skills.json` for `monster-1084` to `monster-1123` SHALL have `level` 1, a `rate` from 1 to 100 and a skill that no job teaches and whose id number is 1001 or above, so the level the monster uses follows its own level (capability `monster-levels`).

#### Scenario: The skills are written the same way

- **WHEN** the official content is loaded
- **THEN** each of `skill-1031` to `skill-1045` is `Active` with timing `BeforeAttack` and 8 levels, every level costs 0 to learn and has a `Chance` condition of 100, a skill point cost and the cooldown of its level 1, the `Attack` ones have strikes and no effects at every level and the `Support` ones have effects and no strikes

#### Scenario: No job or weapon uses them

- **WHEN** the official content is loaded
- **THEN** no job–skill pair and no weapon skill names a skill from `skill-1031` to `skill-1045`

#### Scenario: Rows of the wild frontier monsters

- **WHEN** the official content is loaded
- **THEN** every `monster-skills.json` row of `monster-1084` to `monster-1123` has `level` 1 and a `rate` from 1 to 100, and names a skill whose id number is 1001 or above

#### Scenario: The skill level follows the monster's level

- **GIVEN** a wild frontier monster met at level 31 whose row names a skill of 8 levels at `level` 1
- **WHEN** it casts the skill
- **THEN** the skill event carries skill level 4

---
### Requirement: Monster skills can drain, stun with a physical strike and strike three times

The skill parts SHALL allow the three combinations the wild frontier skills use, for a monster as the caster, without any change to the rules of the parts: a strike whose `onHit` holds a `Restore` of `HitPoints` with `percentOfDamage`, a strike of damage type `Physical` whose `onHit` holds a `Stun`, and a strike of source `PhysicalDamage` with `hits` 3. Content with a monster skill written in one of these ways SHALL load, and in a fight the parts SHALL act as they do for a character's skill.

#### Scenario: A draining strike heals the monster

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, 120%, damage type `Physical`, with `onHit` `Restore` of `HitPoints` at `percentOfDamage` 30, and the monster has lost hit points
- **WHEN** the monster casts the skill and the strike hits for 200 damage
- **THEN** the monster recovers 60 hit points, not above its maximum

#### Scenario: A draining strike that misses heals nothing

- **GIVEN** the same content
- **WHEN** the monster casts the skill and the strike misses
- **THEN** the monster recovers nothing

#### Scenario: A physical strike stuns

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, damage type `Physical`, with `onHit` `Stun` at chance 100 for 1 round
- **WHEN** the monster casts the skill and the strike hits
- **THEN** the character is stunned for 1 round

#### Scenario: Three physical hits

- **GIVEN** content built by the test with a monster whose skill has one strike of source `PhysicalDamage`, 45%, `hits` 3
- **WHEN** the monster casts the skill
- **THEN** the skill event is followed by three attack events, each computed from 45% of the monster's physical damage

---
### Requirement: Drops of the removed monsters stay obtainable in their place

The nine ordinary monsters of each wild frontier place SHALL have an empty `drops` list. The rare monster of each place SHALL carry the drops of the removed rare monster of that place that had the highest `encounterRate`, in their order and with their `dropRarity`. Each of places 4, 11, 16 and 9 SHALL keep its region egg as the first entry of its `drops` and SHALL add one entry for every item that the other removed monsters of that place dropped, so that no item loses its only source. An item that the official content no longer holds (capability `unused-materials`) SHALL have no entry; removing it SHALL NOT change the other entries. The entries SHALL follow the order of those monsters in `monsters.json` before the change and of each monster's own drops, an item appearing once at its first position. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was. No entry SHALL be equipment (capability `equipment-drops`).

#### Scenario: Shape of the drop tables

- **WHEN** the official content is loaded
- **THEN** the `drops` of each of places 4, 11, 16 and 9 start with the place's own region egg at `dropRarity` 112 followed by at least one other entry, no item appears twice in a place's drops, no entry is equipment, the nine ordinary monsters of each place have no drops and the rare monster has at least one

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
- **THEN** every item that the official content still holds and that a removed monster of places 4, 11, 16 and 9 dropped is named by the drops of the same place or of that place's rare monster, and for each place the sum of 1 ÷ `dropRarity` over its entries after the egg, divided by N, equals the average over the merged monsters of the sum of 1 ÷ `dropRarity` of their drops of those items, within rounding

---
### Requirement: Wild frontier monsters show the placeholder images until their images are imported

This change SHALL NOT add any entry for `monster-1084` to `monster-1123` to the content image manifest. Until their images are imported, the content image lookup SHALL return the monster placeholder image for each of them and the battle stage SHALL show the generic monster battle sprite, as they already do for any monster without an image.

#### Scenario: A wild frontier monster without an image

- **GIVEN** the manifest has no image for `monster-1084`
- **WHEN** the content image lookup is asked for that monster's image and for its battle sprite
- **THEN** it returns the monster placeholder image and the generic monster battle sprite

#### Scenario: The manifest is not changed

- **WHEN** this change is finished
- **THEN** `frontend/src/assets/content-manifest.json` has no entry whose key is one of `monster-1084` to `monster-1123`

---
### Requirement: Wild frontier monsters are met at levels 26 to 33

Each of places 4, 11, 16 and 9 SHALL cover five levels starting at its base level: 26 for place 4, 27 for place 11, 28 for place 16 and 29 for place 9, so neighbouring places share four levels. Every encounter row of sub-place k (1 to 4) of such a place SHALL have `minimumLevel` base + k − 1 and `maximumLevel` base + k, so neighbouring sub-places share one level. A monster SHALL have one row for each sub-place it appears in, and every sub-place SHALL have at least three monsters. The `recommended` levels SHALL be 41 to 45 for place 4, 46 to 50 for place 11, 51 to 55 for place 16 and 56 to 60 for place 9: they are the levels of the character, and SHALL NOT be derived from the levels of the monsters. The monster records SHALL hold the values of level 1, as the `monster-levels` and `monster-baseline` capabilities define.

#### Scenario: Levels per sub-place

- **WHEN** the official content is loaded
- **THEN** every encounter row of the four places has the levels of its sub-place in the example, every sub-place has at least three rows, and the places have the recommended levels shown

##### Example: levels

| Place | Recommended | Sub-place 1 | Sub-place 2 | Sub-place 3 | Sub-place 4 |
| --- | --- | --- | --- | --- | --- |
| 4 | 41 to 45 | 26 to 27 | 27 to 28 | 28 to 29 | 29 to 30 |
| 11 | 46 to 50 | 27 to 28 | 28 to 29 | 29 to 30 | 30 to 31 |
| 16 | 51 to 55 | 28 to 29 | 29 to 30 | 30 to 31 | 31 to 32 |
| 9 | 56 to 60 | 29 to 30 | 30 to 31 | 31 to 32 | 32 to 33 |

#### Scenario: A monster is met inside the levels of its sub-place

- **GIVEN** a character adventuring in place 16, sub-place 2 while the area has one star
- **WHEN** a fight starts
- **THEN** the monster is one of `monster-1104` to `monster-1113` and its level is 29 or 30
