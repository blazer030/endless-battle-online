## MODIFIED Requirements

### Requirement: Room detail and booking

Clicking a room card SHALL slide up a detail sheet with the badge, name, effect, cost and a seal button "入住"; clicking outside the sheet or its close button SHALL close it. When a different room is in effect the sheet SHALL show `會取代目前的<room name>（<effect>，剩 <remaining>）`; when the same room is in effect it SHALL show `正在住這間，剩 <remaining>`, both in that remaining time format. When the money is less than the cost, the cost SHALL be marked as insufficient and the seal SHALL be disabled. Pressing the seal SHALL send the booking with the shared waiting ink dots (see the `action-feedback` capability): the stage blocks every click at once and the ink dots appear when the answer takes longer than 0.45 seconds; the seal SHALL keep its look while waiting. A successful booking SHALL, after the waiting layer is removed, replace the banner with the booked stay, update the money, close the sheet and report the new character to the game screen.

#### Scenario: Booking succeeds

- **WHEN** a level 6 character with 1,000 money and no stay books `apprentice-loft`
- **THEN** the banner shows `學徒閣樓`, the money shows `400`, the sheet closes and the innkeeper says `學徒閣樓收拾好了，好好睡一覺吧！`

#### Scenario: Slow booking shows the waiting ink dots

- **WHEN** the player presses "入住" and the booking has not answered after 0.45 seconds
- **THEN** the waiting ink dots named `等待中` are shown, and the sheet closes and the innkeeper speaks only after the answer arrives and the ink dots are removed

#### Scenario: Not enough money in the sheet

- **WHEN** a level 6 character with 500 money opens `apprentice-loft` (600)
- **THEN** the cost is marked insufficient and the seal "入住" is disabled

#### Scenario: Replacing another room

- **WHEN** a stay in `fighters-bunk` has 1:42 left and the player opens `apprentice-loft`
- **THEN** the sheet shows `會取代目前的鬥士通鋪（物理傷害 ×1.05，剩 01:42）`
