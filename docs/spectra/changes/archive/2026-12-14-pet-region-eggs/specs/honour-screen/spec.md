## MODIFIED Requirements

### Requirement: Exchange sheet

Clicking a tag SHALL open a parchment sheet with the reward's picture with `×N`, its name, `<category>・綁定` or the category alone, the effect for consumables and keys, the stat bonus, the equipment requirements coloured green when met and red when not (colour only, the exchange is not blocked), `孔 n・精鍊上限 +n` for equipment, and for a mercenary the fights, money, drop and experience percents and death cost. The bottom of the sheet SHALL stay fixed and show, for each medal in the cost, `持有 N／需要 M` with a short N in red, and the red seal `兌換`. The seal SHALL be disabled with `勳章不足` beside it when the exchange is not affordable, and with `僱用中：<name>` for a mercenary while a contract exists. Closing the sheet or clicking another tag SHALL replace or close it.

#### Scenario: Equipment with an unmet requirement

- **WHEN** the player with base strength 300 opens 刺心者 on the continent rack
- **THEN** the sheet shows `武器・綁定`, the requirement `力量 435` in red, `孔 2・精鍊上限 +4`, and `持有 14／需要 9`

#### Scenario: Effects of consumables and keys

- **WHEN** the player opens 90000HP回復劑 or 靜止鑰匙
- **THEN** the effect reads a HP recovery of 90,000 for the potion and entry to 靜止之城 for 24 小時 for the key

##### Example: effect text

| Item kind | Effect |
| --- | --- |
| Supply with supply HP 90000 | 補給欄自動使用：HP 回復 90,000 |
| Key to 靜止之城 for 86400 seconds | 開啟「靜止之城」24 小時 |
| Elixir attack ×1.05 for 7200 seconds | 物理傷害 ×1.05，2 小時 |
| Stone box with amount 1 | 打開隨機獲得魔石 ×1 |
| Refine box with amount 1 | 打開隨機獲得精鍊石 ×1 |

#### Scenario: No capture item or pet egg on the racks

- **WHEN** the player opens every rack of the honour hall with the official content
- **THEN** no tag offers 魔法捕捉器 or 寵物蛋
