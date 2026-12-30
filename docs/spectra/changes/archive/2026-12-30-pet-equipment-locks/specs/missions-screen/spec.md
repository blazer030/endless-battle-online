## MODIFIED Requirements

### Requirement: Missions in hand cards

The panel SHALL show one card per `activeLimit` (3 while the board has not arrived), side by side in equal widths: the active missions in acceptance order, then empty cards that cannot be pressed. A card SHALL show the picture of the mission's first objective, the title without `[每日]`, a `每日` tag for a daily mission, the first objective that is not yet met with its progress, and a progress bar. Pressing a card SHALL open that mission's page.

The objective line SHALL be `<monster> <progress>/<count>` for a kill target, `<item> <owned>/<quantity>` (owned capped at quantity) for a delivery item, `寵物 攜帶中` for an unlocked matching carried pet, `寵物 已鎖定` for a locked match or `寵物 未攜帶` otherwise, and `<skill> Lv<learned>/<level>` (`<skill> 未學會` when not learned) for a required skill. The progress bar SHALL be the sum of met amounts over the sum of needed amounts, counting kills and eligible delivery quantities by number and the pet and skill as 1 each. A locked pet SHALL contribute zero progress. When the mission is ready the card SHALL take the ready look and its line SHALL read `可交付` for a mission with a delivery or a pet and `達成` otherwise; a mission that only lacks its required skill level SHALL NOT take the ready look.

#### Scenario: Cards and empty cards

- **GIVEN** two active missions and `activeLimit` 3
- **WHEN** the panel is shown
- **THEN** it reads `進行中 2 / 3` and shows two mission cards followed by one empty card

#### Scenario: Only the skill is missing

- **GIVEN** an active mission whose kills are full and whose required skill 爆氣 Lv3 is learned at Lv2
- **WHEN** the panel is shown
- **THEN** its card reads `爆氣 Lv2/3` and does not take the ready look

##### Example: the line of a card

| Mission | Line |
| --- | --- |
| kill 泥蟾 4 of 10, deliver 月光花 0 of 1 | 泥蟾 4/10 |
| kill 泥蟾 10 of 10, deliver 月光花 0 of 1 | 月光花 0/1 |
| kill 泥蟾 10 of 10, deliver 月光花 1 of 1 | 可交付 |
| kill 泥蟾 10 of 10, nothing else | 達成 |
| pet 草原飛兔 not carried | 寵物 未攜帶 |

#### Scenario: A locked match is not ready

- **WHEN** a card has only a locked carried pet to deliver
- **THEN** it reads `寵物 已鎖定`, the progress bar is empty and no ready tag appears

### Requirement: Mission page

A mission's page SHALL have a fixed heading, a scrolling content and, unless it is a completed view, a fixed action row. The heading SHALL show the picture of the first objective, the title without `[每日]`, `Lv <level>`, `委託者　<giver>`, and for a daily mission a `每日` tag and `N 小時後重置` (as on the tab row; on the completed view of a daily mission completed in the current period as well). When an active mission is ready the heading SHALL also carry a `可交付` or `達成` tag by the same rule as its card. For a mission not yet accepted the heading SHALL list its conditions other than the level as outlined tags: `限<job>`, `限男性` or `限女性`, `限<birth>出身`, `先完成「<title>」`.

The content SHALL show the description with its line breaks, every objective and the rewards. Objectives SHALL read `擊敗 <monster>`, `交付 <item>`, `交付寵物 <species>` and `技能 <skill> Lv<level>`. Before accepting, a kill and a delivery SHALL show `×<count>` and a pet SHALL show `寵物`; once accepted they SHALL show `<progress> / <count>`, `<owned> / <quantity>` (owned capped at quantity) and `攜帶中` for an unlocked match, `已鎖定` for a locked match or `未攜帶` otherwise, in the met colour when met and the failure colour when not. A required skill SHALL show `目前 Lv<learned>` or `未學會` in the failure colour while it is not met, before accepting as well. Rewards SHALL be rows: `經驗`, `金錢` and `技能 <skill> Lv<level>` as name and value; each item with its picture and `×<quantity>`; a pet with its picture and `寵物 Lv <level>`.

The action row of an available mission SHALL show `手邊 <active count> / <activeLimit>` and the button `接取`; with `activeLimit` missions in hand the button SHALL be disabled and the text SHALL read `手邊已有 <activeLimit> 張` in the failure colour. The action row of an active mission SHALL show `放棄` and `交付` (when the mission has a delivery or a pet) or `完成`; that button SHALL be disabled until the mission is ready. A completed view SHALL show the giver's completion message when there is one and the mission's rewards, and no action row.

A locked matching carried pet SHALL be unmet, show only its lock status without directions and keep `交付` disabled. Item progress SHALL use the eligible quantity from the board. While a required board reload is pending on a delivery page, the shared waiting layer and keyboard guards SHALL prevent item and pet submissions without changing the button appearance. The failure dialogue SHALL remain dismissible.

#### Scenario: Page of an available mission

- **WHEN** the player opens an available regular mission limited to 戰士 that needs 「收集木材」 first, with 2 of 3 missions in hand
- **THEN** the heading shows the tags `限戰士` and `先完成「收集木材」`, the objectives show `×` counts, and the action row shows `手邊 2 / 3` and an enabled `接取`

#### Scenario: Hand is full

- **WHEN** the player opens an available mission with 3 of 3 missions in hand
- **THEN** `接取` is disabled and the row reads `手邊已有 3 張`

#### Scenario: Page of an active mission that is not ready

- **GIVEN** an active mission with kill 泥蟾 4 of 10
- **WHEN** the player opens it from its card
- **THEN** the objective reads `4 / 10` in the failure colour, no condition tag is shown, and `完成` is disabled

#### Scenario: Daily mission shows its reset

- **GIVEN** a ready daily mission in hand and 5 hours 10 minutes until the reset
- **WHEN** the player opens its page
- **THEN** the heading shows `每日`, `6 小時後重置` and `達成` or `可交付`

#### Scenario: Completed view

- **WHEN** the player opens a mission from the completed list
- **THEN** the page shows the giver's completion message and the rewards, has no action row, and its back control reads `已完成`

#### Scenario: Explain why a carried pet is ineligible

- **WHEN** the player opens a mission targeting their locked carried pet
- **THEN** the page shows `已鎖定` without instructions with `交付` disabled

### Requirement: Accept, abandon and complete are answered by Lise

Pressing `接取`, `放棄`, `交付` or `完成` SHALL bring Lise and the dialogue box to the front with what is behind dimmed. `接取` SHALL send the accept at once. `放棄` SHALL first ask `要放回佈告欄嗎？` — followed by `／討伐的數量會重新算喔。` when the mission has a kill target — with a card of the mission's objectives and their progress and the options `放棄` and `取消`. `交付` of a mission that asks for a pet SHALL first ask `要把<species>交給委託者嗎？／交出去就不會回來了喔。` with the options `交出去` and `取消`; other missions SHALL be sent at once. While options are shown, pressing the dialogue box or the background SHALL do nothing; `取消` SHALL return to the mission's page.

Sending SHALL use the shared action waiting (see the `action-feedback` capability). The result SHALL be spoken by Lise with a subject line and a line:

| Result | Subject | Line | Then |
| --- | --- | --- | --- |
| accepted | `接下委託` | `「<title>」就拜託您了，／路上小心！` | panel |
| abandoned | `放棄委託` | `好的，這張先放回佈告欄囉。` | panel |
| completed | `完成委託` | `辛苦了！／委託者的謝禮已經幫您收好了。` | panel |
| `ITEMS_MISSING` | `東西不夠` | `交付的東西／好像還差一點呢……` | page |
| `OBJECTIVE_INCOMPLETE` | `還沒達成` | `討伐的數量／好像還差一點呢……` | page |
| `PET_LOCKED` | `寵物已鎖定` | `這隻寵物無法交付。` | page |
| `PET_MISSING` | `沒帶寵物` | `咦，您身邊／沒有帶著<species>呢……` | page |
| `SKILL_TOO_LOW` | `技能等級不足` | `<skill>要練到 Lv<level> 才行喔。` | page |
| `BAG_FULL` | `背包滿了` | `哎呀，<category>的格子已經滿了……／先整理一下再來吧。` | page |
| `PETS_FULL` | `獸欄已滿` | `獸欄已經住滿了，／新夥伴沒地方住呢……` | see "Stable full on completion" |
| `TOO_MANY` | `手邊已滿` | `您手邊已經有 <activeLimit> 張委託了喔。` | page |
| `MISSION_NOT_ACTIVE` | `委託不在手邊` | `這張委託／已經不在您手上了呢……` | page |
| any other reason, or no response | `沒有送出` | `咦，剛剛沒送出去……／再試一次吧？` | page |

`<title>` is the title without `[每日]`; `<category>` is the category label of the reward items when they all share one category, otherwise `背包`. When a request fails with several reasons, Lise SHALL speak the first reason in the table order. Success subjects SHALL be marked as success and failure subjects as failure. Results have no options: pressing the dialogue box or the background SHALL go where the last column says — the mission panel on the tab the mission belongs to, or back to the same mission's page.

After a success the screen SHALL use the returned board. The completed result SHALL show a card with the giver's completion message when there is one and the rewards of this completion: `經驗`, `金錢` when money is given, each item with `×<quantity>`, the skill as `技能 <skill> Lv<level>` — as a faded row with the name `<skill> Lv<level>` and the value `已經學會` when `skillGranted` is false — and the pet with `寵物 Lv <level>`. The returned character SHALL replace the screen's character. When levels were gained, the level-up popup SHALL be shown after the completed result is dismissed. After a failed action other than a missing response the screen SHALL load the board again; when the mission is no longer on the loaded board, the mission panel SHALL be shown in place of its page.

#### Scenario: Accept returns to the panel

- **WHEN** the player presses `接取` on 「討伐沼原惡狼」 and the accept succeeds, then presses the dialogue box
- **THEN** Lise said `「討伐沼原惡狼」就拜託您了，／路上小心！` under `接下委託`, and the panel shows the mission as a card in hand and no longer in the list

#### Scenario: Abandon asks first

- **WHEN** the player presses `放棄` on an active mission with a kill target
- **THEN** Lise asks `要放回佈告欄嗎？／討伐的數量會重新算喔。` with `放棄` and `取消`, and no request is sent until `放棄` is chosen

#### Scenario: Handing over a pet asks first

- **WHEN** the player presses `交付` on a ready mission that asks for 草原飛兔
- **THEN** Lise asks `要把草原飛兔交給委託者嗎？／交出去就不會回來了喔。` with `交出去` and `取消`, and `取消` returns to the page without a request

#### Scenario: Completion card

- **GIVEN** a ready mission that gives 500 experience, 月光花 ×2 and the skill 連擊 Lv1, which the character already knows
- **WHEN** the player completes it
- **THEN** the card lists `經驗 500`, 月光花 `×2` and the faded row `連擊 Lv1` `已經學會`

#### Scenario: Level-up after the result

- **WHEN** a completion raises the character from level 8 to 9 and the player presses the dialogue box on the completed result
- **THEN** the mission panel is shown and the level-up popup opens over it

#### Scenario: Bag full names the category

- **GIVEN** a ready mission whose only reward item is a material and the bag's material slots are full
- **WHEN** the player completes it
- **THEN** Lise says `哎呀，材料的格子已經滿了……／先整理一下再來吧。` under `背包滿了`, and pressing the dialogue box shows the same mission's page with `完成` or `交付` still enabled

#### Scenario: No response

- **WHEN** an accept gets no response
- **THEN** Lise says `咦，剛剛沒送出去……／再試一次吧？` under `沒有送出` and the page is shown again afterwards

#### Scenario: A stale hand-in fails safely

- **WHEN** the player confirms delivery after another session locks the matching carried pet
- **THEN** Lise reports `寵物已鎖定`, the board is reloaded, and no second delivery is sent
