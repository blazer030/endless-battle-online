## MODIFIED Requirements

### Requirement: Honour layout follows the stage height

With stage height H and kp = H / 756, the reveal centre SHALL be (390 − 292kp, 277kp + 19); the medal case SHALL be 330 + (H − 624) × 0.282 wide, 0.47 of its width tall, centred, and 20 + (H − 624) × 0.051 above the stage bottom; the rack SHALL start 50 from the top and its height SHALL be the case's top edge minus 112. Values SHALL be rounded to whole pixels. The rack list and the parchment's upper part SHALL scroll inside their areas, and the page SHALL NOT scroll.

#### Scenario: Layout at the two ends

- **WHEN** the stage height is 624 or 780
- **THEN** the layout follows the table below

##### Example: layout by height

| H | Reveal centre | Case | Case bottom gap | Case top | Rack height |
| --- | --- | --- | --- | --- | --- |
| 624 | (149, 248) | 330 × 155 | 20 | 449 | 337 |
| 683 | (126, 269) | 347 × 163 | 23 | 497 | 385 |
| 720 | (112, 283) | 357 × 168 | 25 | 527 | 415 |
| 780 | (89, 305) | 374 × 176 | 28 | 576 | 464 |
