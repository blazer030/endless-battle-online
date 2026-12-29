## MODIFIED Requirements

### Requirement: Enter and leave the companions screen

Clicking "同伴" at the town gate SHALL open the companions entrance with a circular reveal of 0.55 seconds centred on the stage point (307, 317). The entrance's back button "城門" SHALL close it toward the same point and show the town at the gate segment with the latest character. The other pages SHALL each have a back button that goes one step back and is labelled with where it leads: `同伴` on Mira's greeting, on the pet list, on Barton's greeting; `寵物` on the pet information page; the pet's name on the fruit page and on the feeding page; `傭兵所` on the roster and on the contract page; `契約` on the place list. The companions screen SHALL make no adventure requests.

The game screen SHALL also be able to open the companions screen directly at the pet list, without the entrance and without Mira's greeting: the bag does so from `去獸欄` (capability `bag-screen`) and the missions screen does so from `去獸欄` (capability `missions-screen`). While the pet list was opened this way its back button SHALL read `背包` or `任務板` and pressing it SHALL show the bag at its item category, or the missions screen, with the latest character; every page under the list SHALL behave as when it is opened from the entrance.

#### Scenario: Back from the entrance

- **WHEN** the player opens "同伴" and presses "城門"
- **THEN** the town is shown at the gate segment

#### Scenario: Back from the pet list

- **WHEN** the player opens the stable from the entrance, dismisses Mira's greeting and presses "同伴" on the pet list
- **THEN** the entrance is shown

#### Scenario: The pet list opened from the bag

- **WHEN** the bag opens the companions screen from `去獸欄`
- **THEN** the pet list is shown at once without Mira's greeting, its back button reads `背包`, and pressing it shows the bag at its item category

#### Scenario: Pages under a list opened from the bag

- **WHEN** the pet list was opened from the bag, the player opens a pet, presses `寵物` and then `背包`
- **THEN** the pet list is shown first and then the bag

#### Scenario: The pet list opened from the missions screen

- **WHEN** the missions screen opens the companions screen from `去獸欄` and the player presses `任務板` on the pet list
- **THEN** the missions screen is shown at its mission panel
