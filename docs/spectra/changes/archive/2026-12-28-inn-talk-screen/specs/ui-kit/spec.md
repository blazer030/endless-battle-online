## ADDED Requirements

### Requirement: Dialogue subject line

The dialogue box SHALL accept an optional subject: a name and a note shown on one line above the speaker's line, the name first. It is for a confirmation that names what is being confirmed (for example a room and its effect). A dialogue box given no subject SHALL show no such line. A dialogue box SHALL NOT be given a subject and a result at the same time.

#### Scenario: A confirmation names its subject

- **WHEN** a dialogue box is given the subject name `學徒閣樓` with the note `經驗 ×1.10・8 小時` and the line `床已經鋪好囉，／要住下來嗎？`
- **THEN** `學徒閣樓` and `經驗 ×1.10・8 小時` are shown above the line

#### Scenario: No subject

- **WHEN** a dialogue box is given only a line
- **THEN** only the name plate and the line are shown

### Requirement: Panel title aside

A panel with a title SHALL accept optional content shown at the right end of its title row, on the same line as the title. A panel given none SHALL show the title alone.

#### Scenario: A title with an aside

- **WHEN** a panel titled `客房` is given the aside `一次 8 小時`
- **THEN** the title row shows `客房` and `一次 8 小時`

### Requirement: Slider off position

A slider SHALL accept an option that treats its minimum as off. With that option and the value at the minimum, the handle SHALL be drawn in grey and the track SHALL show no fill; at any other value, and without the option, the slider SHALL look as described in "Slider and progress bar". The option SHALL NOT change which values the slider reports.

#### Scenario: Off at the minimum

- **WHEN** a slider from 0 to 100 in steps of 5 that treats its minimum as off is at 0 and the player presses "+"
- **THEN** 5 is reported, as it is without the option

### Requirement: Large panel button

The flat panel button SHALL accept a large size for the main action of a panel: 44 pixels high with the serif button lettering, its width given by the caller, in the same kinds and with the same disabled behaviour as the flat panel button of "Panel and action bar". A flat panel button given no size SHALL look as before.

#### Scenario: A large primary action

- **WHEN** a large flat panel button of kind `primary` reading `確認` is disabled
- **THEN** it is exposed as a disabled button named `確認` and pressing it calls nothing

