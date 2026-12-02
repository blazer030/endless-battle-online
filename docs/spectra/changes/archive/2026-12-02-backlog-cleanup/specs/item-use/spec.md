## Purpose

Players use consumable items from the bag: boxes that grant items, potions and capsules that change the character, and elixirs. This capability defines the rules that keep item use fair: a use that changes the character settles the adventure first, and a box that grants random items is checked before it is opened.

## ADDED Requirements

### Requirement: A stone box is checked before it is opened

Before rolling a stone box, the use SHALL compute the worst case of new bag slots the box can need: among all stones a box can grant (stones with a box class of 1 or more), count those that cannot be stacked onto an existing stone entry below the stack limit of 99; the worst case is the smaller of that count and the number of stones the box grants. When the stone category's free slots are fewer than the worst case, the use SHALL be rejected with 400 and reason `BAG_FULL`, SHALL NOT draw any random number, and SHALL NOT consume the box. Otherwise the box SHALL be opened and every granted stone SHALL fit.

#### Scenario: Full stone category rejects before rolling

- **WHEN** a player whose stone category is full uses a stone box
- **THEN** the response is 400 with reason `BAG_FULL`, the box quantity is unchanged and the random source was not used

#### Scenario: Retrying after a rejection does not pick the result

- **WHEN** a player is rejected opening a stone box, frees one stone slot and opens it again
- **THEN** the stone granted is the one the first draw of the random source picks, the same as if no rejection had happened

##### Example: Worst case per box

| Stone slots (capacity 15) | Box | Stones granted | Result |
| --- | --- | --- | --- |
| 15 used, each a different stone with quantity 5 | `stone-box` | 1 | rejected, `BAG_FULL` |
| 14 used | `stone-box` | 1 | opened |
| 14 used | `large-stone-box` | 2 | rejected, `BAG_FULL` |
| 13 used | `large-stone-box` | 2 | opened |

### Requirement: Character-changing items settle the adventure first

Using an experience capsule or a stat potion SHALL first settle the elapsed adventure time with the character as it was before the use, and SHALL then apply the item to the settled character, the same as an elixir. Battles that started before the use SHALL NOT be settled with the experience, level or stats the item gives.

#### Scenario: Capsule after unsettled battles

- **WHEN** a level 10 character with 60 seconds of unsettled battles uses an experience capsule that levels it up to 11
- **THEN** those 60 seconds are settled as level 10, and the capsule's experience is added after them

#### Scenario: Stat potion after unsettled battles

- **WHEN** a character with unsettled battles uses a strength potion
- **THEN** the unsettled battles are settled with the strength before the potion
