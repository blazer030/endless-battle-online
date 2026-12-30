## MODIFIED Requirements

### Requirement: Companion actions use the shared waiting

Every companion action that sends a request SHALL use the shared waiting ink dots (see the `action-feedback` capability): in the stable, setting a pet lock, feeding a fruit, feeding pets, renaming, releasing, storing and carrying a pet; in the mercenary hall, hiring, deploying, renaming, dismissing and resting the mercenary. The stage SHALL block every click at once, the ink dots SHALL appear when the answer takes longer than 0.45 seconds, and the pressed button SHALL keep its look while waiting. The page's new data and the keeper's result, when applicable, SHALL appear only after the waiting layer is removed. Failures SHALL be spoken by the keeper and SHALL NOT use the shared failure popup. Loading a page's data and reloading the character after a failed action SHALL NOT show the waiting ink dots.

#### Scenario: Slow feeding shows the waiting ink dots

- **WHEN** the player feeds a fruit to a pet and the request has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, and the feeding effect floats up only after the answer arrives and the ink dots are removed

#### Scenario: Quick hiring shows no ink dots

- **WHEN** the player hires a mercenary and the request answers within 0.45 seconds
- **THEN** the waiting ink dots never appear and Barton's hiring result is shown

#### Scenario: No double lock request

- **WHEN** the player presses `鎖定` twice for pet 12 before the first response
- **THEN** only the first request is sent and the resulting lock is shown once waiting ends

### Requirement: Pet list

The pet list SHALL be titled `寵物` with `<count> / <maximum>` beside the title, using the maximum the pet listing gives. Each pet SHALL be one row with its picture, name, `Lv <level>`, its species (left out when the name is the species), a `攜帶中` tag when carried, a rarity tag `少見`, `稀有` or `傳說` for an Uncommon, Rare or Legendary species (a Common pet SHALL carry no rarity tag), its personality's name, and its entry chance labelled `登場率` and written as on the pet information page. The pet's picture SHALL be the content image `monsters/<monster id>`, or the monster placeholder when that image is missing or fails to load. Pressing a row SHALL open that pet's information page.

The carried pet SHALL always be the first row, whatever the filter and the order. Above the other rows the list SHALL offer a filter with `全部`, `普通` and `稀有`, one chosen at a time, `全部` at first; `普通` SHALL show only Common pets and `稀有` only Rare pets, and `普通` or `稀有` SHALL be disabled while no pet other than the carried one matches it, except the one that is chosen, which stays enabled. Beside it a sort control SHALL show the current key and direction and open a menu of `等級`, `稀有度` and `取得順序`; choosing another key SHALL order by it starting with the highest level, the highest rarity or the newest pet, and choosing the current key again SHALL reverse the direction. The list SHALL start ordered by level, highest first. Pets equal on the key SHALL be ordered by level (highest first), then rarity (highest first), then newest first; a newer pet is one with a higher id. The filter and the order SHALL be kept while the player moves between the list and the pages under it, and SHALL start over when the companions screen is opened again.

With no pet the list SHALL show only `獸欄是空的`; when pets exist but none other than the carried one matches the filter it SHALL show `沒有符合的寵物` under the carried pet's row.

Each locked pet SHALL display a non-interactive lock next to its identity with accessible text `已鎖定`. It SHALL remain selectable, with its normal rarity, order and carried status.

#### Scenario: The carried pet stays on top

- **GIVEN** pets 小風 (Lv 12, carried, Common), 阿焰 (Lv 40, Rare) and 泡泡 (Lv 3, Common)
- **WHEN** the list is shown, and then `稀有` is chosen
- **THEN** the rows are 小風, 阿焰, 泡泡, and then 小風, 阿焰

#### Scenario: Reversing the order

- **GIVEN** the list ordered by level, highest first
- **WHEN** the player opens the sort menu and chooses `等級` again
- **THEN** the pets other than the carried one are ordered by level, lowest first

#### Scenario: A filter with no pet is disabled

- **WHEN** no pet other than the carried one is Rare
- **THEN** `稀有` is disabled

#### Scenario: The chosen filter stays enabled

- **GIVEN** the filter `稀有` is chosen and the only Rare pet other than the carried one is released
- **WHEN** the list is shown again
- **THEN** `稀有` is still chosen and enabled, and `沒有符合的寵物` is shown under the carried pet's row

#### Scenario: Rarity tags

- **WHEN** the list shows a Common pet and a Rare pet
- **THEN** only the Rare pet's row carries a rarity tag, `稀有`

##### Example: first direction of each sort key

| Key chosen | First order |
| --- | --- |
| 等級 | highest level first |
| 稀有度 | Legendary, Rare, Uncommon, Common |
| 取得順序 | newest first |

#### Scenario: A protected pet still opens

- **WHEN** the player presses locked Rare pet 8 in the list
- **THEN** the pet information page for that individual opens

### Requirement: Pet information

The pet information page SHALL show the pet's picture, its name with `Lv <level>` and a pen button to rename it, `攜帶中` when carried, `<species>・<age> 歲`, its rarity tag (none for Common), its personality with the bonus that personality gives as `<bonus name> +10%`, and three bars: experience written `<experience> / <needed for the next level>` with thousands separators, which at the highest level the listing gives is full and written `MAX`; intimacy out of 100; and entry chance (`activationPercent` written with one decimal and `%`, out of 100%), each capped at full. Below, in an area that scrolls, it SHALL show a section `餵養` with the four bonuses (physical damage, magic damage, maximum HP, entry) as their total points written `+<points ÷ 10>%` and, beside the section title, the buttons `餵寵物` and `餵果實`; a section `能力` with strength, intelligence, agility and spirit; and a section `戰鬥數值` with physical and magic values for damage, armor, critical and critical resistance, followed by maximum HP, maximum SP, hit, magic resistance, evasion and status resistance. Every number SHALL be the one the listing gives; the screen SHALL NOT compute an ability. The page SHALL NOT show satiety. The bottom row, which does not scroll, SHALL hold `放生` and `攜帶`, or `放回獸欄` for the carried pet. `餵寵物` SHALL be disabled while the pet is at the highest level or no other pet can be fed to it (no other unlocked, non-carried pet exists).

`攜帶` and `放回獸欄` SHALL send at once. The pen SHALL have Mira ask `要幫牠取什麼名字呢？` with an input holding the current name, a count `n / 12` and input limited to 12 characters, `確認` (disabled while the trimmed text is empty or the current name) and `取消`. For an unlocked pet, `放生` SHALL have Mira ask `要讓<name>回野外去嗎？／牠就不會再回來了喔。` with a card of the pet (picture, name, `Lv <level>・<species>`), a red `放生` and `取消`; nothing SHALL be sent until `放生` is pressed. After a release Mira's result SHALL be followed by the pet list, or, when no pet is left, by Mira's greeting for no pets, which leaves as the pet list's back button would.

##### Example: personality bonus

| Personality | Shown bonus |
| --- | --- |
| 積極 | 物理傷害 +10% |
| 冷酷 | 魔法傷害 +10% |
| 鐵壁 | 最大 HP +10% |
| 危急 | 登場率 +10% |

The information header SHALL offer an accessible `鎖定` or `解鎖` control named for the pet and the intended action, with its current state exposed. Pressing it SHALL request that state once and keep the current pet open. While locked, `放生` SHALL be disabled and SHALL NOT open a release question. The recipient's lock SHALL NOT disable `餵寵物` or `餵果實`. A successful lock change SHALL update the page and list in place without opening a result question. Unlocking SHALL NOT resume release or feeding.

#### Scenario: A pet at the highest level

- **WHEN** the page shows a level 150 pet and the listing's highest level is 150
- **THEN** the experience bar is full and written `MAX`, and `餵寵物` is disabled

#### Scenario: Renaming needs a new name

- **WHEN** the player presses the pen on 小風 and has not changed the text
- **THEN** the count reads `2 / 12` and `確認` is disabled

#### Scenario: Releasing asks first

- **WHEN** the player presses `放生` and then `取消`
- **THEN** nothing is sent and the pet information page is shown again

#### Scenario: Releasing the last pet

- **WHEN** the player releases their only pet, unlocked pet 21, in a stable opened from the entrance
- **THEN** Mira says the release result, then the greeting for no pets, and then the entrance is shown

#### Scenario: Only the carried pet is left to feed

- **WHEN** the character has two pets and the other one is carried
- **THEN** `餵寵物` is disabled

#### Scenario: No disposable pets remain

- **GIVEN** the only other pets are a locked stored pet and a carried pet
- **WHEN** the player opens the locked recipient below its maximum level
- **THEN** release and pet absorption are disabled, and normal fruit feeding is still available

#### Scenario: Unlock is not release

- **WHEN** the player unlocks stored pet 16 and receives the updated list
- **THEN** the pet remains on its information page and release becomes available without sending a release

### Requirement: Feeding pets to a pet

Pressing `餵寵物` SHALL show the feeding page for that pet: the pet with its level and experience bar (intimacy and entry chance are not shown here), and the character's other pets as rows like the pet list's, each eligible row also showing the experience it gives as `經驗 +<worth>` with thousands separators. The fed pet itself SHALL NOT be listed. The carried pet SHALL be the last row, disabled, without a worth. Locked rows SHALL show `已鎖定`, remain disabled and omit the worth even when carried. The page SHALL offer the pet list's filter and sort, kept separately from the pet list's: each time the page is opened the filter SHALL be `全部`, and the first order SHALL be by level, lowest first. With no other pet the page SHALL show `獸欄裡沒有其他寵物`, and `沒有符合的寵物` when none matches the filter.

Pressing an enabled row SHALL select it, and pressing it again SHALL unselect it; several rows SHALL be selectable, and a selected row SHALL stay selected when the filter or the order changes, including when the filter hides it. A summary at the bottom SHALL read `已選 <n> 隻・經驗 +<total>` and `Lv <before> → Lv <after>`, with `MAX` added when the level after is the highest level, and SHALL hold the red `餵`, disabled while nothing is selected. The level and experience after SHALL be previewed by the client with the rule of capability `pet-growth` ("Pet levels and the experience they need") from the worths the listing gives. While the selected pets together are enough to bring the pet to the highest level, every unselected row SHALL be disabled; unselecting one SHALL enable them again when the rest is no longer enough.

Pressing `餵` SHALL have Mira ask before anything is sent: for one pet `要把<fed name>餵給<name>嗎？／<fed name>就不會再回來了喔。` with a card of the fed pet (picture, name, `Lv <level>・<species>` and the usual rarity tag); for several `要把這 <n> 隻餵給<name>嗎？／牠們就不會再回來了喔。` with a card listing the selected pets (picture, name, level, rarity tag, worth) that scrolls inside the card. Both cards SHALL show `Lv <before> → Lv <after>`, `<name>的經驗 +<total>` and `餵完之後` as `<experience> / <needed>` or `MAX`, above the list so that they do not scroll, with a red `餵` and `取消`. `取消` SHALL return to the feeding page with the selection kept. `餵` SHALL send one request with all the selected pets (capability `pet-growth`).

After a successful feeding Mira SHALL say the result ("Keepers speak results"); dismissing it SHALL show the feeding page with nothing selected and the fed pets gone, or the pet information page when the pet reached the highest level. After a failed feeding Mira SHALL say the failure, and dismissing it SHALL preserve only still eligible selections as specified in "Keepers speak results".

A bulk control SHALL act on the entire current filter in the displayed sort order, including rows outside the viewport. Hidden selections from other filters SHALL be retained but no new hidden row SHALL be selected. `全選` SHALL keep all prior selections, including hidden ones, then append each unselected eligible pet exactly once regardless of rarity (Common, Uncommon, Rare, Legendary). It SHALL skip the recipient, carried and locked pets. It SHALL stop immediately after the first addition that reaches the recipient's maximum level, counting previously selected experience. It SHALL NOT reorder, replace or automatically refill selections. The preview, count and confirmation SHALL include every selected pet across filters. Bulk actions SHALL NOT submit a feeding.

When no more pets can be added under the current filter (including because the preview reached the cap), the control SHALL read `全不選` if the filter contains a selection and clear only those visible-filter selections on press. Otherwise it SHALL be a disabled `全選`. While additions are possible it SHALL be an enabled `全選`. After any selection change the preview and control SHALL be recomputed.

#### Scenario: Selecting several pets

- **GIVEN** a level 10 pet 小風 with 0 experience and stored Common pets of level 2 and level 3
- **WHEN** the player selects both
- **THEN** the summary reads `已選 2 隻・經驗 +500` and `Lv 10 → Lv 10`, and `餵` is enabled

#### Scenario: The selection survives the filter

- **WHEN** the player selects a Common pet and then chooses the filter `稀有`
- **THEN** the summary still reads `已選 1 隻`

#### Scenario: Enough to reach the highest level

- **GIVEN** a level 149 pet with 0 experience and three stored level 149 Common pets
- **WHEN** the player selects one of them
- **THEN** the summary reads `Lv 149 → Lv 150` with `MAX`, and the two unselected rows are disabled

#### Scenario: The carried pet cannot be selected

- **WHEN** the feeding page lists carried pet 15
- **THEN** it is the last row, disabled and without a worth

#### Scenario: Confirming several pets

- **WHEN** the player has selected 3 pets for 小風 and presses `餵`
- **THEN** Mira asks `要把這 3 隻餵給小風嗎？／牠們就不會再回來了喔。` with the three pets listed in the card, and nothing is sent until the card's `餵` is pressed

#### Scenario: Cancelling keeps the selection

- **WHEN** the player presses `取消` on Mira's question
- **THEN** the feeding page is shown with the same pets selected

#### Scenario: After feeding

- **WHEN** a feeding of pets 6 and 7 succeeds and the recipient is still below the highest level
- **THEN** Mira says the result, and after dismissing it the feeding page is shown with nothing selected and without the two fed pets

#### Scenario: Reaching the highest level

- **WHEN** a feeding brings the pet to level 150
- **THEN** Mira says `升到 Lv 150` with `<name>已經長到最大了！／真是了不起。`, and after dismissing it the pet information page is shown

#### Scenario: A failed feeding keeps the selection

- **WHEN** the feeding request does not reach the server
- **THEN** Mira says the failure `連線失敗`, and after dismissing it the feeding page is shown with the same pets selected

#### Scenario: All rarities are eligible

- **GIVEN** an unlocked stored pet of each rarity, a locked pet, a carried pet and a recipient with room for all their experience
- **WHEN** the player presses `全選` under `全部`
- **THEN** exactly the four unlocked stored pets are selected, their combined experience is previewed and no request is sent
- **AND** pressing `餵` lists all four for review and `取消` retains those four selections

#### Scenario: Sorting and the last necessary pet

- **GIVEN** a level 149 recipient with 0 experience and three eligible level 149 Common pets in displayed order 9, 7, 5
- **WHEN** the player presses `全選`
- **THEN** only 9 is selected, the preview reads `MAX` and the control becomes `全不選`
- **AND** removing 9 enables selection without selecting 7 or 5

##### Example: Select just enough in the chosen order

| Level of recipient | Starting experience | Available pet ids and worth in order | Selected ids | Result |
| --- | --- | --- | --- | --- |
| 149 | 14,600 | 11 (+100), 12 (+200), 13 (+400) | 11, 12 | MAX |
| 149 | 14,600 | 13 (+400), 12 (+200), 11 (+100) | 13 | MAX |

#### Scenario: Preserve selections from other filters

- **GIVEN** a Common pet is selected and hidden by the Rare filter, two Rare pets are eligible and all three together fit below the cap
- **WHEN** the player presses `全選` and then `全不選`
- **THEN** the preview first includes all three pets, then includes only the original Common pet

#### Scenario: A hidden selection is enough

- **GIVEN** a hidden selection already brings the recipient to the maximum and no displayed pet is selected
- **WHEN** the player opens the Rare filter with eligible stored pets
- **THEN** `全選` and all unselected rows are disabled and the hidden selection stays in the preview

### Requirement: Keepers speak results

The result of every companion action except a successful fruit feeding or a successful lock change SHALL be spoken by the page's keeper in the shared dialogue box, with a result line where the table gives one and a line, without options; a failure's result line SHALL use the failure style and a `金錢不足` result line the warning style. Pressing the dialogue box or the background SHALL dismiss it. No popup and no timed notice SHALL be shown. After any failed action that costs money — feeding a fruit or hiring, rejected or unanswered — the character SHALL be reloaded so that the shown money is current. A character reload that answers after a newer character has been received — from either keeper's page — SHALL be discarded.

| Result | Keeper | Result line | Line |
| --- | --- | --- | --- |
| carried 小風 | Mira | 攜帶小風 | 小風會跟著你出門囉！ |
| stored 小風 | Mira | 放回獸欄 | 小風回欄裡休息囉。 |
| renamed to 小風 | Mira | 改名完成 | 「小風」，／牠很喜歡喔！ |
| released 小風 | Mira | 放生了 | 小風回到野外去了，／要保重喔。 |
| fed pets to 小風, now level 13 | Mira | 升到 Lv 13 | 小風升級了！／看牠多有精神。 |
| fed pets to 小風, level unchanged, 500 experience | Mira | 經驗 +500 | 小風又長大了一點。 |
| fed pets to 小風, now the highest level 150 | Mira | 升到 Lv 150 | 小風已經長到最大了！／真是了不起。 |
| a fruit pressed for 小風 with satiety 100 or more, or feeding rejected `FULL` | Mira | (none) | 小風肚子圓滾滾的，／晚點再餵吧。 |
| fruit rejected `TOO_SOON` | Mira | (none) | 慢慢來，／讓牠先嚼完這顆。 |
| fruit rejected `NOT_ENOUGH_MONEY` | Mira | 金錢不足 | 哎呀，／這顆果實的錢好像不太夠。 |
| pet rename rejected `NAME_INVALID` | Mira | 改名失敗 (failure) | 這名字牠好像記不住呢。 |
| pet action rejected with `CONCURRENT_UPDATE` | Mira | 資料已更新 (failure) | 再確認一次寵物的狀態吧。 |
| `PET_LOCKED` | Mira | 寵物已鎖定 (failure) | 這隻寵物不能放生或當作飼料。 |
| any other pet failure, or no response | Mira | 連線失敗 (failure) | 咦，剛剛沒弄好……／再試一次吧？ |
| hired F級傭兵 | Barton | 簽約完成 | 契約簽好了，／F級傭兵歸你使喚。 |
| deployed 葛雷 to 迷霧森林 | Barton | 出發了 | 葛雷往迷霧森林出發了。 |
| rested 葛雷 | Barton | 召回休息 | 葛雷回來歇口氣了。 |
| dismissed 葛雷 | Barton | 解約完成 | 葛雷的契約，／我收回來了。 |
| renamed mercenary to 葛雷 | Barton | 改名完成 | 葛雷？／行，名冊上改好了。 |
| hire rejected `NOT_ENOUGH_MONEY` | Barton | 金錢不足 | 錢不夠，／這張契約簽不了。 |
| hire rejected `MERCENARY_HIRED` with 葛雷 | Barton | (none) | 一次只接一份契約，／先把葛雷的處理掉。 |
| hire rejected `HONOUR_ONLY` | Barton | (none) | 那兩位得去勳章所換，／我這兒不賣。 |
| mercenary rename rejected `NAME_INVALID` | Barton | 改名失敗 (failure) | 這名字名冊上寫不了，／換一個。 |
| any other mercenary failure, or no response | Barton | 連線失敗 (failure) | 嘖，文書出了點差錯，／再來一次。 |

Numbers SHALL have thousands separators. A dismissed failure SHALL show the page or the question the action was sent from, with what the player had entered or selected there kept. After any failed action — rejected or unanswered — the page SHALL load its data again in the background, without the waiting ink dots and without speaking a second failure when that load fails: a selected pet that is no longer listed or has become carried or locked SHALL leave the selection for good (it SHALL NOT return to the selection by itself), an open feeding question SHALL close when no selected pet is left, and when the page's pet or contract is no longer there, dismissing the failure SHALL show the pet list, or Barton's greeting.

A failed or unanswered lock change SHALL leave the last confirmed state visible pending the reload. While that read is required, the shared waiting layer and keyboard guards SHALL block stale actions without changing which controls look disabled. The player SHALL still be able to dismiss the failure dialogue. After a lock failure, `PET_LOCKED` or `CONCURRENT_UPDATE` the screen SHALL block the affected destructive action until a fresh list is available and offer `再試一次` to retry only the read if it fails. A reload after a lost lock response SHALL reflect the actual server flag even if the player initially saw a connection failure. An obsolete response SHALL NOT replace newer data. A refreshed release question for a locked pet SHALL close. A changed feeding selection SHALL require a fresh confirmation with its recomputed preview and SHALL NOT be submitted automatically.

#### Scenario: Lines for each result

- **WHEN** an action with a result in the table ends, for example an attempt to release pet 5 rejected with `PET_LOCKED`
- **THEN** the keeper speaks the corresponding result and dialogue, in this case `寵物已鎖定` and `這隻寵物不能放生或當作飼料。`

#### Scenario: A failed rename keeps the text

- **WHEN** renaming a pet is rejected with `NAME_INVALID` and the player dismisses Mira's failure
- **THEN** the rename question is shown again with the text the player had typed

#### Scenario: A feeding whose answer was lost

- **GIVEN** the player fed two pets to 小風, the server did it, and the answer did not arrive
- **WHEN** Mira says `連線失敗` and the player dismisses it
- **THEN** the feeding page no longer lists the two fed pets, nothing is selected, and 小風 shows the experience it gained

#### Scenario: The contract ended meanwhile

- **GIVEN** the contract page is shown and the mercenary's last fight has ended the contract
- **WHEN** the player presses `召回休息` and dismisses Barton's failure
- **THEN** Barton's greeting for no contract is shown

#### Scenario: A fruit feeding whose answer was lost

- **GIVEN** the money shown is 500 and the player fed a 20-money fruit, the server did it, and the answer did not arrive
- **WHEN** Mira says `連線失敗`
- **THEN** the money shown becomes 480 without the player leaving the page

#### Scenario: Money is reloaded

- **WHEN** hiring is rejected with `NOT_ENOUGH_MONEY`
- **THEN** Barton says `金錢不足` and the shown money is the reloaded character's

#### Scenario: A pet was locked elsewhere

- **GIVEN** A was locked in a second session
- **WHEN** a rejected feeding of A and B reloads with A locked and B still eligible
- **THEN** Mira reports the lock, only B remains selected, the preview counts only B and no new feeding request is sent

#### Scenario: Reload after an uncertain write

- **WHEN** the response to `{"petId":7,"locked":true}` is lost and the reload also fails
- **THEN** the player can retry the read and cannot feed away or release the affected pet until the read succeeds
