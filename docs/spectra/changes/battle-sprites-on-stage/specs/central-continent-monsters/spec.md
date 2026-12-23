## MODIFIED Requirements

### Requirement: Central continent monsters have images

Each of the 43 monsters SHALL have an image in the content image manifest under the `monsters` category with the monster's id as the key, imported with the `tools/assets` import command to the existing monster image specification, and a five-frame battle sprite sheet under the `monster-battle-sprites` category with the same key, imported with the same command. The content image lookup SHALL return the monster placeholder image for a monster whose image is not in the manifest, as it does for any monster without an image. The adventure stage SHALL draw each of the 43 monsters with its own battle sprite sheet, as the `adventure-screen` capability's "Battle sprites on the stage" says; the map's monster list shows no pictures.

#### Scenario: Images are in the manifest

- **WHEN** `pnpm cli missing monsters` is run in `tools/assets` after the images are imported
- **THEN** none of `monster-1001` to `monster-1043` is listed as missing

#### Scenario: Battle sprite sheets are in the manifest

- **WHEN** `pnpm cli missing monster-battle-sprites` is run in `tools/assets` after the sheets are imported
- **THEN** the report shows 43 of 402 and none of `monster-1001` to `monster-1043` is listed as missing

#### Scenario: A monster without an image

- **GIVEN** the manifest has no image for a monster id
- **WHEN** the content image lookup is asked for that monster's image
- **THEN** it returns the monster placeholder image

#### Scenario: The adventure stage shows the monster's own sprite

- **GIVEN** the sheets of `monster-1001` to `monster-1043` are in the manifest
- **WHEN** the player meets 香茅史萊姆 (`monster-1001`) on the adventure stage
- **THEN** the stage draws the monster from the sheet `monster-battle-sprites/monster-1001`
