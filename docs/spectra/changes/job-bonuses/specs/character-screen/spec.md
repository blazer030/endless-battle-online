## MODIFIED Requirements

### Requirement: Job detail

The job detail SHALL replace the list with a "職業列表" back button that returns to the list on that job's tier. It SHALL show the job's background image, the English name in script, the portrait for the character's sex (darkened when the job is locked, or the job icon and `立繪待補` when there is none), and a panel with the job icon, name and `Class <roman> <rank>`, `熟練度 N%` with `value / 3,500` and a bar, and the job's description. Below the panel a "轉職" button SHALL be disabled with the text `目前職業` for the current job, disabled with the line `還有 N 項條件未達成` for a locked job (N is the number of unmet conditions), and enabled otherwise. A parchment SHALL first show `成長與補正`, one card with two parts: `每升一級` with six growth ranges in one row in the order HP, SP, 力量, 智力, 敏捷, 精神 as `+min–max` (`+N` when both ends are equal; the job's main stat highlighted), and `職業補正` with the job's `bonuses`, four to a row, in the fixed order 力量, 智力, 敏捷, 精神, 命中, 迴避, 物理暴擊, 魔法暴擊, 物理暴擊抵抗, 魔法暴擊抵抗, 魔法抵抗, 異常狀態抵抗, 物理護甲, 魔法護甲, each as its name above its value — `+N%` or `−N%` for a percent bonus and `+N` or `−N` for a flat bonus, the minus sign being U+2212 — positive values in the positive colour and negative values in the negative colour, or `無` when the job has no bonus. The parchment SHALL then list `職業技能`: one card per skill with its disc, name, `主動` or `被動`, `Lv N / M` (or `未學・最高 Lv M` when not learned) and description; pressing a card SHALL expand one line per level from 1 to M with that level's detail rows, highlighting the character's current level, with `前置技能：<name> Lv N` first when the skill has one. A tier I job SHALL then list `進階路線` with a row for each job whose parent it is; a higher tier job SHALL list `轉職條件` with one line per condition (角色等級 `current / unlockLevel`, `<parent name>熟練度 current / required`, and each stat requirement), each marked ✓ or ✕, followed by `前一階職業` and the parent job's row. Rows here SHALL open their job's detail like list rows. The parchment's seal SHALL be the tier I ancestor's seal.

Scrolling up SHALL first raise the parchment over the portrait until its torn edge sits directly below the back button, with the seal fully visible; from there further scrolling SHALL move only the parchment's content, which SHALL be cut off below the seal instead of passing under it, while the torn edge and the seal stay in place. Scrolling down SHALL first return the content to its top and only then lower the parchment. One continuous drag SHALL carry from one stage into the other. Opening another job's detail SHALL start with the parchment lowered and its content at the top.

#### Scenario: Current job

- **WHEN** a 戰士 opens 戰士's detail
- **THEN** the button reads `目前職業` and is disabled, and `進階路線` lists 狂戰士 and 騎士

#### Scenario: Locked advanced job

- **GIVEN** a level 120 戰士 with 1,000 戰士 proficiency
- **WHEN** the player opens 狂戰士's detail
- **THEN** the button is disabled with `還有 2 項條件未達成`, and `轉職條件` shows ✕ 角色等級 `120 / 150` and ✕ 戰士熟練度 `1,000 / 3,500`

#### Scenario: Skill levels

- **WHEN** a character with 爆氣 at level 6 expands 爆氣 in 戰士's detail
- **THEN** ten level lines are shown and the Lv 6 line is highlighted

#### Scenario: Learning updates the job detail

- **WHEN** the player upgrades 爆氣 from Lv 6 on the skills page and then opens 戰士's detail
- **THEN** 爆氣 shows `Lv 7 / 10`

#### Scenario: Bonuses of 狂戰士

- **GIVEN** 狂戰士 with bonuses strength +15%, physical critical +15% and spirit −10%
- **WHEN** the player opens 狂戰士's detail
- **THEN** `職業補正` shows 力量 `+15%`, 精神 `−10%` and 物理暴擊 `+15%` in that order, the first and third in the positive colour and the second in the negative colour

#### Scenario: A job without bonuses

- **WHEN** the player opens the detail of a job with no bonuses
- **THEN** `職業補正` shows `無`

#### Scenario: A flat bonus has no percent sign

- **WHEN** the player opens the detail of a job with a flat strength bonus of 10
- **THEN** `職業補正` shows 力量 `+10`

#### Scenario: The parchment stops below the back button

- **WHEN** the player scrolls 戰士's detail up as far as it goes
- **THEN** the seal is fully visible below the back button and the last row of the parchment's content is visible

#### Scenario: Scrolling back returns the content first

- **GIVEN** the parchment raised and its content scrolled down
- **WHEN** the player scrolls down
- **THEN** the content returns to its top before the parchment starts to lower

#### Scenario: Growth of 狂戰士

- **WHEN** the player opens 狂戰士's detail
- **THEN** `每升一級` shows HP `+45–70`, SP `+2–4`, 力量 `+3–5` highlighted, 智力 `+0–1`, 敏捷 `+1–3` and 精神 `+1–2`

### Requirement: Job change from the job detail

Pressing an enabled "轉職" button SHALL first load `GET /api/inventory` behind the shared waiting ink dots and check whether the change would make equipment newly inactive (see "Confirmation before equipment becomes inactive" in the `action-feedback` capability); when the inventory cannot be loaded the screen SHALL keep its state and show the shared failure popup with `連線失敗`. When equipment would become newly inactive the shared confirmation popup SHALL be shown, and the change SHALL continue only after its "轉職" button is pressed. The change SHALL send `POST /api/jobs/change` with the job id, with the shared waiting ink dots (see the `action-feedback` capability). The `轉職成功` popup SHALL NOT list inactive equipment. On success the screen SHALL, after the dots are removed, use the returned character, reload `GET /api/skills` and `GET /api/jobs` (keeping the previous data for any that fails), stay on the same detail, and show a `轉職成功` popup with the job's scene image behind the portrait bust for the character's sex (or the job icon and `立繪待補`), the English name in script, the job icon and name, `Class <roman>・<rank>`, and one "確定" button that a press outside also closes. Behind the popup the registration card, the portrait, the skills page's current job and the job list SHALL already show the new job. On failure the screen SHALL keep its state and show the shared failure popup with the text of the first known reason — `已是目前職業` for `SAME_JOB`, `等級不足` for `LEVEL_TOO_LOW`, `前置職業熟練度不足` for `PARENT_PROFICIENCY_TOO_LOW`, `<stat name>不足` for `STAT_TOO_LOW:<stat>` — or `連線失敗` when there is no response or no known reason.

#### Scenario: Successful change

- **GIVEN** a level 162 戰士 with 3,500 戰士 proficiency
- **WHEN** the player presses "轉職" on 狂戰士's detail and the request succeeds
- **THEN** the `轉職成功` popup shows 狂戰士 and `Class II・正式`, the detail's button reads `目前職業`, and after closing the popup and the job list the card shows 狂戰士

#### Scenario: Server rejection

- **WHEN** the change fails with `LEVEL_TOO_LOW`
- **THEN** the failure popup shows `等級不足` and the character is unchanged

#### Scenario: No response

- **WHEN** the change request gets no response
- **THEN** the failure popup shows `連線失敗`

#### Scenario: A change that makes equipment inactive asks first

- **GIVEN** a character whose boots would become inactive as 術士
- **WHEN** the player presses "轉職" on 術士's detail
- **THEN** `POST /api/jobs/change` is not sent and the confirmation popup lists the boots

#### Scenario: Confirming goes on to the certificate

- **GIVEN** the confirmation popup for changing to 術士
- **WHEN** the player presses its "轉職" and the request succeeds
- **THEN** the `轉職成功` popup shows 術士 without any list of equipment, and closing it shows no other popup

#### Scenario: Cancelling keeps the job

- **GIVEN** the confirmation popup for changing to 術士
- **WHEN** the player presses "取消"
- **THEN** no change request is sent and the detail still offers "轉職"

#### Scenario: The inventory cannot be loaded

- **WHEN** the player presses "轉職" and `GET /api/inventory` gets no response
- **THEN** the failure popup shows `連線失敗` and no change request is sent
