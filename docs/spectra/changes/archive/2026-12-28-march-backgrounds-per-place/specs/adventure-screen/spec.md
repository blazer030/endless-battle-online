## MODIFIED Requirements

### Requirement: The stage background is three layers that scroll with the march

The stage background SHALL be three layers drawn back to front — far, middle and ground — each repeating horizontally without a seam. Every layer SHALL be drawn at the same scale, the ground line divided by 742, so that row 742 of the ground layer's image lies on the ground line. Each layer SHALL be shifted horizontally by the distance marched times its ratio — far 0.12, middle 0.35, ground 1 — wrapped into one drawn width of that layer: shift = −((((distance × ratio) mod width) + width) mod width), so that a distance going backward never uncovers the left edge. The drawn width SHALL be taken from the loaded image, not from a fixed number.

Every place SHALL use its own three layers: the `march-backgrounds` content images with the keys `<place id>-far`, `<place id>-mid` and `<place id>-ground` (see the `content-assets` capability, "March background images"). When any of the three is not in the content manifest, or any of the three fails to load, the stage SHALL show the shared generic three layers bundled with the game instead, all three together and never mixed with the place's own. While the place's layers are still loading the stage SHALL show the generic three layers. The stage SHALL request only the layers of the current place. The stage SHALL NOT show the `battlefields` content image of the place. Which layers a place uses SHALL be answered by one lookup in `src/render`.

#### Scenario: Which layers a place uses

##### Example: a manifest that has all three layers of places 1 and 7, and only `9-far` and `9-mid` of place 9

| Place id | Layers |
| --- | --- |
| 1 | `march-backgrounds` `1-far`, `1-mid`, `1-ground` |
| 7 | `march-backgrounds` `7-far`, `7-mid`, `7-ground` |
| 9 | the generic far, middle and ground |
| 21 | the generic far, middle and ground |

- **WHEN** the adventure stage of that place is shown
- **THEN** it shows those three layers and requests no `battlefields` image

#### Scenario: A layer fails to load

- **WHEN** the stage of place 7 is shown and `7-mid` fails to load
- **THEN** all three layers shown are the generic ones

#### Scenario: Moving to another place

- **WHEN** the player moves from place 1 to place 7
- **THEN** the layers of place 7 are requested, the layers of no other place are requested, and the generic layers are shown until those of place 7 have loaded

#### Scenario: How far each layer has shifted

##### Example: every layer drawn 800 wide

| Distance marched | Far shift | Middle shift | Ground shift |
| --- | --- | --- | --- |
| 0 | 0 | 0 | 0 |
| 100 | −12 | −35 | −100 |
| 1000 | −120 | −350 | −200 |
| −230 | −772.4 | −719.5 | −570 |

- **WHEN** the march has gone that distance
- **THEN** each layer is shifted by the value in the table, and every shift lies between −800 (exclusive) and 0 (inclusive)
