## MODIFIED Requirements

### Requirement: Companions entrance

The entrance SHALL show two doors, the stable with Mira above and the mercenary hall with Barton below, each with a line and a status chip, and clicking a door SHALL open its page. Mira SHALL say `獸欄空蕩蕩的……抓到寵物就帶來給我照顧吧！` without pets, `<name>今天也很有精神喔！要來看看牠們嗎？` with a carried pet, and `孩子們都在欄裡等你呢，今天要帶誰出門？` otherwise; Barton SHALL say `想找人手？名冊上的傢伙個個都能打。` without a contract, `<name>還在<place>幹活，契約我幫你顧著。` while fighting and `<name>在後頭磨刀，隨時可以再派出去。` while resting. The stable chip SHALL read `寵物 n / <maximum>` with the maximum the pet listing gives (10), followed by `・<name> 攜帶中` when a pet is carried; the hall chip SHALL read `<name>・戰鬥中`, `<name>・休息中` or `沒有契約`.

#### Scenario: Entrance with a carried pet and a fighting mercenary

- **WHEN** the character has two pets with 小風 carried and a contract named 葛雷 fighting at 迷霧森林
- **THEN** Mira says `小風今天也很有精神喔！要來看看牠們嗎？` with the chip `寵物 2 / 10・小風 攜帶中`, and Barton says `葛雷還在迷霧森林幹活，契約我幫你顧著。` with the chip `葛雷・戰鬥中`

### Requirement: Companions layout follows the stage height

On the hall the counter SHALL start at pt = 330 − (844 − H) × 0.45 (rounded) for stage height H, and on the stable at pt = 250 − (780 − H) × 0.32 (rounded); the scene above it SHALL be pt + 20 tall, and the pet details, fruits, candidates and contract SHALL scroll inside the counter's remaining height; the page itself SHALL NOT scroll. On the stable the action row SHALL stay at the bottom of the counter at every stage height and SHALL NOT scroll with the details.

#### Scenario: Counter top for stage heights

- **WHEN** the hall is shown on stages of different heights
- **THEN** the counter starts at pt

##### Example: counter top

| Stage height | pt |
| --- | --- |
| 624 | 231 |
| 683 | 258 |
| 720 | 274 |
| 780 | 301 |

#### Scenario: Stable counter top for stage heights

- **WHEN** the stable is shown on stages of different heights
- **THEN** the counter starts at pt and the action row is visible without scrolling

##### Example: stable counter top

| Stage height | pt |
| --- | --- |
| 624 | 200 |
| 683 | 219 |
| 720 | 231 |
| 780 | 250 |

### Requirement: Stable

The stable SHALL show ten stalls in one row that scrolls sideways inside the scene, by touch and by dragging with a mouse; a drag SHALL NOT select the stall it started on. Each pet SHALL appear in a stall, in the order of the listing, with its image, its name plate, its level as `Lv <level>` and a `攜帶` tag when carried; the stalls after the last pet SHALL be empty and disabled, and the selected pet's stall SHALL be lit and SHALL be scrolled into view when it is outside the visible part of the row. On entering, the first pet SHALL be selected. The counter header SHALL read `獸欄` with `寵物 <count> / 10` under it. With no pet, all ten stalls SHALL be empty, the counter SHALL show only `獸欄是空的` and the action row SHALL be hidden. The pet's image SHALL be the content image `monsters/<monster id>`, or the shared pet silhouette when that image is missing or fails to load.

For the selected pet the counter SHALL show, from the top: its name with `Lv <level>`; species and age as `<species>・<age> 歲` with its personality and the bonus that personality gives, as `<bonus name> +10%`; a bar for experience written `<experience> / <needed for the next level>` with thousands separators, which at level 200 is full and written `MAX`; bars for intimacy (out of 100) and entry chance (`activationPercent` written with one decimal and `%`, out of 100%), each capped at full; a section `能力` with strength, intelligence, agility and spirit; and a section `戰鬥數值` with a table of physical and magic values for damage, armor, critical and critical resistance, followed by maximum HP, maximum SP, hit, magic resistance, evasion and status resistance. Every number SHALL be the one the listing gives; the screen SHALL NOT compute an ability. The counter SHALL NOT show satiety.

##### Example: personality bonus

| Personality | Shown bonus |
| --- | --- |
| 積極 | 物理傷害 +10% |
| 冷酷 | 魔法傷害 +10% |
| 鐵壁 | 最大 HP +10% |
| 危急 | 登場率 +10% |

#### Scenario: Bars for a pet

- **WHEN** a pet is level 8 with 300 of 800 experience, intimacy 100 and `activationPercent` 44
- **THEN** the experience bar is 37.5% full and reads `300 / 800`, the intimacy bar is full and the entry chance bar is 44% full and reads `44.0%`

#### Scenario: Experience at the highest level

- **WHEN** the selected pet is level 200
- **THEN** the experience bar is full and reads `MAX`

#### Scenario: Level and abilities

- **WHEN** the selected pet is listed with level 11, maximum HP 228, physical damage 46, strength 30 and hit 120
- **THEN** the counter shows `Lv 11`, 228 for maximum HP, 46 for physical damage, 30 for strength and 120 for hit

#### Scenario: More than three pets

- **WHEN** the character has 7 pets
- **THEN** all 7 can be reached and selected by scrolling the row, and the last 3 stalls are empty

#### Scenario: An empty stable

- **WHEN** the character has no pet
- **THEN** ten empty stalls, `寵物 0 / 10` and `獸欄是空的` are shown and there is no action row

#### Scenario: Satiety is not shown

- **WHEN** the selected pet has satiety 72
- **THEN** the counter shows no satiety bar and no satiety number

### Requirement: Feeding from the fruit trough

Pressing `餵果實` in the action row SHALL replace the pet details with the fruit page, and the action row SHALL then hold only `返回`, which returns to the details. The fruit page SHALL show the selected pet's name, level and intimacy, a header row with the price of a small and of a medium fruit, and four rows, one for each bonus in the order physical damage, magic damage, maximum HP and entry: the bonus name, the fruit points of that bonus as `+<points ÷ 10>%` (one decimal, none when the value is whole: `+3.4%`, `+10%`, `+0%`) and a small bar out of 100 points, and the small and the medium fruit of that bonus, each showing the bonus it adds (`+0.1%` or `+0.2%`) and the intimacy it adds (`♥+1` or `♥+2`). The price SHALL be written only in the header row.

A fruit SHALL be disabled while the selected pet's next feed time has not come (with a 10-second countdown line), when the money is below its price, which SHALL then be marked insufficient in the header row, or when neither of its parts can rise — the bonus holds 100 fruit points and the intimacy is 100. A part that cannot rise SHALL be shown dimmed while the fruit stays enabled for the other part, and the screen SHALL add no word for full. A fruit SHALL NOT be disabled because the pet's satiety is 100 or more: pressing it then SHALL send nothing, take no money and float nothing, and the keeper SHALL say the line for `FULL` (requirement "Keepers speak feedback and errors"), which SHALL carry the pet's name and SHALL NOT be marked failed, whether the screen held the press back or the server rejected the feeding with `FULL`.

A successful feeding SHALL update the pet and the money, make the pet hop, and float above its stall the bonus gained as `<bonus name> +<gain>%` and the intimacy gained as `♥ +<gain>`, on two lines, and say nothing; a part that did not rise SHALL be left out of the floating text.

#### Scenario: Feeding a fruit

- **WHEN** a pet with intimacy 88 and 30 vigor points is fed a medium vigor fruit and comes back with intimacy 90 and 32 vigor points
- **THEN** `物理傷害 +0.2%` and `♥ +2` float above its stall, the row reads `+3.2%` and the money drops by 50

#### Scenario: Feeding at full intimacy

- **WHEN** a pet with intimacy 100, 10 sweet points and satiety 40 is fed a small sweet fruit
- **THEN** the pet hops, only `最大 HP +0.1%` floats above its stall and the money drops by 20

#### Scenario: A fruit with nothing left to give is disabled

- **WHEN** the selected pet has intimacy 100, 100 vigor points and 40 aroma points
- **THEN** both vigor fruits are disabled and both aroma fruits are enabled with their `♥` part dimmed

#### Scenario: A full pet is told so when a fruit is pressed

- **WHEN** the selected pet 小風 has satiety 100 and the player presses an enabled fruit
- **THEN** no request is sent, the money is unchanged and Mira says `小風肚子圓滾滾的，晚點再餵吧。`

#### Scenario: Fruits disabled

- **WHEN** the character has 30 money
- **THEN** the four medium fruits are disabled and the medium price is marked insufficient

### Requirement: Pet actions

The stable SHALL let the player rename the selected pet with a character count `n / 12` (confirm disabled at 0 and input limited to 12) and, from the action row at the bottom of the counter, carry or store it (`攜帶` or `放回獸欄`), open the fruit page (`餵果實`), feed another pet to it (`餵寵物`) and release it after a second confirmation `確定放生`.

#### Scenario: Releasing needs confirmation

- **WHEN** the player presses `放生`
- **THEN** `確定放生` and `取消` replace it, and only `確定放生` releases the pet

### Requirement: Keepers speak feedback and errors

Results SHALL be spoken in the counter header, replacing its title with the keeper's face and one line, the line marked failed for errors; when a detail sheet is open the line SHALL appear inside the sheet above its seal. The line SHALL return to the title at the next action. No system message box SHALL be shown. When an action is rejected with `NOT_ENOUGH_MONEY` the character SHALL be reloaded so that the shown money is current.

#### Scenario: Lines for each result

- **WHEN** an action ends
- **THEN** the keeper says the line for it

##### Example: lines

| Result | Keeper | Line |
| --- | --- | --- |
| carried 小風 | Mira | 小風會跟著你出門囉！ |
| stored 小風 | Mira | 小風回欄裡休息囉。 |
| renamed to 小風 | Mira | 「小風」，牠很喜歡喔！ |
| released 小風 | Mira | 小風回到野外去了，要保重喔。 |
| feeding rejected `NOT_ENOUGH_MONEY` | Mira | 哎呀，這顆果實的錢好像不太夠。 |
| pet rename rejected `NAME_INVALID` | Mira | 這名字牠好像記不住呢。 |
| a fruit pressed for 小風 with satiety 100 or more, or feeding rejected `FULL` | Mira | 小風肚子圓滾滾的，晚點再餵吧。 |
| fed a pet to 小風, now level 13 | Mira | 小風升到 Lv 13 了！看牠多有精神。 |
| fed a pet to 小風, level unchanged | Mira | 小風又長大了一點。 |
| feeding rejected `TOO_SOON` | Mira | 慢慢來，讓牠先嚼完這顆。 |
| pet action failed otherwise | Mira | 咦，剛剛沒弄好……再試一次吧？ |
| hired F grade | Barton | 契約簽好了，F級傭兵歸你使喚。 |
| deployed 葛雷 to 迷霧森林 | Barton | 葛雷往迷霧森林出發了。 |
| rested 葛雷 | Barton | 葛雷回來歇口氣了。 |
| dismissed 葛雷 | Barton | 葛雷的契約，我收回來了。 |
| renamed mercenary to 葛雷 | Barton | 葛雷？行，名冊上改好了。 |
| hire rejected `NOT_ENOUGH_MONEY` | Barton | 錢不夠，這張契約簽不了。 |
| hire rejected `MERCENARY_HIRED` with 葛雷 | Barton | 一次只接一份契約，先把葛雷的處理掉。 |
| hire rejected `HONOUR_ONLY` | Barton | 那兩位得去勳章所換，我這兒不賣。 |
| deploy rejected `PLACE_RESTRICTED` | Barton | 那裡是禁區，我的人不去送死。 |
| mercenary rename rejected `NAME_INVALID` | Barton | 這名字名冊上寫不了，換一個。 |
| mercenary action failed otherwise | Barton | 嘖，文書出了點差錯，再來一次。 |

## ADDED Requirements

### Requirement: Feeding a pet to the selected pet

Pressing `餵寵物` SHALL replace the pet details with the candidates, and the action row SHALL then hold only `取消`, which returns to the details. The page SHALL show the selected pet with its level, experience and experience bar, and below it the character's other pets in the order of the stalls, each with its image, name, `Lv <level> <species>` and the experience it gives as `經驗 +<worth>`; the selected pet itself SHALL NOT be listed and no rarity SHALL be shown. The carried pet SHALL be listed in its place, disabled, with its `攜帶` tag and without a worth. `餵寵物` SHALL be disabled while the selected pet is level 200 or no other pet can be fed to it (the character has no other pet, or the only other pet is the carried one).

Choosing a candidate SHALL open a confirmation that shows the fed pet and the selected pet, the experience gained as `經驗 +<worth>`, the level before and after as `Lv <before> → Lv <after>`, and the experience bar and `<experience> / <needed>` the selected pet would have afterwards (full and `MAX` at level 200), with `取消` and `確定餵食`; nothing SHALL be sent until `確定餵食` is pressed. After a confirmed feeding the confirmation SHALL close, the page SHALL return to the details, the fed pet SHALL be gone from the stalls with the later pets moved up, the selected pet SHALL hop with `Lv <level>` floating above its stall when its level rose and `經驗 +<worth>` otherwise, and the keeper SHALL say the line for it. The stable SHALL add no instruction text for this action.

#### Scenario: Preview before confirming

- **WHEN** the selected pet is level 1 with 0 experience and the player chooses a level 5 candidate worth 1000
- **THEN** the confirmation shows `經驗 +1,000`, `Lv 1 → Lv 5` and `0 / 500`, and nothing is sent until the player confirms

#### Scenario: The carried pet cannot be chosen

- **WHEN** the candidates include the carried pet
- **THEN** that candidate is disabled and shows no worth

#### Scenario: Nothing to feed

- **WHEN** the character has two pets and the one that is not selected is carried
- **THEN** `餵寵物` is disabled

#### Scenario: After feeding

- **WHEN** the player confirms feeding one of 4 pets to the selected pet 小風, which goes from level 12 to 13
- **THEN** the stable holds 3 pets, `Lv 13` floats above 小風's stall and Mira says `小風升到 Lv 13 了！看牠多有精神。`
