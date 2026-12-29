## ADDED Requirements

### Requirement: Board tells where delivery objectives come from

Every mission in the board — available, active and completed, in `GET /api/missions` and in the board returned by accepting, abandoning and completing — SHALL also carry:

- `sources` on each delivery item: how the item can be obtained, in the same shape and by the same rule as `sources` of a recipe material in the forge listing (`drops`, `shop`, `honour`, `recipeIds`, `boxes`). An item with no way to obtain it SHALL carry empty lists and nulls.
- `eggPlaces` on `deliverPet`: the places whose region egg can hatch that species — the places where the species is encountered and is hatchable — each with `placeId` and `placeName`, in the order of the world's places. A species no egg can hatch SHALL carry an empty list.

These fields SHALL be added without changing existing fields, and SHALL NOT change which missions are listed, their readiness or any check of accepting, abandoning and completing.

#### Scenario: Sources of a delivery item

- **GIVEN** a mission that asks for an item dropped at place 3 and sold by the shop at level 2
- **WHEN** the board lists the mission
- **THEN** the delivery item's `sources.drops` holds place 3, `sources.shop` holds level 2 and its price, and `sources.honour` is null

#### Scenario: Egg places of a delivery pet

- **GIVEN** a mission that asks for a pet of a species that is hatchable and is encountered at places 1 and 5
- **WHEN** the board lists the mission
- **THEN** `deliverPet.eggPlaces` holds place 1 and then place 5 with their names

#### Scenario: A species no egg can hatch

- **GIVEN** a mission that asks for a pet of a species that is not hatchable
- **WHEN** the board lists the mission
- **THEN** `deliverPet.eggPlaces` is empty

#### Scenario: The board after completing carries the same fields

- **WHEN** a mission is completed and another active mission asks for a delivery item
- **THEN** that item in the returned board carries `sources`
