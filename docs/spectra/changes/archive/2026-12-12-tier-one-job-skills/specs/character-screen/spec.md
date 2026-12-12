## ADDED Requirements

### Requirement: Skill icons sit in rounded square frames

Every place that shows a skill icon SHALL show it filling a rounded square frame drawn by the page, not a round frame image: the skill cards and the learned-skill popup of the character screen, the skill rows and mastery card of the job pages, the skill rail and the skill slot sheet of the adventure screen, and the weapon skill in the bag's item detail. The frame colour SHALL tell the kind: one colour for active skills, one for passive skills and one, with a glow, for mastery skills of either slot type; the weapon skill in the bag SHALL use the active frame. The icon SHALL be the content image of the skill, cropped to cover the inside of the frame, and SHALL fall back to the skill placeholder when the image is missing or fails to load. While the adventure screen's skill overview is loading, a filled seal of the skill rail SHALL show the frame without an icon. A mastery skill that the character has not gained SHALL be shown on its job page dimmed, with a faint frame and no glow. The round frame images SHALL no longer be used or preloaded.

#### Scenario: Frames tell the kind

##### Example: skill and frame

| Skill | Where | Frame |
| --- | --- | --- |
| 重斬 (active) | character screen skill card | active |
| 鐵壁 (passive) | character screen skill card | passive |
| 不屈 (passive, mastery) | adventure skill rail | mastery |
| 魔力奔流 (active, mastery) | job page mastery card | mastery |
| a weapon's skill | bag item detail | active |

#### Scenario: A skill without an image

- **WHEN** a skill whose id has no image in the content manifest is shown in any of these places
- **THEN** the frame shows the skill placeholder
