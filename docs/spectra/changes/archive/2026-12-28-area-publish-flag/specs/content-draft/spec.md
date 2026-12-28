## ADDED Requirements

### Requirement: Area records carry the published flag

An area record of `world.json` SHALL accept the optional field `published`, a boolean; a record without it SHALL be read as published. The content loader and the draft validation SHALL reject an area whose `published` is not a boolean, naming the area. Saving an area record whose `published` is true SHALL write no `published` field, and saving one whose `published` is false SHALL write `"published": false`. The admin API's area record SHALL always carry `published` as a boolean.

#### Scenario: An area without the field is published

- **GIVEN** a `world.json` whose area `central` has no `published` field
- **WHEN** the content is loaded
- **THEN** the area `central` is published

#### Scenario: A hidden area is written with the field

- **GIVEN** a draft whose area `hidden` is published
- **WHEN** the admin saves the area with `published` false
- **THEN** the draft's `world.json` has `"published": false` on that area, and reading the area back gives `published` false

#### Scenario: A published area is written without the field

- **GIVEN** a draft whose area `hidden` has `"published": false`
- **WHEN** the admin saves the area with `published` true
- **THEN** the draft's `world.json` has no `published` field on that area

#### Scenario: A flag that is not a boolean is rejected

- **GIVEN** a `world.json` whose area `central` has `"published": "no"`
- **WHEN** the content is loaded
- **THEN** loading fails with a message that names the area `central` and the field `published`

### Requirement: The content sheet carries the published flag

`tools/content-sheet` SHALL export an area's `published` as a column of the areas sheet, empty for an area without the field and `false` for an area that has `"published": false`, and SHALL import the column back so that exporting and importing an unchanged sheet leaves `world.json` byte for byte the same.

#### Scenario: Round trip of a hidden area

- **GIVEN** a `world.json` with one area without `published` and one with `"published": false`
- **WHEN** the content is exported to a sheet and the unchanged sheet is imported back
- **THEN** `world.json` is unchanged
