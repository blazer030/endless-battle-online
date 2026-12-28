## ADDED Requirements

### Requirement: The console edits an area's published flag

The area form SHALL have a switch labelled 公開在資訊頁, on for a published area, and saving SHALL send its value as `published`. The area list SHALL show the tag 未公開 on an area whose `published` is false and no tag on a published area.

#### Scenario: Hiding an area

- **GIVEN** the area form of a published area
- **WHEN** the admin turns the switch off and saves
- **THEN** the save request carries `published` false, and the area list shows 未公開 on that area

#### Scenario: A published area has no tag

- **GIVEN** an area list whose areas are all published
- **WHEN** the list is shown
- **THEN** no row shows 未公開
