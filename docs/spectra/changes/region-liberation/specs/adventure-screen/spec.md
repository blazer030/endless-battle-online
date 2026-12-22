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
