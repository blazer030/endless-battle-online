## MODIFIED Requirements

### Requirement: Rare monsters of the restricted area drop their own material

The official content SHALL have four items of the category `Material`, each dropped by the rare monster of one place of the area `restricted` and by nothing else. The items SHALL be bound, SHALL NOT be sold by the shop and SHALL have price 8. Each drop SHALL have no level limit, so it can be rolled at every star. Each of the monster's star entries (capability `monster-star-settings`) SHALL name its material with the same `dropRarity`. These materials are the monsters' own materials in the sense of capability `monster-materials`.

| Material | Dropped by | Place | `dropRarity` |
| --- | --- | --- | --- |
| 零號核心 (`item-3441`) | 零號實驗體 (`monster-1183`) | 17 廢棄洞窟 | 4 |
| 守備官徽印 (`item-3442`) | 末代守備官 (`monster-1193`) | 18 日沒碉堡 | 4 |
| 停擺的秒針 (`item-3443`) | 最後一刻 (`monster-1203`) | 19 靜止之城 | 4 |
| 無名神殘片 (`item-3444`) | 無名神的半身 (`monster-1211`) | 20 黑曜神廟 | 3 |

#### Scenario: Winning against a rare monster

- **GIVEN** a character in place 17 who meets 零號實驗體
- **WHEN** the character wins and the drop of 零號核心 is rolled
- **THEN** it drops with a chance of 1 in 3, whatever star the area is fought at

#### Scenario: The chance of each drop

##### Example: denominators

| `dropRarity` | Chance |
| --- | --- |
| 4 | 1 in 3 |
| 3 | 1 in 2 |

- **WHEN** the drop of a row is rolled for a character
- **THEN** it drops with the chance of that row

#### Scenario: No other source

- **WHEN** the official content is loaded
- **THEN** each of the four materials is named by the drops of exactly one monster, by no place's drops, by no shop and by no honour exchange

---
