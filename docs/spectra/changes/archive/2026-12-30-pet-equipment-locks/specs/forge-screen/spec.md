## MODIFIED Requirements

### Requirement: Recipe lists

The synthesis list SHALL have six tabs; the first five group the recipes of the recipe list by the result item's category and the last lists the refine stone recipes:

| Tab | Result categories |
| --- | --- |
| 魔石 | Stone |
| 武器 | Weapon |
| 防具 | Head, Body, Hand, Foot |
| 飾品 | Accessory |
| 其他 | every other category |
| 精鍊石 | (the refine stone recipes) |

Opening the list SHALL select 魔石. A tab SHALL list its recipes in the order the API gives them. Each row SHALL show the result's picture and name (followed by ` ×q` when the result quantity is above 1), the result's stats as stat tags (an equipment's bonus, a magic stone's effect, a refine stone's ranges), each material as `name owned/needed` (red when owned is below needed), and the success rate at the right (red when below 50). A row SHALL carry the tag `可以做 N` when N is above 0, where N is the make count: the smallest of ⌊owned / needed⌋ over the materials (adding up a material listed more than once, counting only unlocked entries in the bag) and, when the recipe's cost per attempt is above 0, ⌊money / cost per attempt⌋. A recipe whose required mission is not completed SHALL be dimmed, SHALL show `需完成「mission title」` and SHALL NOT show the make count. Every row SHALL open its recipe page when pressed. A tab with no recipe SHALL show `沒有配方`.

The 精鍊石 tab SHALL show a level row with the levels 1 to 10 under the tabs and SHALL list the refine stone recipes whose result is of the selected level. Selecting the tab SHALL select the lowest level that has a recipe with a make count above 0, or level 1 when there is none. In the row of a recipe that combines stones of several kinds, the material names SHALL be written without their trailing `精鍊石LV<n>`.

#### Scenario: The armour tab groups four categories

- **WHEN** the player selects the 防具 tab with recipes for 1 helmet, 1 coat, a pair of gloves and a pair of boots
- **THEN** the list shows the recipes whose results are head, body, hand or foot items, in the API's order

#### Scenario: Make count of a row

- **WHEN** the player has 2,500 money and 9 of the 3 ore a recipe costing 1,000 per attempt needs
- **THEN** the recipe's row shows `可以做 2` and the ore as `9/3`

#### Scenario: A free recipe is not limited by money

- **WHEN** the player has 0 money and 5 白精鍊石LV1, and a recipe makes 白精鍊石LV2 from 2 白精鍊石LV1 at no cost
- **THEN** that recipe's row shows `可以做 2`

#### Scenario: A short material

- **WHEN** a recipe needs 1 fang and the bag has none
- **THEN** the row shows the fang as `0/1` in red and no `可以做` tag

#### Scenario: A locked recipe shows its mission

- **WHEN** the player has not completed "玉鋼之力" and selects the 武器 tab
- **THEN** the recipes requiring it are dimmed with `需完成「玉鋼之力」` and no make count, and pressing one opens its recipe page

#### Scenario: Refine stone recipes by level

- **GIVEN** refine stone recipes for level 1 (`stone-combine-sun-1`) and level 2 (`stone-merge-white-2`, `stone-merge-yellow-2`, `stone-merge-sun-2`, `stone-combine-sun-2`), and a bag holding only 2 白精鍊石LV1
- **WHEN** the player selects the 精鍊石 tab
- **THEN** the level row has level 2 selected, the list shows the four level 2 recipes in that order, and the row of `stone-merge-white-2` shows `可以做 1`

#### Scenario: Nothing can be made

- **WHEN** the player selects the 精鍊石 tab with no refine stone in the bag
- **THEN** the level row has level 1 selected

#### Scenario: Short names in a combination row

- **WHEN** the level 2 list shows the recipe making 白陽精鍊石LV2 from 白精鍊石LV2 and 黃精鍊石LV2
- **THEN** its materials read `白 0/1` and `黃 0/1`

#### Scenario: The list counts only usable equipment

- **WHEN** a recipe requires one sword and the player has enough money and materials for two attempts except one of the two swords is locked
- **THEN** the sword shows 1/1 and the recipe shows `可以做 1`

### Requirement: Recipe page

Pressing a recipe SHALL open its recipe page: the result pinned at the top (not pressable) with its name (followed by ` ×q` when the result quantity is above 1), its success rate and its details, and below it the heading `材料` with one row for each material.

The result's details SHALL be: for equipment, every stat of its bonus as a stat tag with a signed value (`+21`, `-3`; negative values included), `N 孔`, `精鍊上限 +N`, and its requirements as `需要` followed by requirement tags, a requirement the character does not meet in red; for a magic stone, the effect it gives when socketed; for a refine stone, its stat ranges; for every other result, nothing.

Each material SHALL show its picture, its name and, at the right, `owned/needed`, where needed is the recipe's quantity for one attempt and owned counts only unlocked bag entries, red when owned is below needed. Under the name the material's sources SHALL be listed (see "Sources of materials and refine stones").

The bottom of the panel SHALL hold a bar that does not scroll, with the button `合成` and, at its left, one of: `需完成「mission title」` for a locked recipe; otherwise `材料不足` when a material is short; otherwise `金錢不足` when the money is below the cost per attempt; otherwise `可以做 N 次`. The button SHALL be enabled only when the bar reads `可以做 N 次`; pressing it SHALL open the synthesis confirmation.

#### Scenario: Details of an equipment result

- **WHEN** the player opens the recipe of a weapon with physical attack 21, a strength requirement of 19, 1 hole and refine maximum 3, and the character's strength is 12
- **THEN** the pinned result shows `物理攻擊 +21`, `1 孔`, `精鍊上限 +3` and `需要` with the strength requirement 19 in red

#### Scenario: Materials of one attempt

- **WHEN** the player opens a recipe needing 3 ore with 9 ore in the bag and 2,500 money, costing 1,000 per attempt
- **THEN** the ore reads `9/3`, the bar reads `可以做 2 次` and `合成` is enabled

#### Scenario: Not enough money

- **WHEN** the player opens that recipe with 9 ore and 400 money
- **THEN** the bar reads `金錢不足` and `合成` is disabled

#### Scenario: A short material comes before money

- **WHEN** the player opens that recipe with 1 ore and 400 money
- **THEN** the ore reads `1/3` in red, the bar reads `材料不足` and `合成` is disabled

#### Scenario: A locked recipe

- **WHEN** the player opens a recipe whose required mission "玉鋼之力" is not completed
- **THEN** the bar reads `需完成「玉鋼之力」` and `合成` is disabled

#### Scenario: The page matches the material check

- **GIVEN** all other conditions for one attempt are met
- **WHEN** the only sword for a recipe is locked
- **THEN** the material shows 0/1, the bar reads `材料不足` and `合成` is disabled
