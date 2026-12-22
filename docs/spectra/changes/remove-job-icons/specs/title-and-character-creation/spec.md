## MODIFIED Requirements

### Requirement: Job introduction book

Tapping the 職業 row SHALL open the job introduction book showing the first-tier jobs from `GET /api/public/jobs`, one page per job selected by bookmarks. Each bookmark SHALL show its job's name written horizontally and SHALL NOT show an icon. A page SHALL show the job's name, portrait, role, description, growth per level as six values in the order HP, SP, 力量, 智力, 敏捷, 精神 (each as `+minimum～maximum`, or `+N` when both ends are equal) with the job's main stat highlighted, and every skill the job teaches with its prerequisite (or 入門 when it has none) and its one-line description from the skill content. The book SHALL NOT show a skill's maximum level or per-level effect summaries, because it introduces what each job is like rather than how to train its skills. The portrait SHALL be the content image `portraits/<job id>-female` when 性別 is 女 and `portraits/<job id>-male` otherwise, falling back to the portrait placeholder when missing. Pressing 就職 SHALL fill the 職業 row with the shown job's name, without an icon, and close the book. The book SHALL NOT show a job icon anywhere.

#### Scenario: Female portrait

- **WHEN** 性別 is 女 and the book shows 術士 (`job-7`)
- **THEN** the page shows the content image `portraits/job-7-female`

#### Scenario: Skill entries

- **WHEN** the book shows 戰士 (`job-6`)
- **THEN** 爆氣 is marked 入門 with the description 爆發體內的鬥氣，接下來幾回合物理傷害提升。, 防禦心得 shows its prerequisite 爆氣 Lv3, and no 最高 Lv or level summary appears

#### Scenario: Growth of 戰士

- **WHEN** the book shows 戰士 (`job-6`)
- **THEN** the growth shows HP `+40～60`, SP `+2～4`, 力量 `+2～3` highlighted, 智力 `+0～1`, 敏捷 `+1` and 精神 `+1`

#### Scenario: Bookmarks carry the job names

- **GIVEN** the first-tier jobs 戰士, 術士, 盜賊 and 樂手
- **WHEN** the book opens
- **THEN** the four bookmarks read 戰士, 術士, 盜賊 and 樂手, none of them contains an image, and pressing the 盜賊 bookmark shows the 盜賊 page

#### Scenario: The page heading has no icon

- **WHEN** the book shows 戰士 (`job-6`)
- **THEN** the heading shows the name 戰士 and its English name and contains no image
