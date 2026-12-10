## MODIFIED Requirements

### Requirement: Mission board layout follows the stage height

For stage height H (624 to 780), the screen SHALL lay out as follows, rounded to whole pixels: hand slip height hh = 128 + (H − 624) × 0.256; hand bottom margin 8 + (H − 624) × 0.051; hand top = H − margin − hh; board top 46 and board height = hand top − 94; board slip row height min(112, (board height − 140) / 3). The reveal centre SHALL be the centre of the mission board sign on the guild square: with kp = H / 756, x = 390 − 311kp, y = 504kp + 19.

#### Scenario: Layout at the extremes

| H | Board height | Row height | Hand top | Hand height | Hand margin | Reveal centre |
| --- | --- | --- | --- | --- | --- | --- |
| 624 | 394 | 85 | 488 | 128 | 8 | (133, 435) |
| 683 | 435 | 98 | 529 | 143 | 11 | (109, 474) |
| 720 | 460 | 107 | 554 | 153 | 13 | (94, 499) |
| 780 | 502 | 112 | 596 | 168 | 16 | (69, 539) |
