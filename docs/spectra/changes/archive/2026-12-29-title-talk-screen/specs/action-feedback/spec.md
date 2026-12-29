## MODIFIED Requirements

### Requirement: Feedback timings live with the other motion constants

The waiting delay (0.45 seconds), the minimum time the ink dots stay (300 milliseconds), the ink dots' fade-in and fade-out (0.2 and 0.15 seconds) and the popup's fade-in and fade-out (0.22 and 0.15 seconds) SHALL be defined in `frontend/src/motion/timings.ts`, and the title screen SHALL use the same waiting delay for its own ink dots rather than a constant of its own.

#### Scenario: The title screen waits the same time

- **WHEN** the title screen is sending a sign-in whose answer takes 2 seconds
- **THEN** its ink dots appear after the waiting delay, 0.45 seconds
