## MODIFIED Requirements

### Requirement: Town panorama segments

The town SHALL consist of three segments in order: the gate (segment 0), the market (segment 1) and the guild square (segment 2). The panorama image is 1344 × 756; it SHALL be scaled by kp = stage height / 756 so that it fills the stage height, and SHALL be shifted left by 0 at the gate, by 735kp − 195 at the market, and by 1344kp − 390 at the guild square (the panorama's right edge), rounded to whole stage pixels. The portrait and the compass SHALL keep using k = stage height / 844. The market SHALL hold the signs 旅館, 商店街 and 鐵舖; the guild square SHALL hold the signs 勳章所 and 任務板. Each facility sign SHALL be placed by its pin, the middle of the sign's top edge, at panorama point (x, y): the pin's stage position is (x × kp − the segment's shift, y × kp), and the sign itself SHALL NOT be scaled taken before rounding (only the panorama's own shift is rounded). The pins SHALL be 旅館 (612, 290), 商店街 (710, 375), 鐵舖 (850, 435), 勳章所 (1052, 277) and 任務板 (1033, 504). The segment signs SHALL sit at these tops: "‹ 城門口" 470kp and "公會前 ›" 560kp on the market, "‹ 市集" 620kp on the guild square; the gate's "市集 ›" sign SHALL stay at top 372. Changing segment SHALL animate the shift over 750 ms. Each segment's signs SHALL be visible and clickable only while that segment is shown.

#### Scenario: Shift amounts follow the stage height

- **WHEN** the panorama offsets are computed for a stage height
- **THEN** they match the formula

##### Example: offsets at the stage bounds

| Stage height | Market offset | Guild square offset |
| --- | --- | --- |
| 624 | 412 | 719 |
| 780 | 563 | 997 |

#### Scenario: Other segments' signs are inactive

- **WHEN** the market segment is shown
- **THEN** the gate's facility signs and the guild square's signs are hidden and do not respond to clicks

#### Scenario: Facility signs follow their pins

- **WHEN** the market or the guild square is shown
- **THEN** each facility sign's left edge is its pin's stage x minus half the sign's width and its top edge is the pin's stage y

##### Example: sign positions

| Sign | Width | Left, top at 624 | Left, top at 780 |
| --- | --- | --- | --- |
| 旅館 | 104 | 41, 239 | 16, 299 |
| 商店街 | 123 | 113, 310 | 108, 387 |
| 鐵舖 | 138 | 221, 359 | 245, 449 |
| 勳章所 | 86 | 106, 229 | 46, 286 |
| 任務板 | 86 | 90, 416 | 26, 520 |

#### Scenario: The forge sign belongs to the market

- **WHEN** the guild square is shown
- **THEN** the 鐵舖 sign is hidden and does not respond to clicks, and the 勳章所 and 任務板 signs are shown
