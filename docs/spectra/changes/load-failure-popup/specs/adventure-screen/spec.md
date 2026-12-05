## MODIFIED Requirements

### Requirement: Map and moving

Clicking the location bar SHALL open the map as a full page and request `GET /api/world`. The map SHALL have one tab per continent and one pin per place of the selected continent, opening on the continent of the current place. Clicking a pin SHALL open the place panel with the place's name, its recommended level range, and either the label "推薦", "偏難" or "偏易" from the world list, or, for a restricted place, its pass row:

| State of the restricted place | Pass row | "前往" |
| --- | --- | --- |
| The pass is valid | "通行至 HH:MM・免費進出" | enabled |
| No valid pass, keys held | "鑰匙 N 把・進入用掉 1 把" | enabled |
| The pass has expired and the character is inside, keys held | "通行證已到期・鑰匙 N 把" | enabled, also for the sub place the character is in |
| No valid pass, no key | "沒有禁區鑰匙" | disabled and reading "鎖住了" |

The panel SHALL list the place's sub places as cards; the selected sub place starts as the character's own when the panel is for the current place and the first one otherwise. Below them the panel SHALL list the monsters of the selected sub place from the world list (the place's own list when it has no sub places) under the heading "sub place・出現的怪物" (or "出現的怪物"), each with its name, "Lv" and level, and "常見" or "稀有". The monster list SHALL scroll inside the panel.

Clicking "前往" SHALL move the character to the selected place and sub place. The sub place the character is already in SHALL be marked "目前所在", with "前往" disabled and "目前在這裡" beside it, except in the expired-pass row above. After a successful move the map SHALL close, the stage SHALL show no monster until the next encounter, battles not yet played SHALL be discarded, the location bar SHALL show the new location, and a capsule "已前往 " followed by the new location SHALL show for 3 seconds. Moving SHALL use the waiting ink dots and the failure popup (see "Waiting and failures").

While the world list loads the map SHALL show no pins and the loading ink dots; when it fails the screen SHALL show the load failure popup with `關閉` (see the `action-feedback` capability, "Shared load failure popup"); behind it the map SHALL keep showing no pins, pressing `再試一次` SHALL request the world list again and pressing `關閉` SHALL close the map.

#### Scenario: Panel of the current place

- **WHEN** the character is in 中央平原・香茅綠地 and the player opens the map and clicks the 中央平原 pin
- **THEN** the panel selects 香茅綠地, marks it "目前所在", shows "目前在這裡", disables "前往" and lists that sub place's monsters under "香茅綠地・出現的怪物"

#### Scenario: Monsters follow the selected sub place

- **WHEN** the player selects another sub place card in the panel
- **THEN** the monster list and its heading change to that sub place, and "前往" is enabled

#### Scenario: Moving

- **WHEN** the player selects 綠風草地 and clicks "前往", and the move succeeds
- **THEN** the map closes, the location bar reads "中央平原・綠風草地", the stage shows no monster, and "已前往 中央平原・綠風草地" shows for 3 seconds

#### Scenario: Restricted place without a key

- **WHEN** the player opens the panel of a restricted place with no valid pass and no key
- **THEN** the pass row reads "沒有禁區鑰匙" and the button reads "鎖住了" and is disabled

#### Scenario: Re-entering after the pass expired

- **WHEN** the character is inside a restricted place whose pass has expired, holds 2 keys, and opens that place's panel
- **THEN** the pass row reads "通行證已到期・鑰匙 2 把" and "前往" is enabled for the sub place the character is in

#### Scenario: A place without sub places

- **WHEN** the player opens the panel of a place with no sub places
- **THEN** the panel shows no sub place cards and lists the place's monsters under "出現的怪物"

#### Scenario: World list fails to load

- **WHEN** `GET /api/world` fails
- **THEN** the load failure popup is shown; pressing `再試一次` requests the world list again and pressing `關閉` closes the map
