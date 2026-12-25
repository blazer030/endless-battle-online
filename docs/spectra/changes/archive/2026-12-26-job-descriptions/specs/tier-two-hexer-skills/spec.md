## MODIFIED Requirements

### Requirement: The job pages and the skill pages name the hexer

The game frontend's job texts SHALL have an entry for `job-19` with the English name `Hexer` and the description of the table, and the four skills SHALL have the `description` of the table in the released content. The job list, the job detail and the skill pages SHALL show them as they do for the other jobs and skills.

#### Scenario: Texts

##### Example: wording

| Id | Text |
| --- | --- |
| `job-19` English name | `Hexer` |
| `job-19` description | `游走在禁忌邊緣的施法者。不追求瞬間炸裂的火力，而是擅長用劇毒與詛咒侵蝕對手，讓敵人在不知不覺中步向衰弱。` |
| `skill-801` `description` | `把調好的毒隨著咒語送進對手體內，一次比一次更深。` |
| `skill-802` `description` | `在對手身上烙下一道印記，力氣與魔力都從那裡一點一點流走。` |
| `skill-803` `description` | `咒術師走到哪裡，厄運就跟到哪裡，對手總是差那麼一點沒能撐住。` |
| `skill-614` `description` | `毒滲進骨頭裡，每一次發作都可能正中要害。` |

- **WHEN** the player opens 咒術師's detail and the four skills
- **THEN** each text of the table is shown

#### Scenario: 咒術師 is on the advancement routes of 術士 and 盜賊

- **WHEN** the player opens 術士's detail and then 盜賊's detail
- **THEN** each `進階路線` has one row for 咒術師, as the `character-screen` capability says of a job that names the job in a proficiency requirement, and 咒術師's own detail shows 術士's row under `前一階職業`
