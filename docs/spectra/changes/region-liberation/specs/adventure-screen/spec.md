## ADDED Requirements

### Requirement: The map shows and changes the stars of a continent

For the continent of the selected tab, the map SHALL show the stars the character has selected and how many are liberated, from the `stars` of that area in the world list, and SHALL let the player choose any star from 1 to the liberated number; a star above the liberated number SHALL be shown as not available and SHALL NOT be choosable. A continent with only one star SHALL show no star control. Choosing a star other than the selected one SHALL send `PUT /api/world/areas/{areaId}/stars` with the waiting ink dots and the failure popup of "Waiting and failures". After it succeeds the map SHALL stay open, SHALL request `GET /api/world` again and SHALL show that area's recommended level ranges, recommendation labels and monster levels as the new response gives them; the screen SHALL NOT work out levels itself. When the character is in that continent, the change SHALL be treated as a move is in "Map and moving" and "Settling on entry and polling": battles not yet played SHALL be discarded, the stage SHALL show no monster until the next encounter, the wait SHALL follow the response's `waitSecondsLeft` and `waitEvent`, and a response to a request sent before the change SHALL be discarded when it arrives after the change succeeded. The control's placement and look SHALL follow the EBO-design handoff recorded in this change's design.

#### Scenario: Raising the stars of the current continent

- **GIVEN** the character is in 中央平原 (recommended 1 to 5) with 2 liberated stars and 1 selected star in 中央大陸, whose second star has `levelBonus` 12, and the map is open on 中央大陸
- **WHEN** the player chooses two stars
- **THEN** one `PUT /api/world/areas/central/stars` with `stars` 2 is sent, and after it succeeds the map is still open, shows two stars selected, and the 中央平原 panel shows the recommended range 13 to 17 and its monsters 12 levels higher, as the new world list gives them

#### Scenario: Battles not yet played are discarded

- **GIVEN** the adventure screen still has a battle of the current continent to play
- **WHEN** the player changes that continent's stars and the request succeeds
- **THEN** that battle is not played, the stage shows no monster, and the next monster shown comes from a request sent after the change

#### Scenario: A star that is not liberated cannot be chosen

- **GIVEN** a continent with five stars of which 2 are liberated
- **WHEN** the player presses the third star
- **THEN** no request is sent and the selected stars stay as they were

#### Scenario: A continent with one star

- **WHEN** the map shows a continent whose `stars` has one level
- **THEN** no star control is shown for it

#### Scenario: The change fails

- **WHEN** the request to change the stars fails
- **THEN** the failure popup is shown and the map keeps showing the stars, recommended ranges and monsters it showed before

### Requirement: The map shows and completes the liberation mission of a continent

For the continent of the selected tab whose `liberation` in the world list is not null, the map SHALL show that liberation mission: its `title`, one line per kill target with the monster's name, "Lv N 以上" when the target has `minimumMonsterLevel` N, and "progress / count", and one line per delivery with the item's name and "owned / quantity" with owned limited to quantity. It SHALL offer the control `解放`, enabled only while the liberation's `ready` is true. A continent whose `liberation` is null SHALL show no liberation mission and no `解放` control. The map SHALL NOT offer accepting or abandoning, and the missions screen SHALL NOT show liberation missions.

Pressing `解放` SHALL send `POST /api/world/areas/{areaId}/liberation` with the waiting ink dots and the failure popup of "Waiting and failures". After it succeeds the map SHALL stay open, SHALL request `GET /api/world` again, SHALL show the continent's stars and liberation mission as the new response gives them (one more star choosable, the selected star unchanged, and the mission of the star after it or none), and SHALL show a capsule "已解放 " followed by the continent's name, a space, the liberated star's number and " 星" for 3 seconds. Completing SHALL NOT discard battles, change the stage or change the wait. The failure popup SHALL read "目標還沒達成" for `OBJECTIVE_INCOMPLETE`, "道具不夠" for `ITEMS_MISSING` and "已經全部解放" for `STARS_ALL_LIBERATED`. The placement and look of the mission and of the control SHALL follow the EBO-design handoff recorded in this change's design.

#### Scenario: A liberation mission in progress

- **GIVEN** the world list gives 中央大陸 a `liberation` with `stars` 2, `title` "解放中央大陸・2 星", a kill target of 飛兔 with `progress` 12 of `count` 30 and `minimumMonsterLevel` 15, a delivery of 藥草 with `owned` 7 of `quantity` 5, and `ready` false
- **WHEN** the map shows 中央大陸
- **THEN** it shows "解放中央大陸・2 星", a line with 飛兔, "Lv 15 以上" and "12 / 30", a line with 藥草 and "5 / 5", and `解放` is disabled

#### Scenario: Completing from the map

- **GIVEN** 中央大陸 has 1 liberated star and its `liberation` is `ready`
- **WHEN** the player presses `解放` and the request succeeds
- **THEN** one `POST /api/world/areas/central/liberation` is sent, the map stays open, the world list is requested again, two stars are choosable with one still selected, the mission shown is the one the new world list gives, "已解放 中央大陸 2 星" shows for 3 seconds, and the battle being played goes on

#### Scenario: Every star is liberated

- **WHEN** the map shows a continent whose `liberation` is null
- **THEN** no liberation mission and no `解放` control are shown

#### Scenario: The completion is refused

- **WHEN** the player presses `解放` and the server answers with `ITEMS_MISSING`
- **THEN** the failure popup reads "道具不夠" and the map keeps showing the stars and the mission it showed before

### Requirement: Location bar

The top of the screen SHALL show the current location as "place・sub place" (the place name alone when it has no sub place); clicking it SHALL open the map. The bar SHALL have no line about a pass or a time limit in any place. The bonus row below the bar SHALL behave as the town's bonus row and list (see the `town-screen` capability). The settings gear at the top right SHALL open the adventure settings.

#### Scenario: The current location

- **WHEN** the character is in 中央平原・香茅綠地
- **THEN** the location bar reads "中央平原・香茅綠地" and clicking it opens the map

#### Scenario: A place that used to be restricted

- **WHEN** the character is in 廢棄洞窟
- **THEN** the location bar shows the place like any other, with no line about a pass

### Requirement: The location bar shows the stars of the current area

The location bar SHALL show the number of stars selected for the area of the current place, taken from `areaStars` of the latest response among the settlements (`POST /api/adventure/offline`, `POST /api/adventure/advance`), a move, a change of stars and a liberation, when `areaStars.total` is above 1; when `total` is 1 it SHALL show no stars. While `areaStars.liberationReady` is true the bar SHALL also carry a mark that the area can be liberated, and SHALL carry none otherwise. The stars and the mark SHALL be display only: clicking the bar SHALL still open the map, and the stars SHALL NOT be changeable from the bar. Their placement and look SHALL follow the EBO-design handoff recorded in this change's design.

#### Scenario: Stars on the bar

- **WHEN** a settlement answers with `areaStars` of `selected` 2, `total` 5 and `liberationReady` false
- **THEN** the location bar shows 2 stars and no liberation mark

#### Scenario: The bar follows a change of stars

- **GIVEN** the bar shows 2 stars
- **WHEN** the player selects three stars for the current continent on the map and the request succeeds
- **THEN** the bar shows 3 stars

#### Scenario: An area with one star

- **WHEN** a settlement answers with `areaStars` of `total` 1
- **THEN** the location bar shows no stars

#### Scenario: The area can be liberated

- **WHEN** a settlement answers with `areaStars.liberationReady` true
- **THEN** the location bar carries the liberation mark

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
| Mission achieved | A red ribbon "任務達成" with the mission title for 3 seconds, under the same condition as the `monster-encounters` capability's mission-achieved plate. |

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

Clicking the location bar SHALL open the map as a full page and request `GET /api/world`. The map SHALL have one tab per continent and one pin per place of the selected continent, opening on the continent of the current place. Clicking a pin SHALL open the place panel with the place's name, its recommended level range, and the label "推薦", "偏難" or "偏易" from the world list. Every place SHALL be shown the same way: the panel SHALL NOT show a pass row, a key count or a locked state, and "前往" SHALL NOT depend on keys.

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
