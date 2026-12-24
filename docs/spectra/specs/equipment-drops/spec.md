# equipment-drops Specification

## Purpose

The rule that monsters and places of the official content do not drop equipment. It exists because equipment and where it comes from are being redesigned; until new sources are decided, no fight gives equipment.

## Requirements

### Requirement: The official content drops no equipment

No monster's `drops` and no place's `drops` in the official content SHALL name an item whose category is `Weapon`, `Body`, `Hand`, `Foot`, `Head` or `Accessory`. This SHALL hold for every monster, including rare monsters, mission monsters and the monsters of areas that have not been redesigned, and for every place. The drops that are not equipment SHALL keep their order and `dropRarity`, and nothing SHALL be added in place of the removed drops. This capability SHALL NOT change the item records in `items.json`, the shop, the recipes, the missions or the honour shop (the `magic-kingdom-monsters` capability removes the missions that ask for equipment left without a source), and equipment a character already owns SHALL stay as it is; no migration SHALL be added. The rule SHALL apply to the official content only: loading content whose drops name equipment SHALL still succeed, and such drops SHALL be rolled as before.

#### Scenario: No drop is equipment

- **WHEN** the official content is loaded
- **THEN** every item named by a monster's drops or a place's drops has a category other than `Weapon`, `Body`, `Hand`, `Foot`, `Head` and `Accessory`

#### Scenario: The other drops are unchanged

- **WHEN** the official content is loaded
- **THEN** the monsters below have exactly the drops shown

##### Example: monsters of areas that were not redesigned

| Monster | Drops before | Drops after |
| --- | --- | --- |
| `monster-32` 天使 | `item-315` 天使之息: 810, and four equipment drops (`item-816`, `item-1084`, `item-817`, `item-1085`) | `item-315` 天使之息: 810 |
| `monster-13` 白蛇龍 | seven equipment drops | none |
| `monster-205` 海星 | `item-389` 冰塊: 1458, `item-1257` 淵紅液體: 620, and equipment drops | `item-389` 冰塊: 1458, `item-1257` 淵紅液體: 620 |

#### Scenario: Winning gives no equipment

- **GIVEN** a character adventuring in any place of the official content
- **WHEN** the character wins fights and the drops are rolled
- **THEN** no reward event lists an equipment item

#### Scenario: Equipment already owned stays

- **GIVEN** a character whose bag holds a weapon that only a monster dropped before this change
- **WHEN** the inventory is loaded after this change
- **THEN** the weapon is still listed and can be equipped and sold as before

#### Scenario: Other content can still drop equipment

- **GIVEN** content in which a monster's drops name a weapon
- **WHEN** that content is loaded and the character wins against that monster with a roll that drops it
- **THEN** loading succeeds and the weapon is dropped
