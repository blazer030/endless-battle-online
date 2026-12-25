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
| `monster-349` 蝸牛巨獸 | `item-645` 能源魔石LV1: 200, and four equipment drops (`item-1345`, `item-859`, `item-1039`, `item-1796`) | `item-645` 能源魔石LV1: 200 |
| `monster-370` 凝滯國王 | three equipment drops | none |
| `monster-375` 月光皇族 | `item-1231` 魂殺魔石LV1: 220, `item-344` 鑽石: 770, `item-1860` 獸師心得書LV1: 650, and one equipment drop | `item-1231` 魂殺魔石LV1: 220, `item-344` 鑽石: 770, `item-1860` 獸師心得書LV1: 650 |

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
