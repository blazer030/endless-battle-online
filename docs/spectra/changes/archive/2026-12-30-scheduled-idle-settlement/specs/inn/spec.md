## MODIFIED Requirements

### Requirement: Old stays are removed when booking

When a booking is made, records whose end is earlier than both the booking time minus 86,400 seconds and the character's settled time SHALL be deleted, so a stay that idle time not yet settled may still fall in is kept.

#### Scenario: Pruning at booking time

- **WHEN** a character books a room on day 2 at 10:00 and has records ending on day 1 at 09:59 and on day 1 at 10:30
- **THEN** the record ending on day 1 at 09:59 is deleted and the one ending on day 1 at 10:30 is kept

#### Scenario: A stay that unsettled time still needs is kept

- **GIVEN** a character whose settled time is 30 hours before the booking and who has a record ending 26 hours before the booking
- **WHEN** it books a room
- **THEN** that record is kept
