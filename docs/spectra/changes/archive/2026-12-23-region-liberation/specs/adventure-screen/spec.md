## ADDED Requirements

### Requirement: The map shows and changes the stars of a continent

For the continent of the selected tab, the map SHALL show one star per entry of `stars.levels` of that area in the world list, in a capsule in the top row beside the back control; the capsule SHALL stay shown and usable while the place panel is open, SHALL change to the other continent's stars when another tab is selected, and SHALL NOT be shown while the world list is loading. A continent with only one star SHALL show no capsule. Each star SHALL be in exactly one of four states:

| State | Which stars | Pressing it |
| --- | --- | --- |
| selected | the stars 1 to `stars.selected` | selects that number of stars; pressing the star whose number equals `stars.selected` does nothing |
| liberated | the stars above `stars.selected` up to `stars.unlocked` | selects that number of stars |
| next | the star `stars.unlocked` + 1, when the area's `liberation` is not null | opens or closes the liberation slip (see "The map shows and completes the liberation mission of a continent") and sends no request |
| locked | every star after the next one | nothing: it SHALL NOT be a control |

The capsule SHALL be labelled for assistive technology "星數 S，已解放到 U" with S the selected and U the liberated number; each star SHALL be labelled "N 星", followed by "，未解放" when it is next or locked, and the star whose number equals `stars.selected` SHALL be reported as pressed.

Selecting a number of stars other than the selected one SHALL send `PUT /api/world/areas/{areaId}/stars` at once, without a confirmation, with the waiting ink dots and the failure popup of "Waiting and failures"; while the request is in flight and after it fails, the stars, the recommended ranges and the monster levels SHALL stay as they were. After it succeeds the map SHALL stay open, SHALL request `GET /api/world` again and SHALL show that area's stars, recommended level ranges, recommendation labels, pins and monster levels as the new response gives them; the screen SHALL NOT work out levels itself. When the character is in that continent, the change SHALL be treated as a move is in "Map and moving" and "Settling on entry and polling": battles not yet played SHALL be discarded, the stage SHALL show no monster until the next encounter, the wait SHALL follow the response's `waitSecondsLeft` and `waitEvent`, and a response to a request sent before the change SHALL be discarded when it arrives after the change succeeded. Changing the stars of another continent SHALL NOT discard battles nor change the stage. The capsule's placement, the four star pictures and the animations of a change SHALL follow the Design Source of this change's design.

#### Scenario: The four states of the stars

- **GIVEN** the world list gives 中央大陸 five `levels`, `selected` 2, `unlocked` 3 and a `liberation` with `stars` 4
- **WHEN** the map shows 中央大陸
- **THEN** the capsule is labelled "星數 2，已解放到 3", the stars 1 and 2 are selected with the second reported as pressed, the third is liberated, the fourth is the next star labelled "4 星，未解放", and the fifth is locked and is not a control

#### Scenario: Raising the stars of the current continent

- **GIVEN** the character is in 中央平原 (recommended 1 to 5) with 2 liberated stars and 1 selected star in 中央大陸, whose second star has `levelBonus` 12, and the map is open on 中央大陸
- **WHEN** the player presses the second star
- **THEN** one `PUT /api/world/areas/central/stars` with `stars` 2 is sent, and after it succeeds the map is still open, shows two stars selected, and the 中央平原 panel shows the recommended range 13 to 17 and its monsters 12 levels higher, as the new world list gives them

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
- **THEN** no request is sent, the selected stars stay as they were and the liberation slip opens; the fourth and fifth stars are not controls

#### Scenario: Every star is liberated

- **WHEN** the map shows a continent with five `levels`, `unlocked` 5 and a null `liberation`
- **THEN** every star is selected or liberated and none is next or locked

#### Scenario: A continent with one star

- **WHEN** the map shows a continent whose `stars` has one level
- **THEN** no capsule is shown for it

#### Scenario: The change fails

- **WHEN** the request to change the stars fails
- **THEN** the failure popup is shown and the map keeps showing the stars, recommended ranges and monsters it showed before

### Requirement: The map shows and completes the liberation mission of a continent

For the continent of the selected tab whose `liberation` in the world list is not null, pressing the next star SHALL open the liberation slip below the capsule, and pressing it again SHALL close it; the slip SHALL be closed when the map opens and when another tab is selected. While the slip is open, a press anywhere outside it, the stars and the tabs included, SHALL only close it. The slip SHALL show, from that `liberation`:

- its `title`;
- one line per kill target in the given order: "擊敗 " followed by `monsterName`; below it a small note with "Lv N 以上", a full-width space and `placeName` when the target has `minimumMonsterLevel` N, and `placeName` alone when it has none; and at the right "progress / count";
- one line per delivery in the given order: "交付 " followed by `itemName`, no note, and at the right "owned / quantity" with owned limited to quantity;
- the control `解放`, enabled only while the liberation's `ready` is true; while it is disabled it SHALL give no press feedback (see the `action-feedback` capability).

Numbers on the slip SHALL be written with thousands separators, and a line whose target is full SHALL be marked as reached. The slip SHALL NOT offer accepting or abandoning and SHALL show no reward and no instruction text; the missions screen SHALL NOT show liberation missions. A continent whose `liberation` is null SHALL have no next star and no slip.

While the liberation of the selected continent is `ready`, its next star SHALL be marked as ready to liberate; a tab of another continent whose liberation is `ready` SHALL be marked the same way while it is not the selected tab. No mark SHALL be shown otherwise.

Pressing `解放` SHALL send `POST /api/world/areas/{areaId}/liberation` at once, without a confirmation, with the waiting ink dots and the failure popup of "Waiting and failures"; the control SHALL NOT change its look while waiting. When it fails, the slip SHALL stay open and the stars and the progress SHALL stay as they were; the failure popup SHALL read "目標還沒達成" for `OBJECTIVE_INCOMPLETE`, "道具不夠" for `ITEMS_MISSING` and "已經全部解放" for `STARS_ALL_LIBERATED`. After it succeeds the slip SHALL close, the map SHALL stay open, SHALL request `GET /api/world` again and SHALL show the continent's stars as the new response gives them: the liberated star becomes a liberated star, the selected stars do not change, and the star after it becomes the next star when the new `liberation` is not null. The success SHALL be shown by the animation of that star alone; no capsule and no text SHALL announce it. Completing SHALL NOT discard battles, change the stage or change the wait. The placement and look of the slip, the ready marks and the animation SHALL follow the Design Source of this change's design.

#### Scenario: A liberation mission in progress

- **GIVEN** the world list gives 魔法王國 a `liberation` with `stars` 3, `title` "解放魔法王國・3 星", a kill target of 黑沼法師 with `progress` 12 of `count` 30, `minimumMonsterLevel` 46 and `placeName` 黑暗沼澤, a delivery of 藥草 with `owned` 7 of `quantity` 5, and `ready` false
- **WHEN** the player presses the next star of 魔法王國
- **THEN** the slip shows "解放魔法王國・3 星", a line "擊敗 黑沼法師" with the note "Lv 46 以上　黑暗沼澤" and "12 / 30", a line "交付 藥草" with "5 / 5" marked as reached, and `解放` is disabled

#### Scenario: A target without a minimum level and a large count

- **GIVEN** a `liberation` whose only kill target is 飛兔 with `progress` 1200 of `count` 1200, no `minimumMonsterLevel` and `placeName` 中央平原
- **WHEN** the slip is open
- **THEN** the line reads "擊敗 飛兔" with the note "中央平原" and "1,200 / 1,200" marked as reached

#### Scenario: A press outside closes the slip only

- **GIVEN** the slip of 中央大陸 is open and the first star is liberated and not selected
- **WHEN** the player presses the first star
- **THEN** the slip closes and no request is sent

#### Scenario: Ready marks

- **GIVEN** the liberations of 中央大陸 and 熱帶雨林 are both `ready` and the selected tab is 中央大陸
- **WHEN** the map is shown
- **THEN** the next star of 中央大陸 and the tab of 熱帶雨林 are marked as ready to liberate, and the tab of 中央大陸 is not

#### Scenario: Completing from the map

- **GIVEN** 中央大陸 has 1 liberated star, its `liberation` is `ready` and its slip is open
- **WHEN** the player presses `解放` and the request succeeds
- **THEN** one `POST /api/world/areas/central/liberation` is sent, the slip closes, the map stays open, the world list is requested again, the second star is liberated with one star still selected, the third star is the next star, no capsule or text announces the liberation, and the battle being played goes on

#### Scenario: Liberating the last star

- **GIVEN** a continent with five stars, 4 liberated, whose `liberation` is `ready`
- **WHEN** the player presses `解放` and the new world list gives a null `liberation`
- **THEN** the fifth star is liberated and no star is next

#### Scenario: Every star is liberated

- **WHEN** the map shows a continent whose `liberation` is null
- **THEN** there is no next star, no slip and no `解放` control

#### Scenario: The completion is refused

- **WHEN** the player presses `解放` and the server answers with `ITEMS_MISSING`
- **THEN** the failure popup reads "道具不夠", the slip stays open and the map keeps showing the stars and the mission it showed before

### Requirement: Location bar

The top of the screen SHALL show the current location as "place・sub place" (the place name alone when it has no sub place); clicking it SHALL open the map. The bar SHALL have no line about a pass or a time limit in any place. The bonus row below the bar SHALL behave as the town's bonus row and list (see the `town-screen` capability). The settings gear at the top right SHALL open the adventure settings.

#### Scenario: The current location

- **WHEN** the character is in 中央平原・香茅綠地
- **THEN** the location bar reads "中央平原・香茅綠地" and clicking it opens the map

#### Scenario: A place that used to be restricted

- **WHEN** the character is in 廢棄洞窟
- **THEN** the location bar shows the place like any other, with no line about a pass

### Requirement: The location bar shows the stars of the current area

When `areaStars.total` is above 1, the location bar SHALL show, between the location and the arrow, one star picture followed by the number of stars selected for the area of the current place (one picture and a number, also when the number is 1), taken from `areaStars` of the latest response among the settlements (`POST /api/adventure/offline`, `POST /api/adventure/advance`), a move, a change of stars and a liberation; when `total` is 1 it SHALL show neither. While `areaStars.liberationReady` is true the star SHALL be marked as ready to liberate, and SHALL carry no mark otherwise. The star, the number and the mark SHALL be display only: clicking the bar SHALL still open the map, and the stars SHALL NOT be changeable from the bar. The bar SHALL keep its one-line height in every place, and the bar with the longest official location and the stars SHALL NOT touch the back control or the settings gear. Their placement and look SHALL follow the Design Source of this change's design.

#### Scenario: Stars on the bar

- **WHEN** a settlement answers with `areaStars` of `selected` 2, `total` 5 and `liberationReady` false
- **THEN** the location bar shows the star picture with "2" after the location and no ready mark

#### Scenario: One selected star of five

- **WHEN** a settlement answers with `areaStars` of `selected` 1 and `total` 5
- **THEN** the location bar shows the star picture with "1"

#### Scenario: The bar follows a change of stars

- **GIVEN** the bar shows "2"
- **WHEN** the player selects three stars for the current continent on the map and the request succeeds
- **THEN** the bar shows "3"

#### Scenario: An area with one star

- **WHEN** a settlement answers with `areaStars` of `total` 1
- **THEN** the location bar shows no star and no number

#### Scenario: The area can be liberated

- **WHEN** a settlement answers with `areaStars.liberationReady` true
- **THEN** the star on the location bar is marked as ready to liberate

#### Scenario: The mark goes after liberating

- **GIVEN** the star on the bar is marked as ready to liberate
- **WHEN** the player liberates the current continent on the map and the response has `areaStars.liberationReady` false
- **THEN** the star on the bar carries no mark

## MODIFIED Requirements

### Requirement: Battle presentation

The stage SHALL show the battle background of the current place, one shared hero picture on the left facing right for every job, and one shared monster picture on the right facing left for every monster, with a name plate above the monster showing its name, "Lv" with `monsterLevel`, and an HP bar. The stage SHALL present each played event as follows:

| Event | Presentation |
| --- | --- |
| The hero's hit | The hero lunges toward the monster; the monster flashes and shakes, its HP bar drops, and one damage number per part of the strike floats up above it, stacked in the order physical, magic, each line slightly later than the one above. |
| The monster's hit | The monster lunges toward the hero; the hero shakes and flashes, and the damage number of the monster's part floats up above the hero. |
| Damage colours | A physical number is red, a magic number blue, and true damage (damage over time and direct HP loss from skills) white on a line of its own. Damage numbers floating over a combatant are written without thousands separators (`1234`, not `1,234`). No word is attached to a number. |
| A critical part | Its number is larger, snaps in with a recoil, and a burst of rays in the part's colour flashes behind it. |
| A magic part reduced by magic resistance | Its number is smaller and greyish blue without the outer glow, and pale blue motes scatter from the target and fade. A critical part that is also resisted keeps a smaller burst together with denser motes. |
| A physical part that misses | Its line reads "MISS" in a lighter red, smaller than a damage number, drifting up and aside without a burst. When no part of the strike hits, the target does not flash. Magic parts never show "MISS". |
| The hero's skill | A small dark plate with the skill's name above the hero, and the seal glow of the skill rail. |
| Reward with drops | The monster fades out and each dropped item's name floats up from it, one after another; a dropped region egg is shown the same way as any other drop. |
| Level up | "升級！" above the hero and the level in the status box glows; the HP and SP bars are full. |
| The hero is defeated, then rests | The monster is gone and the hero lies grey; a plate reads "倒下了" with a countdown of the rest's waiting seconds and "休息後回到 " followed by the sub place name (the place name when there is none). |
| A rest without defeat | A plate reads "旅館休息" with a countdown of the rest's waiting seconds, and "付了 N 金錢" when the rest charged money or "付不起，經驗減少" when it was paid with experience. |
| Escape | The hero turns and runs off the left edge. |
| Timeout | Both step back and a red seal reads "膠著". |
| Potion | A green "+N HP" above the hero, or "+N SP" for mana, both when the potion restores both. |
| Pet carried, off the field | Nothing of the pet is shown: no picture, no name and no bar. |
| Pet enters | The shared pet silhouette appears at the place the stage already uses for the pet, with the pet's name and the pet plate's bar showing `healthPoints` of `maxHealthPoints`. There is no entrance animation. |
| The pet's hit | The pet plays the existing pet-attack motion; the monster reacts and the damage numbers show as for the hero's hit. |
| The monster's hit on the pet | The pet plays the existing flash it used for a guard and stays in its place; the damage numbers of the strike float up at the pet's place with the same colours, sizes and "MISS" rules as over the hero, nothing shows over the hero, and the pet's bar drops to `targetHealthPointsAfter`. |
| The pet's skill | No plate on the stage (the battle log names the skill); HP it restores to itself shows as a green "+N HP" at the pet's place, in the style of the potion text. |
| Pet idle | The pet's picture is greyed, with the grey of a retired pet and without fading, until the next round begins; the same for a failed vigor roll and for a stun carried into the round. |
| An attack lost to a stun | The stunned attacker — the hero, the monster or the pet — does not play the attack motion and the 暈眩 plate shows at its own place for as long as a skill-name plate shows. |
| A monster's skill damage or damage over time on the pet | A skill event with `opponent` `Pet` and damage: the white true-damage number floats up at the pet's place and the pet's bar drops to `opponentHealthPointsAfter`. |
| Pet defeated | The pet turns grey and fades out with its name and bar (the existing retire animation), and nothing of the pet is shown for the rest of the fight. |
| The fight ends | A pet still on the field is removed with the fight; it is not shown between fights. |
| NPC | No monster; a paper plate with the NPC's name and no HP bar or level, and a speech bubble with its message when it has one. |
| Mission achieved | A red ribbon "任務達成" with the mission title for 3 seconds, under the same condition as the `monster-encounters` capability's mission-achieved plate. A liberation mission whose kill targets become full shows the same ribbon with the liberation's title under that same condition: a liberation that also asks for a delivery shows no ribbon, and the location bar's liberation hint is what tells the player once the items are there too. |

Before the first encounter is played, the stage SHALL show no monster and no name plate.

#### Scenario: A stunned attacker shows the 暈眩 plate at its own place

##### Example: where the plate shows

| Attack event | Plate | Attack motion |
| ------------ | ----- | ------------- |
| `attacker` `Player`, `stunned` true | 暈眩 at the hero's place | none |
| `attacker` `Monster`, `stunned` true | 暈眩 at the monster's place | none |
| `attacker` `Pet`, `stunned` true | 暈眩 at the pet's place | none |

#### Scenario: A mixed strike shows two numbers

- **WHEN** an attack event with parts physical 20 (hit) and magic 90 (critical) is played
- **THEN** a red "20" and below it a larger blue "90" with a burst appear above the monster, and no word accompanies them

#### Scenario: A missed physical part beside a resisted magic part

- **WHEN** an attack event with parts physical (missed) and magic 321 (resisted) is played
- **THEN** the first line reads "MISS", the second is a smaller greyish-blue "321" with motes scattering from the monster, the monster's HP bar drops by 321, and the log has the muted line "史萊姆抵抗了魔法，傷害減半。"

#### Scenario: The hero resists magic

- **WHEN** a monster's magic part of 58 marked as resisted is played
- **THEN** a smaller greyish-blue "58" appears above the hero and the log has the muted line "你抵抗了魔法，傷害減半。"

#### Scenario: Name plate shows the level

- **WHEN** an encounter with 史萊姆, `monsterLevel` 2 and 40 of 40 HP is played
- **THEN** the name plate shows "史萊姆", "Lv 2" and a full HP bar

#### Scenario: Shared pictures

- **WHEN** a mage meets 飛兔 and later a warrior meets 史萊姆
- **THEN** both fights show the same hero picture and the same monster picture

#### Scenario: Defeat then rest

- **WHEN** the hero is defeated in 香茅綠地 and the following rest event with 15 waiting seconds is played
- **THEN** the stage shows no monster and a plate "倒下了" counting down from 15 with "休息後回到 香茅綠地"

#### Scenario: Paid and unpaid rests

- **WHEN** a rest that charged 120 money is played, and later a rest paid with experience is played
- **THEN** the first plate reads "旅館休息" with "付了 120 金錢" and the second reads "旅館休息" with "付不起，經驗減少"

#### Scenario: Pet HP bar

- **WHEN** a pet-enter event with 228 of 228 HP is played and then a monster's attack event with `target` `Pet`, damage 40 and `targetHealthPointsAfter` 188
- **THEN** the pet's bar starts full, "40" floats up at the pet's place and not above the hero, and the bar shows 188 of 228

#### Scenario: Before the pet enters

- **WHEN** an encounter with `petName` 小白 and `petOnField` false is played
- **THEN** no pet picture, name or bar is shown

#### Scenario: The pet enters

- **WHEN** a pet-enter event for 小白 with 228 of 228 HP is played
- **THEN** the shared pet silhouette, the name 小白 and a full bar are shown

#### Scenario: An idle round

- **WHEN** a pet-idle event is played and then the next round event
- **THEN** the pet is marked idle until the round event and is no longer marked idle after it

#### Scenario: The pet is defeated

- **WHEN** a pet-defeat event is played and then the next round event
- **THEN** the pet is marked retired by the defeat, and no pet picture, name or bar is shown from the next round on

#### Scenario: NPC without a message

- **WHEN** an NPC event named 探險者 with no message is played
- **THEN** the stage shows a plate "探險者" without an HP bar and no speech bubble

#### Scenario: Drops float one by one

- **WHEN** a reward with the drops 鐵礦石 and 毒蜂的針 is played
- **THEN** "鐵礦石" floats up first and "毒蜂的針" after it

### Requirement: Waiting and failures

Moving, every settings press and every skill slot change SHALL use the shared waiting ink dots and the shared failure popup of the `action-feedback` capability: the stage is blocked while the request is in flight, the ink dots appear only when it takes longer than 0.45 seconds, and the pressed control SHALL NOT turn grey while waiting. The failure text SHALL be "連線失敗" when the request did not reach the server or carries no reason code the screen knows, and otherwise the screen's text for the first known reason code.

#### Scenario: A quick save shows no ink dots

- **WHEN** a settings press is answered after 0.2 seconds
- **THEN** no ink dots appear

#### Scenario: A move refused with a reason

- **WHEN** the player clicks "前往" and the server answers with the reason code `SUB_PLACE_REQUIRED`
- **THEN** the failure popup shows the screen's text for that code and the map stays open

### Requirement: Map and moving

Clicking the location bar SHALL open the map as a full page and request `GET /api/world`. The map SHALL have one tab per continent and one pin per place of the selected continent, opening on the continent of the current place. Clicking a pin SHALL open the place panel with the place's name, its recommended level range, and the label "推薦", "偏難" or "偏易" from the world list. Every place SHALL be shown the same way: a pin SHALL take its kind only from the place's recommendation label, the panel SHALL NOT show a pass row, a key count or a locked state, and "前往" SHALL NOT depend on keys.

The panel SHALL list the place's sub places as cards; the selected sub place starts as the character's own when the panel is for the current place and the first one otherwise. Below them the panel SHALL list the monsters of the selected sub place from the world list (the place's own list when it has no sub places) under the heading "sub place・出現的怪物" (or "出現的怪物"), each with its name, "Lv" and level, and "常見" or "稀有". The monster list SHALL scroll inside the panel.

Clicking "前往" SHALL move the character to the selected place and sub place. The sub place the character is already in SHALL be marked "目前所在", with "前往" disabled and "目前在這裡" beside it. After a successful move the map SHALL close, the stage SHALL show no monster until the next encounter, battles not yet played SHALL be discarded, the location bar SHALL show the new location, and a capsule "已前往 " followed by the new location SHALL show for 3 seconds. Moving SHALL use the waiting ink dots and the failure popup (see "Waiting and failures").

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

#### Scenario: A place that used to be restricted

- **WHEN** the player, holding no key, opens the panel of 廢棄洞窟 and clicks "前往"
- **THEN** the panel shows its recommended levels and its label like any other place, with no pass row, and the move is sent

#### Scenario: A place without sub places

- **WHEN** the player opens the panel of a place with no sub places
- **THEN** the panel shows no sub place cards and lists the place's monsters under "出現的怪物"

#### Scenario: World list fails to load

- **WHEN** `GET /api/world` fails
- **THEN** the load failure popup is shown; pressing `再試一次` requests the world list again and pressing `關閉` closes the map

## REMOVED Requirements

### Requirement: Location bar and area pass

**Reason**: Restricted places no longer need a pass or a key and have no time limit, so the bar's second line ("禁區通行剩 N 分", "通行證已到期") has nothing to show.

**Migration**: The location, the map shortcut, the bonus row and the settings gear move unchanged to the new requirement "Location bar"; the stars of the area are covered by "The location bar shows the stars of the current area". The pass countdown and the expired state are removed with no replacement.

#### Scenario: No pass line remains

- **WHEN** the character is in a place that used to be restricted
- **THEN** the location bar shows no pass countdown and no expired notice
