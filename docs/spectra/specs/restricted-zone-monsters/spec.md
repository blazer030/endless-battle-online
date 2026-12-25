# restricted-zone-monsters Specification

## Purpose

The redesigned monsters of the fifth and last area, 禁區 (area `restricted`: 廢棄洞窟, 日沒碉堡, 靜止之城 and 黑曜神廟): how many monsters each place has, at which levels they are met, how their monster-only skills are written, what leaves the official content with the monsters they replace and where the old drops go. It states the structure only; the roster and its values are data kept in the change's design. With it every monster of the official content is a redesigned one, and a character who finished the doom kingdom has places designed for levels 86 to 105.

## Requirements

### Requirement: Each restricted zone place has its redesigned monsters and one of them is rare

In the official content the monsters with an encounter row in places 17, 18, 19 and 20 SHALL be exactly the 38 monsters `monster-1174` to `monster-1211`: `monster-1174` to `monster-1183` in place 17, `monster-1184` to `monster-1193` in place 18, `monster-1194` to `monster-1203` in place 19 and the eight monsters `monster-1204` to `monster-1211` in place 20. None of them SHALL have an encounter row in another place, a `missionId` or a `hatchable` field. In each place exactly one monster, the last id of its range, SHALL be the rare monster: it SHALL state `rarity` `Rare` and an `encounterRate` above 0. The others SHALL have `encounterRate` 0 and SHALL NOT state `rarity`. The monsters these replace SHALL NOT be in `monsters.json`, `encounters.json` or `monster-skills.json`, so no monster of the official content has an id number below 1001. The area `restricted` SHALL keep its id, its name 禁區, its places and their order, and the places SHALL keep their names and sub-places.

#### Scenario: Monsters per place

- **WHEN** the official content is loaded
- **THEN** each of places 17, 18, 19 and 20 has encounter rows for exactly the monsters of its range and for no other monster

##### Example: monsters per place

| Place | Monsters with an encounter row | Rare monster |
| --- | --- | --- |
| 17 | `monster-1174` to `monster-1183` | `monster-1183` |
| 18 | `monster-1184` to `monster-1193` | `monster-1193` |
| 19 | `monster-1194` to `monster-1203` | `monster-1203` |
| 20 | `monster-1204` to `monster-1211` | `monster-1211` |

#### Scenario: One rare monster per place

- **WHEN** the official content is loaded
- **THEN** among the 38 monsters only the four of the example state `rarity`, each `Rare` with an `encounterRate` above 0, and the other 34 have `encounterRate` 0

#### Scenario: No original monster is left

- **WHEN** the official content is loaded
- **THEN** every record of `monsters.json` has an id number of 1001 or above and is named by at least one row of `encounters.json`, and every row of `encounters.json` and `monster-skills.json` names a monster of `monsters.json`

---
### Requirement: Restricted zone monsters are met at levels 37 to 44

Each of places 17, 18, 19 and 20 SHALL cover five levels starting at its base level: 37 for place 17, 38 for place 18, 39 for place 19 and 40 for place 20, so neighbouring places share four levels and the first place starts two levels above the base of the last place of the doom kingdom. Every encounter row of sub-place k (1 to 4) of places 17, 18 and 19 SHALL have `minimumLevel` base + k − 1 and `maximumLevel` base + k, so neighbouring sub-places share one level; a monster SHALL have one row for each sub-place it appears in, and every sub-place SHALL have at least three monsters. Place 20 has no sub-places: each of its monsters SHALL have exactly one row, without a sub-place, with `minimumLevel` 40 and `maximumLevel` 44. The `recommended` levels SHALL be 86 to 90 for place 17, 91 to 95 for place 18, 96 to 100 for place 19 and 101 to 105 for place 20: they are the levels of the character and SHALL NOT be derived from the levels of the monsters. The monster records SHALL hold the values of level 1, as the `monster-levels` and `monster-baseline` capabilities define.

#### Scenario: Levels per sub-place

- **WHEN** the official content is loaded
- **THEN** every encounter row of the four places has the levels of the example, every sub-place of places 17, 18 and 19 has at least three rows, every monster of place 20 has one row without a sub-place, and the places have the recommended levels shown

##### Example: levels

| Place | Recommended | Sub-place 1 | Sub-place 2 | Sub-place 3 | Sub-place 4 | Rows without a sub-place |
| --- | --- | --- | --- | --- | --- | --- |
| 17 | 86 to 90 | 37 to 38 | 38 to 39 | 39 to 40 | 40 to 41 | none |
| 18 | 91 to 95 | 38 to 39 | 39 to 40 | 40 to 41 | 41 to 42 | none |
| 19 | 96 to 100 | 39 to 40 | 40 to 41 | 41 to 42 | 42 to 43 | none |
| 20 | 101 to 105 | none | none | none | none | 40 to 44 |

#### Scenario: A monster is met inside the levels of its sub-place

- **GIVEN** a character adventuring in place 19, sub-place 2 while the area has one star
- **WHEN** a fight starts
- **THEN** the monster is one of `monster-1194` to `monster-1203` and its level is 40 or 41

#### Scenario: A monster of the place without sub-places

- **GIVEN** a character adventuring in place 20 while the area has one star
- **WHEN** a fight starts
- **THEN** the monster is one of `monster-1204` to `monster-1211` and its level is from 40 to 44

---
### Requirement: Restricted zone monster skills are monster-only

The 23 skills `skill-1065` to `skill-1087` SHALL exist in the official `skills.json` for monsters only: no job SHALL teach them, no item SHALL carry one as its weapon skill, and their learning cost SHALL be 0 at every level. Each of them other than `skill-1077` SHALL have slot type `Active`, timing `BeforeAttack`, 8 levels, a `Chance` condition of 100 and a skill point cost at every level, and the same cooldown and cost at every level; `skill-1067` SHALL also have, at every level, a `HitPointsBelow` condition of 50. A skill of role `Attack` among them SHALL have strikes at every level and an empty `effects` list; a skill of role `Support` SHALL have effects and no strikes. `skill-1077` SHALL be the one passive skill: slot type `Passive`, one level, no condition, no cost, cooldown 0 and the single effect `ActsFirst`. Every row of `monster-skills.json` for `monster-1174` to `monster-1211` SHALL have `level` 1, a `rate` from 1 to 100 and a skill that no job teaches and whose id number is 1001 or above, so the level the monster uses follows its own level (capability `monster-levels`); every row that names `skill-1077` SHALL have `rate` 100.

#### Scenario: The active skills are written the same way

- **WHEN** the official content is loaded
- **THEN** each of `skill-1065` to `skill-1087` other than `skill-1077` is `Active` with timing `BeforeAttack` and 8 levels, every level costs 0 to learn and has a `Chance` condition of 100, a skill point cost and the cooldown of its level 1, the `Attack` ones have strikes and no effects at every level and the `Support` ones have effects and no strikes, and only `skill-1067` has another condition, `HitPointsBelow` 50 at every level

#### Scenario: The passive skill

- **WHEN** the official content is loaded
- **THEN** `skill-1077` is `Passive` with one level that has no condition, no cost, cooldown 0 and exactly the effect `ActsFirst`, and every `monster-skills.json` row that names it has `rate` 100

#### Scenario: No job or weapon uses them

- **WHEN** the official content is loaded
- **THEN** no job–skill pair and no weapon skill names a skill from `skill-1065` to `skill-1087`

#### Scenario: Rows of the restricted zone monsters

- **WHEN** the official content is loaded
- **THEN** every `monster-skills.json` row of `monster-1174` to `monster-1211` has `level` 1 and a `rate` from 1 to 100, and names a skill whose id number is 1001 or above

#### Scenario: The skill level follows the monster's level

- **GIVEN** a restricted zone monster met at level 41 whose row names a skill of 8 levels at `level` 1
- **WHEN** it casts the skill
- **THEN** the skill event carries skill level 5

---
### Requirement: Skill parts the restricted zone monsters use act for a monster caster

The skill parts SHALL allow, for a monster as the caster and without any change to the rules of the parts, the uses below, each acting as the `skill-effects` and `skill-strikes` capabilities define it for any caster. Content that lists such a skill in `monster-skills.json` SHALL load.

- A passive skill whose only effect is `ActsFirst`, listed with `rate` 100: the monster SHALL strike first in every round whatever the two agilities are, unless the character also has an `ActsFirst` in effect. The `rate` of the row makes the skill one the monster casts again each round like its other skills, so each round's events carry the cast, and a round in which the monster is silenced — or in which the cast fails its roll because an effect lowered the monster's cast chance — SHALL fall back to the roll on the two agilities.
- A `HitPointsBelow` condition beside the `Chance` condition: the monster SHALL cast the skill only while its hit points are below that share of its maximum.
- A `Reflect` effect: while it lasts, every hit of the character that lands on the monster SHALL be followed by reflected damage on the character.
- A `Cleanse` effect without a target: it SHALL remove that many reductions or lasting damages the character put on the monster.
- A strike of source `BothDamage`, and a strike with a `TrueDamageShare` modifier.

#### Scenario: A monster with the passive strikes first

- **GIVEN** content built by the test with a monster of agility 1 whose `monster-skills.json` row names, at `rate` 100, a passive skill whose only effect is `ActsFirst`, and a character of agility 1000 without `ActsFirst`
- **WHEN** a fight of several rounds is resolved
- **THEN** the content loads, and in every round the monster's attack comes before the character's

#### Scenario: Silence takes the passive away

- **GIVEN** the same monster and character, and the character silences the monster for a round
- **WHEN** that round is resolved
- **THEN** the monster does not cast the passive and the first attacker is rolled on the two agilities, so the character of agility 1000 attacks first

#### Scenario: A skill with a hit point condition waits

- **GIVEN** content built by the test with a monster whose skill has the conditions `HitPointsBelow` 50 and `Chance` 100 and raises its own physical damage
- **WHEN** the monster's turn to cast comes while it has 80% of its hit points, and again while it has 40%
- **THEN** it does not cast the skill at 80% and casts it at 40%

#### Scenario: A monster reflects damage

- **GIVEN** content built by the test with a monster whose skill has the effect `Reflect` at 30% for 2 rounds, and the monster has cast it
- **WHEN** the character's hit lands on the monster in the next round
- **THEN** a reflected damage event on the character follows that hit, and the character loses hit points to it

#### Scenario: A monster cleanses itself

- **GIVEN** content built by the test with a monster whose skill has the effect `Cleanse` with `count` 1 and no target, and the character has lowered the monster's physical armour for 3 rounds
- **WHEN** the monster casts the skill while the reduction lasts
- **THEN** the reduction is gone and the monster's physical armour is back to its own value

#### Scenario: A monster strikes with both damages and with a true share

- **GIVEN** content built by the test with a monster that has one skill with a strike of source `BothDamage` at 80% physical and 80% magic, and another with a strike of source `MagicDamage` at 140% whose modifiers hold `TrueDamageShare` 20
- **WHEN** the monster casts each skill and the strikes land
- **THEN** the first deals a physical part and a magic part, each reduced by the matching armour of the character, and 20% of the second's damage before armour is dealt without being reduced by armour

---
### Requirement: Drops of the removed restricted zone monsters stay obtainable in their place

The ordinary monsters of each restricted zone place SHALL have an empty `drops` list. The rare monster of each place SHALL carry the drops of the removed rare monster of that place that had the highest `encounterRate`, in their order and with their `dropRarity`; when several removed monsters share the highest rate, the one latest in `monsters.json` SHALL be taken. Each of places 17, 18, 19 and 20 SHALL keep its region egg as the first entry of its `drops` and SHALL add one entry for every item that the other removed monsters of that place dropped, so that no item loses its only source. An item that the official content no longer holds (capability `unused-materials`) SHALL have no entry; removing it SHALL NOT change the other entries. The entries SHALL follow the order of those monsters in `monsters.json` before the change and of each monster's own drops, an item appearing once at its first position. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was. No entry SHALL be equipment (capability `equipment-drops`).

#### Scenario: Shape of the drop tables

- **WHEN** the official content is loaded
- **THEN** the `drops` of each of places 17, 18, 19 and 20 start with the place's own region egg at `dropRarity` 112 followed by at least one other entry, no item appears twice in a place's drops, no entry is equipment, the ordinary monsters of each place have no drops and the rare monster has at least one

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
- **THEN** every item that the official content still holds and that a removed monster of places 17, 18, 19 and 20 dropped is named by the drops of the same place or of that place's rare monster, and for each place the sum of 1 ÷ `dropRarity` over its entries after the egg, divided by N, equals the average over the merged monsters of the sum of 1 ÷ `dropRarity` of their drops of those items, within rounding

---
### Requirement: Restricted zone monsters show the placeholder images until their images are imported

This change SHALL NOT add any entry for `monster-1174` to `monster-1211` to the content image manifest. Until their images are imported, the content image lookup SHALL return the monster placeholder image for each of them and the battle stage SHALL show the generic monster battle sprite, as they already do for any monster without an image.

#### Scenario: A restricted zone monster without an image

- **GIVEN** the manifest has no image for `monster-1174`
- **WHEN** the content image lookup is asked for that monster's image and for its battle sprite
- **THEN** it returns the monster placeholder image and the generic monster battle sprite

#### Scenario: The manifest is not changed

- **WHEN** this change is finished
- **THEN** `frontend/src/assets/content-manifest.json` has no entry whose key is one of `monster-1174` to `monster-1211`
