## MODIFIED Requirements

### Requirement: Load the character before entering

After signing in or registering, the screen SHALL enter a loading state in which the panel fades out and the town view moves slowly closer, and SHALL show three animated ink dots after 0.45 seconds. When the game opens with a stored access token, the first screen SHALL be the title's town view of the current time of day with three animated ink dots from the start, and SHALL NOT show the title sign, `Touch to Start` or the panel. Loading SHALL request the player's character. When a character exists, loading SHALL then request `POST /api/adventure/catch-up` (see the `adventure-catch-up` capability) and SHALL request it again for as long as the response has `offline.caughtUp` false, showing the line 結算離開期間的冒險 under the ink dots from the first such response; a failure of these requests SHALL be handled as a failure of the load. While the game is opening with a stored access token, every request of the load — the character, each `POST /api/adventure/catch-up` and the requests the character creation screen needs — SHALL be sent again 2 seconds after it fails, up to 3 times in all, the screen staying as it was; a catch-up pass that already answered SHALL NOT be sent again, a 401 SHALL NOT be sent again, and only a request that failed all 3 times is a failure of the load. The report of the response with `offline.caughtUp` true SHALL be handed to the town (see the `town-screen` capability, "The time away is reported on arriving in the town"). When a character exists and the time away is settled the screen SHALL show 歡迎回來 with the character's name over the town view the title was showing, with the sign gone, and SHALL then open the game after 2.4 seconds or at a tap, the town opening as a circle from the middle; this SHALL be the same whether loading started from signing in, registering or a stored access token. When the account has no character the character creation screen SHALL open; when the game opened with a stored access token and a request made on the way to character creation is rejected as unauthorized, this SHALL count as a failed load and the character creation screen SHALL NOT open. When the game opens with a stored access token and loading fails for any reason, including an unauthorized response, a network error or a server error, the stored token SHALL be cleared and the title screen SHALL open as in "Where the title opens after leaving the game". After signing in or registering, when the request is rejected as unauthorized the stored token SHALL be cleared and the title screen SHALL show the sign-in panel; any other failure SHALL set the town view back and show a dialogue box without a name plate, its first line 讀取失敗, reading 公會那邊沒有回音…… with the option 重試, which repeats the load.

#### Scenario: A request fails twice while opening

- **GIVEN** a stored access token whose account has a character
- **WHEN** the game opens and the character request fails twice and then answers
- **THEN** the screen keeps the ink dots throughout, the request was sent 3 times, and the load goes on to 歡迎回來

#### Scenario: A request fails three times while opening

- **WHEN** the game opens with a stored access token and one request of the load fails 3 times
- **THEN** the access token is cleared and the sign-in panel shows

#### Scenario: An expired token is not retried

- **WHEN** the game opens with a stored access token and the character request answers 401
- **THEN** the request was sent once and the sign-in panel shows

#### Scenario: Opening the game while signed in

- **GIVEN** a stored access token whose account has the character `收尾者`
- **WHEN** the game opens
- **THEN** the town view and the ink dots are shown first, without the sign and without `Touch to Start`, and then 歡迎回來 with `收尾者`

#### Scenario: Opening the game while signed in fails

- **GIVEN** a stored access token and a server that answers the character request with HTTP 500
- **WHEN** the game opens
- **THEN** the stored token is cleared and the sign-in panel is shown with an empty account and no error

#### Scenario: Signing in shows the character name

- **WHEN** the player signs in to an account that has the character `收尾者`
- **THEN** 歡迎回來 and `收尾者` are shown over the town view, and the game opens after 2.4 seconds

#### Scenario: A tap enters early

- **GIVEN** 歡迎回來 is shown
- **WHEN** the player taps the stage
- **THEN** the game opens without waiting for the 2.4 seconds

#### Scenario: Load fails and is retried

- **GIVEN** the player signed in and the character request fails with a network error
- **WHEN** the failure arrives
- **THEN** a dialogue box without a name plate shows 讀取失敗 and 公會那邊沒有回音……, and pressing 重試 requests the character again

#### Scenario: The time away is settled before the welcome

- **GIVEN** the character's first catch-up response has `offline.caughtUp` false and the second has it true
- **WHEN** the game opens with a stored access token
- **THEN** the ink dots stay with 結算離開期間的冒險 under them until the second response, and only then 歡迎回來 shows

#### Scenario: Nothing to settle

- **WHEN** the first catch-up response has `offline.caughtUp` true
- **THEN** 結算離開期間的冒險 never shows and 歡迎回來 follows as before

## ADDED Requirements

### Requirement: A long time hidden returns to the welcome

When the page becomes visible again after being hidden for 600 seconds or more while the game is open on any screen behind the welcome (the town, a facility screen, the adventure screen or its map), the client SHALL leave that screen and SHALL start the load again exactly as when the game opens with a stored access token: the town view with ink dots, the character request, the catch-up requests, 歡迎回來, and the town. A shorter time hidden SHALL change nothing here. The title, sign-in and character creation screens SHALL NOT be affected.

#### Scenario: Back after twenty minutes

- **WHEN** the page is hidden for 20 minutes while the forge is open and becomes visible
- **THEN** the forge closes, the load runs with its catch-up requests, 歡迎回來 shows, and the town opens at its gate

#### Scenario: Back after two minutes

- **WHEN** the page is hidden for 2 minutes while the forge is open and becomes visible
- **THEN** the forge stays open and no load runs
