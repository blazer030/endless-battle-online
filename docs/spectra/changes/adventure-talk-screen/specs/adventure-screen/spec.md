## ADDED Requirements

### Requirement: Talk steps set the adventure screen back

While the hero speaks on the adventure screen or its map — the time away, the levels gained while away, a failure, the map that cannot be read — the stage, the panel and the page under the talk SHALL be set back as on the other talk screens (capability `talk-depth-of-field`), and no control under the talk SHALL be operable. The hero's portrait SHALL be the character's current job and sex.

#### Scenario: The time away over the stage

- **WHEN** the hero reports the time away
- **THEN** the stage and the panel are set back, the fights go on being played behind, and the location bar, the gear and the seals cannot be pressed

### Requirement: Device back key on the adventure screen

The device's back key (capability `device-back-key`) SHALL do on the adventure screen what the topmost layer's own control does:

| Topmost layer | The back key |
| --- | --- |
| a talk step with options (the map that cannot be read) | `返回` |
| any other talk step | the same as a press on the dialogue box |
| the potion list | back to the settings without choosing |
| the settings page | closes it and discards the changes |
| the job list | back to the skill page |
| the skill page | back to the adventure screen |
| the place panel or the liberation panel | closes the panel |
| the map | back to the adventure screen, or to the screen that opened the map |
| the bonus list or the mission list | closes the list |
| the adventure screen itself | back to the town |

While a request that changes something (a move, a save, a change of stars, a liberation) is in flight the back key SHALL do nothing; while a page is only loading (the world list, the potions list) the back key SHALL close that page as its back button does.

#### Scenario: Back from the potion list

- **GIVEN** the potion list is open over the settings with a changed threshold
- **WHEN** the back key is pressed twice
- **THEN** the first press shows the settings with the changed threshold, and the second closes the settings without sending anything

## MODIFIED Requirements

### Requirement: Adventure screen layout

The stage is 390 wide and H high (624 to 780); t is (H − 624) / 156. One panel SHALL sit at the bottom of the stage, 8 from the left, right and bottom edges, with its top edge at H − 314 − 60 × t from the top of the stage; it SHALL hold, from top to bottom, the status box, the skill rail and the battle log, and only the battle log SHALL grow with the stage height. The stage picture SHALL fill the stage behind the panel, with the ground line 16 above the panel's top edge. The hero, the monster, the pet and the name plates SHALL be placed from the ground line upward, so a taller stage only adds sky. The back button, the location bar and the settings gear SHALL stay in the top row, and the bonus row (left) and the mission plaque (right) in the row below it. The page SHALL NOT scroll as a whole; only the battle log and the lists of the pages opened from this screen scroll inside their own areas. Sizes, colours and radii SHALL follow the Design Source of this change's design.

#### Scenario: A taller stage

- **WHEN** the stage height changes from 624 to 780
- **THEN** the panel's top edge moves from 310 to 406 from the top of the stage, so the panel is 60 taller; the status box and the skill rail keep their heights, the battle log is 60 taller, and the ground line stays 16 above the panel

### Requirement: Skill rail

Below the bars the status box SHALL show five seals for skill slots 1 to 5, slots 1–3 (active) and 4–5 (passive) separated by a divider. A filled seal SHALL show the skill's icon in the skill frame of its kind (see "Skill icons sit in rounded square frames" in the `character-screen` capability) and SHALL carry the skill's name as its accessible name; an empty seal SHALL show "空" in a square with a thin frame. While a skill event cast by the hero is being played, the seal of the slot holding that skill SHALL glow. Hovering a filled seal with a mouse, or pressing and holding it on a touch screen, SHALL show a tooltip with the skill's name, "Lv" and its level, and the skill information block of the skill's learned level (see "Skill information block" in the `character-screen` capability), shown alone; for a learned skill that no job of the skill overview lists, the block SHALL be the skill's summary sentence as its only effect line. Clicking a seal SHALL open the skill page on that slot (see "Skill slot sheet"). A seal on cooldown SHALL show it as "Seals show the cooldown of their skill" says.

#### Scenario: Seals show icons

- **WHEN** slot 1 holds 重斬, slot 2 holds 破滅一擊 and slot 5 is empty
- **THEN** the seals of slots 1 and 2 show the icons of those skills and are named "重斬" and "破滅一擊", and the seal of slot 5 reads "空"

#### Scenario: A cast makes its seal glow

- **WHEN** the hero's skill event for the skill in slot 2 is played
- **THEN** the seal of slot 2 glows and the other seals do not

#### Scenario: Tooltip shows the skill information

- **WHEN** the player hovers the seal of 重斬 at level 3
- **THEN** the tooltip shows 重斬 with "Lv 3", the first line `機率 100%`, `消耗 SP 10`, `冷卻 5 回合` and the effect line `造成 156% 物理傷害`

### Requirement: Location bar

The top of the screen SHALL show the current location as "place・sub place" (the place name alone when it has no sub place); clicking it SHALL open the map. The bar SHALL have no line about a pass or a time limit in any place. The bonus row below the bar SHALL show what the town's bonus row shows (see the `town-screen` capability); pressing it SHALL open the bonus list as a dark panel under the row, with the rows of the town's bonus list, and pressing it again SHALL close the panel. Opening the bonus list SHALL close the mission plaque's list, and the other way round, so at most one of the two is open. The settings gear at the top right SHALL open the adventure settings.

#### Scenario: The current location

- **WHEN** the character is in 中央平原・香茅綠地
- **THEN** the location bar reads "中央平原・香茅綠地" and clicking it opens the map

#### Scenario: A place that used to be restricted

- **WHEN** the character is in 廢棄洞窟
- **THEN** the location bar shows the place like any other, with no line about a pass

#### Scenario: Only one list is open

- **GIVEN** the bonus list is open
- **WHEN** the player presses the mission plaque
- **THEN** the mission list opens and the bonus list closes

### Requirement: Mission plaque

While the adventure screen is open and the character has at least one active mission, the screen SHALL show a mission plaque at the right end of the bonus row's line, under the settings gear. With no active mission the plaque SHALL NOT be shown at all. The missions come from `activeMissions` of the adventure settlement responses (see the `missions` capability); the screen SHALL NOT call the mission board API for it. Liberation missions SHALL NOT appear on the plaque.

The collapsed plaque SHALL show a scroll icon and one thin bar per active mission, in the order of `activeMissions`, each filled by the mission's progress ratio: the sum over its kill targets of min(progress, count), plus the sum over its delivery items of min(owned, quantity), plus 1 for a carried delivery pet and 1 for a met skill requirement, divided by the sum of all counts and quantities plus 1 for each of those two conditions the mission has. A mission with nothing to count has ratio 1 when `ready` and 0 otherwise. A mission whose `ready` is true SHALL have its bar in gold, and the plaque SHALL carry a red check seal while any mission is ready.

The plaque SHALL be a button. Its accessible name SHALL be "任務" followed by the number of active missions, and it SHALL expose whether the list is open. The row of active bonus timers SHALL NOT be drawn under the plaque.

#### Scenario: No active mission

- **WHEN** the settlement response has an empty `activeMissions`
- **THEN** no plaque is shown

#### Scenario: Bars follow progress

- **WHEN** `activeMissions` holds 新人入門1 with the kill target 史萊姆 3 of 5 and 草原探險 with the kill target 該死小白 10 of 10 and `ready` true
- **THEN** the plaque shows two bars, the first filled to 3/5 and the second full and gold, and the check seal is shown

##### Example: Progress ratio

| Mission | Ratio |
| --- | --- |
| kill 史萊姆 3 of 5 | 3 / 5 = 0.6 |
| kill 史萊姆 5 of 5 and deliver 蜘蛛絲 owned 2 of 10 | (5 + 2) / (5 + 10) = 7 / 15 |
| deliver 蜘蛛絲 owned 14 of 10 | min(14, 10) / 10 = 1 |
| kill 史萊姆 5 of 5 with a skill requirement that is not met | 5 / (5 + 1) = 5 / 6 |
| a delivery pet that is carried, nothing else | 1 / 1 = 1 |

### Requirement: Map and moving

Clicking the location bar SHALL open the map as a full page with the back button `冒險` and request `GET /api/world`. The map SHALL show one pin per place of the selected continent, each with the place's name and `建議 a–b` from its recommended levels, and SHALL open on the continent of the current place; the pin of the current place SHALL be marked. Pins SHALL all look alike: the map SHALL NOT show the labels 推薦, 偏難 or 偏易, a pass, a key count or a locked state. At the bottom of the map a menu panel SHALL show one tab per continent and the stars of the selected continent (see "The map shows and changes the stars of a continent"). Selecting another tab SHALL move and scale the map to that continent. The pins' positions, the map's framing and the animations SHALL follow the Design Source of this change's design.

Clicking a pin SHALL open the place panel from the bottom, in the place of the menu panel, which SHALL be hidden while the place panel is open; the panel's close button, a click on the same pin and the back key SHALL close the panel and show the menu panel again, and a click on another pin SHALL show that place instead. While the panel is open the map SHALL bring the selected pin into the part of the map the panel leaves free. The panel SHALL show the place's name and `建議 Lv a–b`, then its sub places as buttons; the selected sub place starts as the character's own when the panel is for the current place and the first one otherwise. Below them the panel SHALL list the monsters of the selected sub place from the world list (the place's own list when it has no sub places), each with its picture, its name and `Lv a–b` (`Lv a` when the two are equal), and the tag `稀有` on a rare one; a common monster SHALL carry no tag. The monster list SHALL scroll inside the panel. In debug mode each monster row SHALL keep its `模擬` control (capability `battle-simulation`).

Clicking `前往` SHALL move the character to the selected place and sub place. The sub place the character is already in SHALL be marked as the current one, and with it selected the button SHALL be disabled and read `目前在這裡`. After a successful move the map SHALL close, the stage SHALL show no monster until the next encounter, battles not yet played SHALL be discarded, the location bar SHALL show the new location, and a capsule "已前往 " followed by the new location SHALL show for 3 seconds. Moving SHALL use the waiting ink dots and the failure line of "Waiting and failures".

While the world list loads the map SHALL show no pins, no menu panel and the loading ink dots. When it fails the hero SHALL say `奇怪，地圖攤不開……` under the red first line `讀取失敗`, with the options `再試一次`, which requests the world list again, and `返回`, which closes the map; the map behind SHALL keep showing no pins.

#### Scenario: Opening a place

- **GIVEN** the map shows 魔法王國 and the character is elsewhere
- **WHEN** the player clicks the pin of 試練洞窟, whose sub places are 燈影隧道, 晶礦源地, 狹窄地道 and 地底空洞
- **THEN** the menu panel is hidden, the place panel shows `試練洞窟`, `建議 Lv 21–25`, the four sub places with 燈影隧道 selected, the monsters of 燈影隧道 with their pictures and level ranges, and an enabled `前往`

#### Scenario: Closing the place panel

- **GIVEN** the place panel of 試練洞窟 is open
- **WHEN** the player clicks the pin of 試練洞窟 again
- **THEN** the panel closes and the menu panel with the tabs and the stars is shown again

#### Scenario: No difficulty labels

- **WHEN** the map shows a continent whose places have the recommendations 推薦, 偏難 and 偏易
- **THEN** every pin looks the same and neither the pins nor the place panel read 推薦, 偏難 or 偏易

#### Scenario: A rare monster

- **GIVEN** a sub place whose monsters are a common 燈影蝙蝠 at levels 21 to 22 and a rare 晶礦守衛 at level 24
- **WHEN** its place panel shows that sub place
- **THEN** the rows read `燈影蝙蝠` `Lv 21–22` without a tag and `晶礦守衛` `Lv 24` with `稀有`

#### Scenario: Already there

- **WHEN** the place panel shows the character's own place with its own sub place selected
- **THEN** that sub place is marked as the current one and the button is disabled and reads `目前在這裡`

#### Scenario: Moving

- **WHEN** the player selects 晶礦源地 of 試練洞窟, clicks `前往` and the request succeeds
- **THEN** the map closes, the stage shows no monster, the location bar reads "試練洞窟・晶礦源地" and the capsule "已前往 試練洞窟・晶礦源地" shows for 3 seconds

#### Scenario: The world list cannot be read

- **WHEN** `GET /api/world` fails
- **THEN** the hero says `奇怪，地圖攤不開……` under `讀取失敗` with `再試一次` and `返回`, and pressing `返回` closes the map

### Requirement: The map shows and changes the stars of a continent

For the continent of the selected tab, the map SHALL show one star per entry of `stars.levels` of that area in the world list, in the menu panel at the bottom of the map, under the continent tabs, followed by `怪物 Lv +N` and `經驗 ×N` from `levelBonus` and `experienceMultiplier` of the selected star's entry; the stars SHALL change to the other continent's when another tab is selected, and SHALL be hidden with the menu panel while the place panel or the liberation panel is open and while the world list is loading. A continent with only one star SHALL show no stars and neither of the two numbers. Each star SHALL be in exactly one of four states:

| State | Which stars | Pressing it |
| --- | --- | --- |
| selected | the stars 1 to `stars.selected` | selects that number of stars; pressing the star whose number equals `stars.selected` does nothing |
| liberated | the stars above `stars.selected` up to `stars.unlocked` | selects that number of stars |
| next | the star `stars.unlocked` + 1, when the area's `liberation` is not null | opens the liberation panel (see "The map shows and completes the liberation mission of a continent") and sends no request |
| locked | every star after the next one | nothing: it SHALL NOT be a control |

The row of stars SHALL be labelled for assistive technology "星數 S，已解放到 U" with S the selected and U the liberated number; each star SHALL be labelled "N 星", followed by "，未解放" when it is next or locked, and the star whose number equals `stars.selected` SHALL be reported as pressed.

Selecting a number of stars other than the selected one SHALL send `PUT /api/world/areas/{areaId}/stars` at once, without a confirmation, with the waiting ink dots and the failure line of "Waiting and failures"; while the request is in flight and after it fails, the stars, the recommended ranges and the monster levels SHALL stay as they were. After it succeeds the map SHALL stay open, SHALL request `GET /api/world` again and SHALL show that area's stars, recommended level ranges, recommendation labels, pins and monster levels as the new response gives them; the screen SHALL NOT work out levels itself. When the character is in that continent, the change SHALL be treated as a move is in "Map and moving" and "Settling on entry and polling": battles not yet played SHALL be discarded, the stage SHALL show no monster until the next encounter, the wait SHALL follow the response's `waitSecondsLeft` and `waitEvent`, and a response to a request sent before the change SHALL be discarded when it arrives after the change succeeded. Changing the stars of another continent SHALL NOT discard battles nor change the stage. The stars' placement, the four star pictures and the animations of a change SHALL follow the Design Source of this change's design.

#### Scenario: The four states of the stars

- **GIVEN** the world list gives 中央大陸 five `levels`, `selected` 2, `unlocked` 3 and a `liberation` with `stars` 4
- **WHEN** the map shows 中央大陸
- **THEN** the row of stars is labelled "星數 2，已解放到 3", the stars 1 and 2 are selected with the second reported as pressed, the third is liberated, the fourth is the next star labelled "4 星，未解放", and the fifth is locked and is not a control

#### Scenario: Raising the stars of the current continent

- **GIVEN** the character is in 中央平原 (recommended 1 to 5) with 2 liberated stars and 1 selected star in 中央大陸, whose second star has `levelBonus` 12 and `experienceMultiplier` 1.1, and the map is open on 中央大陸
- **WHEN** the player presses the second star
- **THEN** one `PUT /api/world/areas/central/stars` with `stars` 2 is sent, and after it succeeds the map is still open, shows two stars selected with `怪物 Lv +12` and `經驗 ×1.1`, and the 中央平原 pin and panel show the recommended range 13 to 17 and its monsters 12 levels higher, as the new world list gives them

#### Scenario: Lowering the stars and pressing the selected star

- **GIVEN** 中央大陸 has 3 liberated and 3 selected stars
- **WHEN** the player presses the third star, and then the first star
- **THEN** the first press sends nothing, and the second sends one `PUT /api/world/areas/central/stars` with `stars` 1

#### Scenario: Battles not yet played are discarded

- **GIVEN** the adventure screen still has a battle of the current continent to play
- **WHEN** the player changes that continent's stars and the request succeeds
- **THEN** that battle is not played, the stage shows no monster, and the next monster shown comes from a request sent after the change

#### Scenario: Stars that are not liberated cannot be selected

- **GIVEN** a continent with five stars of which 2 are liberated
- **WHEN** the player presses the third star
- **THEN** no request is sent, the selected stars stay as they were and the liberation panel opens; the fourth and fifth stars are not controls

#### Scenario: Every star is liberated

- **WHEN** the map shows a continent with five `levels`, `unlocked` 5 and a null `liberation`
- **THEN** every star is selected or liberated and none is next or locked

#### Scenario: A continent with one star

- **WHEN** the map shows a continent whose `stars` has one level
- **THEN** the menu panel shows its tab and no stars

#### Scenario: The change fails

- **WHEN** the request to change the stars fails
- **THEN** the hero says the failure line and the map keeps showing the stars, recommended ranges and monsters it showed before

### Requirement: The map shows and completes the liberation mission of a continent

For the continent of the selected tab whose `liberation` in the world list is not null, pressing the next star SHALL open the liberation panel from the bottom, in the place of the menu panel, which SHALL be hidden while the liberation panel is open; the panel's close button, a press on the map outside it and the back key SHALL close it and show the menu panel again, and SHALL do nothing else. The panel SHALL be closed when the map opens. The panel SHALL show, from that `liberation` and the `levels` entry of its star:

- the heading `解放 N 星` with N the liberation's `stars`, and the tags `怪物 Lv +N` and `經驗 ×N` of that star;
- one line per kill target in the given order, with the monster's picture: "擊敗 " followed by `monsterName`; below it a small note with "Lv N 以上", a full-width space and `placeName` when the target has `minimumMonsterLevel` N, and `placeName` alone when it has none; and at the right "progress / count";
- one line per delivery in the given order: "交付 " followed by `itemName`, no note, and at the right "owned / quantity" with owned limited to quantity;
- the control `解放`, enabled only while the liberation's `ready` is true; while it is disabled it SHALL give no press feedback (see the `action-feedback` capability).

Numbers on the panel SHALL be written with thousands separators, and a line whose target is full SHALL be marked as reached. The panel SHALL NOT offer accepting or abandoning and SHALL show no reward and no instruction text; the missions screen SHALL NOT show liberation missions. A continent whose `liberation` is null SHALL have no next star and no panel.

While the liberation of the selected continent is `ready`, its next star SHALL be marked as ready to liberate; a tab of another continent whose liberation is `ready` SHALL be marked the same way while it is not the selected tab. No mark SHALL be shown otherwise.

Pressing `解放` SHALL send `POST /api/world/areas/{areaId}/liberation` at once, without a confirmation, with the waiting ink dots and the failure line of "Waiting and failures"; the control SHALL NOT change its look while waiting. When it fails, the panel SHALL stay open and the stars and the progress SHALL stay as they were; the failure SHALL read "目標還沒達成" for `OBJECTIVE_INCOMPLETE`, "道具不夠" for `ITEMS_MISSING` and "已經全部解放" for `STARS_ALL_LIBERATED`. After it succeeds the panel SHALL close, the map SHALL stay open, SHALL request `GET /api/world` again and SHALL show the continent's stars as the new response gives them: the liberated star becomes a liberated star, the selected stars do not change, and the star after it becomes the next star when the new `liberation` is not null. The success SHALL be shown by the animation of that star and a capsule `解放了 N 星` for 3 seconds. Completing SHALL NOT discard battles, change the stage or change the wait. The placement and look of the panel, the ready marks and the animation SHALL follow the Design Source of this change's design.

#### Scenario: A liberation mission in progress

- **GIVEN** the world list gives 魔法王國 a `liberation` with `stars` 3, `title` "解放魔法王國・3 星", a kill target of 黑沼法師 with `progress` 12 of `count` 30, `minimumMonsterLevel` 46 and `placeName` 黑暗沼澤, a delivery of 藥草 with `owned` 7 of `quantity` 5, and `ready` false
- **WHEN** the player presses the next star of 魔法王國
- **THEN** the panel shows the heading `解放 3 星`, a line "擊敗 黑沼法師" with the note "Lv 46 以上　黑暗沼澤" and "12 / 30", a line "交付 藥草" with "5 / 5" marked as reached, and `解放` is disabled

#### Scenario: A target without a minimum level and a large count

- **GIVEN** a `liberation` whose only kill target is 飛兔 with `progress` 1200 of `count` 1200, no `minimumMonsterLevel` and `placeName` 中央平原
- **WHEN** the panel is open
- **THEN** the line reads "擊敗 飛兔" with the note "中央平原" and "1,200 / 1,200" marked as reached

#### Scenario: Closing the panel

- **GIVEN** the liberation panel of 中央大陸 is open
- **WHEN** the player presses its close button
- **THEN** the panel closes, the menu panel with the tabs and the stars is shown again and no request is sent

#### Scenario: Ready marks

- **GIVEN** the liberations of 中央大陸 and 蠻荒邊境 are both `ready` and the selected tab is 中央大陸
- **WHEN** the map is shown
- **THEN** the next star of 中央大陸 and the tab of 蠻荒邊境 are marked as ready to liberate, and the tab of 中央大陸 is not

#### Scenario: Completing from the map

- **GIVEN** 中央大陸 has 1 liberated star, its `liberation` is `ready` and its panel is open
- **WHEN** the player presses `解放` and the request succeeds
- **THEN** one `POST /api/world/areas/central/liberation` is sent, the panel closes, the map stays open, the world list is requested again, the second star is liberated with one star still selected, the third star is the next star, the capsule `解放了 2 星` shows for 3 seconds, and the battle being played goes on

#### Scenario: Liberating the last star

- **GIVEN** a continent with five stars, 4 liberated, whose `liberation` is `ready`
- **WHEN** the player presses `解放` and the new world list gives a null `liberation`
- **THEN** the fifth star is liberated and no star is next

#### Scenario: Every star is liberated

- **WHEN** the map shows a continent whose `liberation` is null
- **THEN** there is no next star, no panel and no `解放` control

#### Scenario: The completion is refused

- **WHEN** the player presses `解放` and the server answers with `ITEMS_MISSING`
- **THEN** the hero's failure line carries "道具不夠", the panel stays open and the map keeps showing the stars and the mission it showed before

### Requirement: Map opened from another screen

When another screen opens the map for a place and an optional sub place, the map SHALL be shown as a full page by itself: it SHALL request `GET /api/world`, SHALL open on the continent of that place with that place's panel open, and SHALL select the given sub place (or, when none is given, the sub place the panel selects by its own rule). No adventure request other than the world list, a star change, a liberation and the move SHALL be made, and no battle SHALL be started by opening the map. Closing the map without moving SHALL return to the screen that opened it. After a successful `前往` the adventure screen SHALL be shown at the new place as when entered from the town, and SHALL NOT return to the screen that opened the map. The map's loading and load failure SHALL behave as in "Map and moving", with `返回` returning to the screen that opened it. When the forge opened the map, the map's back button SHALL read `鐵舖`.

#### Scenario: Opened on a place and a sub place

- **WHEN** the map is opened for place 2 and sub place 3
- **THEN** the map shows the continent of place 2 with place 2's panel open and sub place 3 selected

#### Scenario: Opened on the place the character is in

- **WHEN** the map is opened for the character's own place without a sub place
- **THEN** the panel selects the character's own sub place and `前往` is disabled with `目前在這裡`

#### Scenario: Closing does not start a battle

- **WHEN** the player closes the map without pressing `前往`
- **THEN** no adventure request other than the world list was made

### Requirement: Adventure settings sheet

The settings gear SHALL open the `冒險設定` page over the adventure screen, with the back button `冒險`, and SHALL request `GET /api/adventure/potions` (capability `auto-potions`). The page SHALL show three groups:

| Group | Rows |
| --- | --- |
| 自動用藥 | the HP potion row and its threshold; the SP potion row and its threshold |
| 自動住宿 | the HP threshold; the SP threshold |
| 逃跑 | the HP threshold |

A threshold SHALL have a slider with a minus and a plus button, each changing it by 5, a value that is not a multiple of 5 going to the next multiple in that direction; every threshold SHALL run from 0 to 100. It SHALL read `N%`, except that 0 reads `不用` for a potion threshold, `略過` for a rest threshold and `不逃` for the escape threshold. A stored rest threshold of −1 SHALL be shown as 0, and SHALL be sent as 0 when the settings are saved.

A potion row SHALL show the chosen item's picture, its name and `×quantity` from the potions list, with a chevron; with no item chosen, or none of the listed kind in the bag and none chosen, it SHALL read `沒有藥水`, and it SHALL NOT be pressable when its list is empty. Pressing a potion row SHALL show that kind's list in place of the settings, titled `HP 藥水` or `SP 藥水`: one row per entry of `healthPotions` or `manaPotions`, the chosen one first with the tag `使用中` and the rest in the given order, each with its picture, name, what it restores (`HP +N`, `SP +N`, both for an item that restores both) and `×quantity`. Pressing a row SHALL choose that item and return to the settings; the back button SHALL return without choosing. The list SHALL NOT offer choosing nothing: a potion is switched off with its threshold.

While the potions list loads, the two potion rows SHALL show no item and SHALL NOT be pressable, and the thresholds SHALL be usable. When it fails the hero SHALL say `奇怪，藥水找不到……` under the red first line `讀取失敗`, with the options `再試一次`, which requests the list again, and `返回`, which closes the page.

Nothing SHALL be sent while the player changes the page. The `確認` button at the bottom SHALL be disabled, with no press feedback, while every value equals the saved one. Pressing it SHALL first request an advance so the battles up to that moment are queued for playing, then send the whole settings — the two potion ids, the five thresholds — with the waiting ink dots; on success the page SHALL close and the capsule `設定好了` SHALL show for 3 seconds; on failure the page SHALL stay as the player left it and the hero SHALL say the failure line (see "Waiting and failures"). The back button and the back key SHALL close the page and discard the changes without asking. While the page is open no control behind it SHALL be operable. The rest thresholds are the same setting the inn screen edits. The page SHALL NOT offer an attack method and SHALL carry no explanatory text.

#### Scenario: Nothing changed

- **WHEN** the page opens
- **THEN** `確認` is disabled

#### Scenario: Zero reads as off

- **WHEN** the player lowers 自動用藥 HP from 5, 自動住宿 SP from 5 and 逃跑 HP from 5
- **THEN** they read `不用`, `略過` and `不逃`, and their minus buttons are disabled

#### Scenario: Choosing a potion

- **GIVEN** the health potion is 300HP回復劑 and the bag holds 23 of it, 12 50HP回復劑 and 5 1500HP回復劑
- **WHEN** the player presses the HP potion row and then 1500HP回復劑
- **THEN** the list showed 300HP回復劑 first with `使用中` and `×23`, then 50HP回復劑 `×12` and 1500HP回復劑 `×5`; after the press the settings show `1500HP回復劑` `×5` on the HP potion row, `確認` is enabled and nothing has been sent

#### Scenario: No potion of a kind

- **GIVEN** `manaPotions` is empty
- **WHEN** the page opens
- **THEN** the SP potion row reads `沒有藥水` and is not pressable, and its threshold can still be changed

#### Scenario: The potions list cannot be read

- **WHEN** `GET /api/adventure/potions` fails
- **THEN** the hero says `奇怪，藥水找不到……` under `讀取失敗` with `再試一次` and `返回`; pressing `再試一次` requests the list again and pressing `返回` closes the page

#### Scenario: Confirming saves once

- **GIVEN** the player changed 自動用藥 HP from 15 to 30 and chose another health potion
- **WHEN** the player presses `確認` and the requests succeed
- **THEN** one advance and then one `PUT /api/characters/me/settings` with the new potion id and thresholds were sent, the page closes and the capsule `設定好了` shows

#### Scenario: Going back discards

- **GIVEN** the player changed 逃跑 HP from 20 to 40
- **WHEN** the player presses the back button and opens the page again
- **THEN** nothing was sent and 逃跑 HP reads `20%`

#### Scenario: A stored skip

- **GIVEN** the stored 自動住宿 SP is −1
- **WHEN** the page opens and the player changes only 逃跑 HP and confirms
- **THEN** 自動住宿 SP read `略過` and was sent as 0

### Requirement: Skill slot sheet

Clicking a seal of the skill rail SHALL open the skill page over the adventure screen with the back button `冒險`, on that slot. From top to bottom the page SHALL show:

1. The five slots as seals, slots 1–3 (active) and 4–5 (passive) separated as on the rail, the slot the page is on marked; pressing another seal SHALL put the page on that slot.
2. The skill in the slot — icon, name, level and the skill information block of its level (see "Skill information block" in the `character-screen` capability) — with `卸下` in the danger colour, or `欄位 N 是空的` for an empty slot.
3. The filters: for an active slot the three-way choice `全部`, `攻擊`, `輔助` and the job button; for a passive slot the job button alone. The job button SHALL read `全部職業` or the chosen job's name.
4. The candidates: every other learned skill (level 1 or higher) of the slot's type from every job the skill overview lists that passes the filters, grouped under each job's name, the job heading left out while one job is chosen. Each row SHALL show the skill's icon in its skill frame, its name, the tag `攻擊`, `輔助` or `被動`, `欄位 N` when the skill is in another slot, `Lv` with level over maximum level, and the skill information block of its level shown alone.

Only the candidates SHALL scroll; the slots, the slot's skill and the filters SHALL stay in place, and the filters SHALL NOT change them. With no candidate passing the filters the list SHALL read `沒有符合的技能`; with no candidate at all it SHALL read `沒有其他學過的主動技能` or `沒有其他學過的被動技能`, or `還沒有學過主動技能` or `還沒有學過被動技能` when the slot is also empty. The filters SHALL be reset when the page is opened from the rail and kept when the slot is changed inside the page; a type choice SHALL NOT apply to a passive slot.

Pressing the job button SHALL show the job list in place of the page, with the back button `技能`: `全部職業` first, then the tiers 一階 to 五階 as tabs, a tier with no candidate for this slot disabled, and one row per job of the chosen tier that has a candidate for this slot, with the job's head picture, its name and the names of those candidates. Pressing a row or `全部職業` SHALL choose it and return to the skill page.

Pressing a candidate SHALL save at once and stay on the page, sending all five slots in one `PUT /api/skills/slots`:

| The slot | The pressed skill | Result |
| --- | --- | --- |
| holds a skill | is in no slot | the pressed skill replaces it |
| holds a skill | is in another slot | the two slots swap their skills |
| is empty | is in another slot | the pressed skill moves here and the other slot becomes empty |
| is empty | is in no slot | the pressed skill is put here |

`卸下` SHALL empty the slot and save at once. On success the rail and the page SHALL show the saved slots, and each changed seal SHALL pulse once. On failure the slots SHALL return to what they were and the hero SHALL say the failure line (see "Waiting and failures").

#### Scenario: Swapping two slots

- **GIVEN** slot 1 holds 重斬 and slot 3 holds 連擊
- **WHEN** the player opens the page on slot 1 and presses 連擊, which carries `欄位 3`
- **THEN** one `PUT /api/skills/slots` is sent with 連擊 in slot 1 and 重斬 in slot 3, and afterwards the page shows 連擊 in slot 1 and 重斬 among the candidates with `欄位 3`

#### Scenario: Moving into an empty slot

- **GIVEN** slot 2 is empty and slot 3 holds 連擊
- **WHEN** the player opens the page on slot 2 and presses 連擊
- **THEN** the request carries 連擊 in slot 2 and slot 3 empty

#### Scenario: Passive slots swap too

- **GIVEN** slot 4 holds 鐵壁 and slot 5 holds 鬥志
- **WHEN** the player opens the page on slot 4 and presses 鬥志
- **THEN** the request carries 鬥志 in slot 4 and 鐵壁 in slot 5

#### Scenario: Filtering by type and job

- **GIVEN** the candidates for slot 1 are the attack skill 重斬 and the support skill 戰吼 of 戰士 and the attack skill 連擊 of 盜賊
- **WHEN** the player chooses `輔助`, and then the job 盜賊
- **THEN** after the first choice only 戰吼 is listed under 戰士, and after the second the list reads `沒有符合的技能`, while the slot's own skill is still shown above

#### Scenario: Changing the slot keeps the filters

- **GIVEN** the player chose the job 戰士 on slot 1
- **WHEN** the player presses the seal of slot 2, and later leaves the page and opens it again from the rail
- **THEN** slot 2 lists only 戰士's skills, and the reopened page lists every job's

#### Scenario: Taking a skill off

- **WHEN** the player presses `卸下` on slot 1
- **THEN** the request carries slot 1 empty and the page reads `欄位 1 是空的`

#### Scenario: The save fails

- **WHEN** the player presses a candidate and the request fails
- **THEN** the slots are shown as before and the hero says the failure line

### Requirement: Offline summary popup

After an offline settlement response whose `offline.awaySeconds` is 600 or more and that reports at least one battle or a mercenary report, the hero SHALL report the time away as a talk step over the adventure screen: the name plate carries the character's name, the line reads `打了 N 場，／收穫還不錯！` with N the number of battles with thousands separators (`／` is a line break), and beside the hero a card shows the summary. Otherwise no talk step SHALL appear. The card SHALL show, from top to bottom, and SHALL omit every section that has nothing to show:

| Section | Content |
| --- | --- |
| Heading | the time away: under one hour "N 分"; otherwise "H 小時 M 分", or "H 小時" when M is 0. When `offline.capped` is true the time is "24 小時" followed by "（最多結算 24 小時）". |
| Battles | four cells: 勝 (wins), 敗 (losses minus escapes), 膠著 (timeouts), 逃跑 (escapes). |
| 獲得 | 經驗 and 金錢 as "+N" with thousands separators; a row is omitted when its number is 0. |
| 花費 | "住宿 N 次" with "−C" when rests were charged (no amount when C is 0), "付不起住宿" with "經驗減少 N 次" when rests were paid with experience, and "用掉恢復道具" with "N 個". |
| 道具 | Every entry of `offline.items` as its name and "×N", in the order given (a region egg found while away is one of these entries), then "背包滿，丟掉" with "N 件" when `offline.discardedItems` is above 0. |
| 任務 | Every entry of `offline.missions` as its title and "p/r", with " 達成" appended when `targetsMet` is true. |
| 傭兵・name | "戰鬥 N 場" with "勝 W", 金錢 and 經驗 as "+N", and "次數用完，已解僱" when the mercenary was dismissed. |

Each summary's card SHALL start scrolled to its top. The time away and the four cells SHALL stay fixed at the top of the card; when the sections below them are taller than the card allows, only those sections SHALL scroll inside the card. The card SHALL NOT show the character's level or 熟練度: levels gained while away are reported by the talk step that follows (see "Level-up popup follows the offline summary" in the `level-up-popup` capability). A press on the dialogue box or on the background SHALL go on: to the level-up step when the report has one, and otherwise it SHALL close the talk. The battles of the offline settlement response SHALL be played behind the talk as usual.
#### Scenario: Twelve minutes away

- **WHEN** the offline settlement response reports `awaySeconds` 720, 5 fights all won, experience 70, money 35, proficiency 0, and items 鐵礦石 ×1 and 毒蜂的針 ×1
- **THEN** the hero says `打了 5 場，／收穫還不錯！` and the card shows "12 分", 勝 5, 敗 0, 膠著 0, 逃跑 0, the 獲得 rows "+70" and "+35", the two items, and no 花費, 任務 or 傭兵 section

#### Scenario: Short absences show nothing

- **WHEN** the offline settlement response reports `awaySeconds` 599 and 4 fights
- **THEN** no talk step appears

#### Scenario: Nothing happened while away

- **WHEN** the offline settlement response reports `awaySeconds` 7200, 0 fights and no mercenary report
- **THEN** no talk step appears

#### Scenario: Away time and counts

- **WHEN** the card is shown for the responses in the example
- **THEN** the heading and the 敗 count match the example

##### Example: Heading and losses

| awaySeconds | capped | losses | escapes | Heading time | 敗 |
| --- | --- | --- | --- | --- | --- |
| 720 | false | 0 | 0 | 12 分 | 0 |
| 3600 | false | 2 | 2 | 1 小時 | 0 |
| 29520 | false | 24 | 18 | 8 小時 12 分 | 6 |
| 108000 | true | 66 | 52 | 24 小時（最多結算 24 小時） | 14 |

#### Scenario: A press goes on

- **GIVEN** the report has no `levelUp`
- **WHEN** the player presses the dialogue box
- **THEN** the talk closes and the adventure screen is usable

#### Scenario: Levels gained while away are not in the summary

- **WHEN** the offline settlement response reports `awaySeconds` 29520 and a `levelUp` from level 9 to 12 with `proficiency` 1,200
- **THEN** the summary card has no "Lv 9 → 12" line and no 熟練度 row, and the level-up step follows it

### Requirement: Waiting and failures

Moving, saving the settings, every skill slot change, a change of stars and a liberation SHALL use the shared waiting ink dots of the `action-feedback` capability: the stage is blocked while the request is in flight, the ink dots appear only when it takes longer than 0.45 seconds, and the pressed control SHALL NOT turn grey while waiting. A failure SHALL be spoken by the hero as a talk step, with the character's name on the name plate, a red first line and a line, and SHALL NOT use the shared failure popup; a press on the dialogue box or the background SHALL close it and leave the page the player was on. The first line SHALL be `連線失敗` when the request did not reach the server or carries no reason code the screen knows, and otherwise the screen's text for the first known reason code. The line SHALL be `路好像不通……／我等一下再出發。` for a move and `剛才沒有換好……／我再試一次。` for the settings, a skill slot change, a change of stars and a liberation.

#### Scenario: A quick save shows no ink dots

- **WHEN** the player confirms changed settings and the save is answered after 0.2 seconds
- **THEN** no ink dots appear

#### Scenario: A move refused with a reason

- **WHEN** the player clicks "前往" and the server answers with the reason code `SUB_PLACE_REQUIRED`
- **THEN** the hero says `路好像不通……／我等一下再出發。` under the screen's text for that code, and after a press the map is still open

#### Scenario: A save that does not reach the server

- **WHEN** the player presses a skill candidate and the request does not reach the server
- **THEN** the hero says `剛才沒有換好……／我再試一次。` under `連線失敗`

### Requirement: Mission plaque list

Pressing the plaque SHALL open a list under it, and pressing the plaque again SHALL close it. The list SHALL stay open while fights are played and SHALL NOT open or close by itself, except that opening the bonus list closes it (see "Location bar"). The list SHALL have one row per active mission, in the order of `activeMissions`, each showing:

- the mission title without a leading "[每日]", cut with an ellipsis when it does not fit, with a red dot before it when `daily` is true;
- "n / m", where n and m are the numerator and denominator of the progress ratio of "Mission plaque";
- the first objective — "擊敗 " and the monster name for a kill target, "交付 " and the item name for a delivery item, "交付寵物 " and the pet's name for a delivery pet, "技能 " with the skill's name and "Lv" level for a skill requirement, in that order of kinds — followed by "＋N 項" when the mission has N more objectives, a skill requirement counting as one;
- a progress bar filled by the progress ratio;
- when `ready` is true, a stamp: "可交" when the mission has a delivery item or a delivery pet, otherwise "達成".

The rows SHALL NOT be pressable: the plaque does not report, abandon or open a mission.

#### Scenario: A row in progress

- **WHEN** the list is opened with 新人入門1 (kill 史萊姆 3 of 5, not daily, not ready)
- **THEN** its row shows "新人入門1", "3 / 5", "擊敗 史萊姆", and no stamp

#### Scenario: Stamps

| Mission | `ready` | Stamp |
| --- | --- | --- |
| kill targets only | true | 達成 |
| a delivery item, with or without kill targets | true | 可交 |
| a delivery pet | true | 可交 |
| any | false | none |

#### Scenario: A daily mission with several objectives

- **WHEN** the list is opened with the daily mission "[每日]討伐令" that has the kill targets 史萊姆 2 of 5 and 毒蜂 0 of 5 and the delivery item 蜘蛛絲 owned 1 of 3
- **THEN** its row shows a red dot, "討伐令", "3 / 13", and "擊敗 史萊姆 ＋2 項"

#### Scenario: Opening and closing

- **WHEN** the player presses the plaque, a fight is played, and the player presses the plaque again
- **THEN** the list is open after the first press and through the fight, and closed after the second press

### Requirement: Status box

The status box SHALL show the character's name, job name, "Lv" with the level, the money with thousands separators, and three bars with their numbers as "current / maximum": labelled `HP`, `SP` and `經驗` (current experience over the experience the next level needs). The values SHALL follow the battles as they are played, not the newest response: the money, experience and level SHALL change when the reward, rest or level-up being played happens; HP SHALL follow each played blow, heal and rest; SP SHALL follow the played encounter, the hero's skills, potions and rests.

#### Scenario: Money changes when the reward is played

- **WHEN** a response containing a fight that pays 35 money arrives while that fight has not been played yet
- **THEN** the status box still shows the money before the fight, and shows 35 more once the reward is played

#### Scenario: SP follows a skill

- **WHEN** the hero's skill event with `manaPointsAfter` 80 is played
- **THEN** the SP bar shows 80 over the maximum
