# unused-materials Specification

## Purpose

The official content carries no Material item that nothing uses: the 113 unused materials removed on 2026-12-25 are gone from the items, from every drop table and recipe, and from stored bags.

## Requirements

### Requirement: The official content holds none of the removed unused materials

The official `items.json` SHALL NOT hold any of the 113 Material items that had no use when they were removed on 2026-12-25 — no recipe took them as a material and no rule read them: `item-369`, `item-401`, `item-405`, `item-407`, `item-413`, `item-415`, `item-418` to `item-420`, `item-422` to `item-424`, `item-426` to `item-431`, `item-434` to `item-436`, `item-440`, `item-442` to `item-445`, `item-447`, `item-450`, `item-452`, `item-463` to `item-475`, `item-477`, `item-479`, `item-480`, `item-485`, `item-492`, `item-495`, `item-496`, `item-498`, `item-503` to `item-505`, `item-509`, `item-510`, `item-514`, `item-518` to `item-522`, `item-529` to `item-531`, `item-535`, `item-545`, `item-563`, `item-566`, `item-1281`, `item-1283`, `item-1290`, `item-1294`, `item-1302`, `item-1334`, `item-1836`, `item-1842` to `item-1849`, `item-1855`, `item-1859`, `item-1860`, `item-2223`, `item-2225`, `item-2226`, `item-2228`, `item-2231`, `item-2264`, `item-3258` to `item-3265`, `item-3267`, `item-3293` to `item-3301`, `item-3303`, `item-3304`, `item-3306`. The three former proficiency books `item-1855`, `item-1859` and `item-1860` are among them. Every other item SHALL keep its id, name, category and values.

#### Scenario: The removed ids are not items

- **WHEN** the official content is loaded
- **THEN** loading succeeds and none of the 113 ids is an item

##### Example: removed and kept

| Item | In the content |
| --- | --- |
| `item-401` 泡泡龍的戲服 | no |
| `item-463` 風之詩集 | no |
| `item-1855` 魔導心得書LV1 | no |
| `item-3306` 證明勳章 | no |
| `item-476` 瀧之詩集 (a recipe takes it) | yes |
| `item-204` 錢包 | yes |
| `item-399` 木材 | yes |
| `item-2229` 翡翠 | yes |

---
### Requirement: Nothing in the official content names a removed material

No `drops` entry of a place or a monster, no recipe result or recipe material and no honour exchange in the official content SHALL name one of the removed materials. A drop entry that named one SHALL be removed and every other entry of the same `drops` list SHALL keep its position among the remaining entries and its `dropRarity`. The three recipes whose result was a removed material — `recipe-163` 聖者之車, `recipe-171` 翡翠小瓶 and `recipe-173` 光之粉 — SHALL be removed; every other recipe, `recipe-172` 顯影溶劑 included, SHALL stay as it was.

#### Scenario: Every reference resolves

- **WHEN** the official content is loaded
- **THEN** every item id named by a place's drops, a monster's drops, a recipe and an honour exchange is an item of the content

#### Scenario: The other entries of a drop table are untouched

- **GIVEN** a place whose drops were the egg, item A at `dropRarity` 1440, a removed material at 9360 and item B at 6720
- **WHEN** the removed material's entry is taken out
- **THEN** the drops are the egg, item A at 1440 and item B at 6720

#### Scenario: The recipes of the removed results are gone

- **WHEN** the official content is loaded
- **THEN** it has no `recipe-163`, `recipe-171` or `recipe-173`, and it has `recipe-172`

---
### Requirement: A save that holds a removed material loses it

A migration SHALL delete every stored bag row whose item is one of the removed materials, without giving anything in exchange. Rows of other items SHALL NOT change.

#### Scenario: Stored rows are deleted

- **GIVEN** a character whose stored bag holds 3 of `item-463`, 2 of `item-1859` and 5 of `item-399`
- **WHEN** the migration runs
- **THEN** the stored bag holds only the 5 of `item-399`
