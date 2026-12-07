## MODIFIED Requirements

### Requirement: Abilities page

The abilities page SHALL show, in order:

- **能力**: the four base stats (力量, 智力, 敏捷, 精神) in two columns, each as its effective value (base value plus equipment bonus). The equipment bonus SHALL NOT be shown separately.
- **戰鬥數值**: six values in three columns and two rows — 物理傷害, 魔法傷害 and 命中 in the first row, 物理護甲, 魔法護甲 and 迴避 in the second. 物理傷害 and 魔法傷害 SHALL show the maximums from the character response, numbers with thousands separators. HP 上限 and SP 上限 SHALL NOT be listed here.
- **密藥與住宿**: the active lodging and elixirs, in the same order, names, effect lines and remaining-time format as the town's bonus list. Each remaining time counts down every second and is marked red when less than 10 minutes remain. When nothing is active, the section shows `沒有生效中的密藥或住宿`. When a bonus's end time passes, it disappears without a new request.
- **Sign-out row**: the account's username and a "登出" button.

#### Scenario: Stat with an equipment bonus

- **WHEN** the base strength is 412 and the effective strength is 430
- **THEN** the 力量 row shows `430` and no `+18`

#### Scenario: Battle values of a physical job

- **WHEN** the character response's stats have physical damage 1128, magic damage 0, physical armor 864, magic armor 302, hit 342 and evasion 256
- **THEN** the section shows 物理傷害 `1,128`, 魔法傷害 `0`, 命中 `342`, 物理護甲 `864`, 魔法護甲 `302` and 迴避 `256`, and no HP 上限 or SP 上限

#### Scenario: Bonus list

- **WHEN** the character has an active lodging and an Attack elixir
- **THEN** the lodging row is first, then the elixir row, each with the town's remaining-time text

#### Scenario: Nothing active

- **WHEN** no lodging and no elixir is active
- **THEN** the section shows `沒有生效中的密藥或住宿`
