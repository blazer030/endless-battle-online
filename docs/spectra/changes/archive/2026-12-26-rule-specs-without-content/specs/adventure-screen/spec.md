## MODIFIED Requirements

### Requirement: The location bar shows the stars of the current area

When `areaStars.total` is above 1, the location bar SHALL show, between the location and the arrow, one star picture followed by the number of stars selected for the area of the current place (one picture and a number, also when the number is 1), taken from `areaStars` of the latest response among the settlements (`POST /api/adventure/offline`, `POST /api/adventure/advance`), a move, a change of stars and a liberation; when `total` is 1 it SHALL show neither. While `areaStars.liberationReady` is true the star SHALL be marked as ready to liberate, and SHALL carry no mark otherwise. The star, the number and the mark SHALL be display only: clicking the bar SHALL still open the map, and the stars SHALL NOT be changeable from the bar. The bar SHALL keep its one-line height in every place, and the bar with the longest location name of the content and the stars SHALL NOT touch the back control or the settings gear. Their placement and look SHALL follow the Design Source of this change's design.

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
