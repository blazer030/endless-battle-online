## MODIFIED Requirements

### Requirement: Exchange details in the listing

Each exchange in the honour listing SHALL carry exactly one of `item` and `mercenary` according to its kind. `item` SHALL give the reward item's category, consumable kind, stat bonus, equipment requirements, holes, refine maximum, bound flag, supply HP and SP, amount, the elixir (kind, multiplier, seconds) when it is an elixir, and the key (place name, seconds) when it is a key. Equipment requirements SHALL list only stats with a minimum above zero, each with `stat` (`strength`, `intelligence`, `agility` or `spirit`), `minimum` and `met`, where `met` SHALL compare the character's base stats without equipment bonuses, as when equipping. `mercenary` SHALL give the catalogue's fights, money, drop and experience percents and death cost. The listing SHALL also give `hiredMercenaryName`, the current contract's name, or null without a contract.

#### Scenario: Weapon requirement not met

- **WHEN** a character with base strength 300 requests the honour listing
- **THEN** honour-11 (刺心者) has category `Weapon`, holes 2, refine maximum 4, bound true, and requirements `[strength 435 met false]`

##### Example: details

| Exchange | Detail |
| --- | --- |
| honour-9 (巨石槌) | Weapon; bonus strength 5, intelligence 13, spirit 15, attack 225, defense 14, magic defense 16; requirement strength 145; holes 2; refine maximum 5; bound |
| honour-133 (90000HP回復劑 ×10) | Consumable, consumable kind Supply, supply HP 90000, no requirements |
| honour-29 (靜止鑰匙) | Key; key place 靜止之城, 86400 seconds; bound |
| honour-1 (C級傭兵) | mercenary: fights 900, money 70, drop 70, experience 100, death cost 2 |

#### Scenario: Hired mercenary name

- **WHEN** a character whose contract was renamed 葛雷 requests the honour listing
- **THEN** `hiredMercenaryName` is `葛雷`; without a contract it is null
