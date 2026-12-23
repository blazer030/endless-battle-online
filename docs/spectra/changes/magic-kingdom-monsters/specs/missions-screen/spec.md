## MODIFIED Requirements

### Requirement: Notice board pages

The cork notice board SHALL have two pages, "每日委託" and "一般委託". Two title papers SHALL sit side by side at the board's top edge, "每日委託" on the left and "一般委託" on the right; the current page's paper SHALL be in front and the other page's paper behind it, dimmed and tilted. Clicking the paper behind SHALL switch to its page. A horizontal swipe of more than 40 px on the board SHALL also go to the next or previous page and SHALL NOT open a slip; there is no wrap-around. No text SHALL explain how to switch pages.

The paper behind SHALL show a red count when its page has missions the player can accept: for the daily page, the available daily missions (not completed today and not in hand); for the regular page, all available regular missions. A count of 0 SHALL NOT be shown, and the current page's paper SHALL NOT show a count.

Each time the missions screen is opened from the guild square, the board SHALL open on the daily page when the daily page lists at least one slip (available or completed today), and on the regular page otherwise. The page SHALL be chosen when the board first loads; while loading, the daily paper SHALL be in front and no count SHALL be shown.

Each slip on the board SHALL show the mission title without the "[每日]" prefix, the giver, "Lv N" and a kind label: "討伐" when the mission has kill targets, otherwise "寵物" when it asks for a pet, otherwise "交付".

#### Scenario: Swipe to the regular page

- **WHEN** the player swipes left by 60 px on the daily page
- **THEN** the regular page is shown and no mission sheet opens

#### Scenario: Click the paper behind

- **GIVEN** the daily page is shown
- **WHEN** the player clicks the "一般委託" paper
- **THEN** the regular page is shown and the "一般委託" paper is in front

#### Scenario: Opening page and counts

| Character | Board | Opens on | Count on the paper behind |
| --- | --- | --- | --- |
| Lv 20, no daily open | 7 available regular | regular | none (daily has 0) |
| Lv 150 | 3 daily available, 21 regular available | daily | 一般委託 21 |
| Lv 150, on the regular page | same | — | 每日委託 3 |
| Lv 150, every unlocked daily in hand | 21 regular available | regular | none |
| Lv 150, one daily completed today, the rest in hand | 21 regular available | daily | 一般委託 21 |

#### Scenario: Kind label and title

| Mission | Board slip |
| --- | --- |
| daily `[每日]討伐任務` | title 討伐任務, kind 討伐 |
| `mission-1` (delivers 蜘蛛絲) | title 製作漁網, kind 交付 |
| `mission-85` (asks for a pet) | kind 寵物 |
