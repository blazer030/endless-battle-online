## MODIFIED Requirements

### Requirement: Bonus row and list

The town SHALL show the active lodging and elixirs as a row of badges, the lodging first and then the elixirs in the order of buff kinds (Experience, JobExperience, Attack, Magic, Defense, MagicDefense). The row SHALL be hidden when nothing is active or when loading the bonuses failed. Each badge SHALL show the remaining time as `HH:MM` (minutes rounded down, hours zero-padded) when at least one hour remains and as `MM:SS` (seconds rounded down) otherwise, and SHALL be marked as ending soon when less than 10 minutes remain. Clicking a badge SHALL open a list showing, per bonus, its name, its effect, a remaining bar of (end − now) / (end − start) and the remaining time; clicking anywhere outside the list SHALL close it. An elixir's row SHALL be named by the item last drunk, exactly as the content names it, with the effect line showing the kind name and multiplier (for example `物理傷害 ×1.05`); when that item is unknown the row SHALL be named by the kind name and multiplier and SHALL have no effect line. The lodging's row SHALL be named by the room name with the effect line showing the room's kind name and multiplier.

#### Scenario: Remaining time text

- **WHEN** remaining times are formatted
- **THEN** they follow the format and the ending-soon mark

##### Example: remaining time

| Remaining | Text | Ending soon |
| --- | --- | --- |
| 6130 s | `01:42` | no |
| 3600 s | `01:00` | no |
| 3599 s | `59:59` | no |
| 600 s | `10:00` | no |
| 599 s | `09:59` | yes |
| 30 s | `00:30` | yes |

#### Scenario: Elixir row names the item

- **WHEN** an active Attack elixir ×1.05 records item `神力秘藥LV1`
- **THEN** its list row is named `神力秘藥LV1` with the effect line `物理傷害 ×1.05`

#### Scenario: Unknown elixir item

- **WHEN** an active Defense elixir ×1.05 has no item name
- **THEN** its list row is named `物理護甲 ×1.05` and has no effect line
