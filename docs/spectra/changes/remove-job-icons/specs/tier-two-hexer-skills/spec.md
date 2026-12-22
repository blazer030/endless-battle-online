## MODIFIED Requirements

### Requirement: The hexer's images are imported when they arrive

The four job images of `job-19` — the portraits `portraits/job-19-male` and `portraits/job-19-female`, the job scene `job-scenes/job-19` and the job background `job-backgrounds/job-19` — and the skill icons of `skill-801`, `skill-802`, `skill-803` and `skill-614` SHALL be content images of their categories in the `content-assets` capability: each SHALL be imported with the specification of its category when its source image is delivered, and the content manifest is not required to list any of them before that. As long as an image is not in the manifest, every screen SHALL show the placeholder of its category in its place and SHALL NOT report a load failure. `job-19` SHALL use the seal of `job-7` and SHALL NOT have a seal of its own.

#### Scenario: The job is shown before its images arrive

- **GIVEN** a manifest without any image of `job-19`
- **WHEN** the player opens the job list on the second tier and then the detail of 咒術師
- **THEN** the row and the detail are shown with the placeholders, the seal of 術士 is used, and no load failure is reported

#### Scenario: The skills are shown before their icons arrive

- **GIVEN** a manifest without an icon of `skill-801`, `skill-802`, `skill-803` and `skill-614`
- **WHEN** the player opens the skill pages of a 咒術師
- **THEN** each of the four skills is shown with the skill placeholder and no load failure is reported

#### Scenario: A delivered image is imported with its category's specification

- **WHEN** a source image of one of the eight images is imported with `pnpm cli import` in `tools/assets`
- **THEN** `pnpm cli missing` no longer reports that image, and the images that were not delivered are still reported missing and still shown as placeholders
