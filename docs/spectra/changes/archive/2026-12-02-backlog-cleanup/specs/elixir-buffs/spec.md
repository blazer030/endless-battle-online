## MODIFIED Requirements

### Requirement: Drinking an elixir starts a bonus

Using an elixir item SHALL consume one of it and SHALL start a bonus of the elixir's kind and multiplier that applies to battles starting at or after the moment of use and before the moment of use plus the elixir's seconds. Before the bonus is saved, the elapsed adventure time SHALL be settled under the bonuses that were active until then. The moment of use SHALL be the same time the settlement ran up to, so the first battle after the settlement starts inside the bonus. The bonus SHALL record the item that was drunk.

#### Scenario: Elixir applies only to later battles

- **WHEN** a player drinks an experience elixir with multiplier 1.5 and 7200 seconds while battles before that moment are still unsettled
- **THEN** those earlier battles are settled without the new multiplier, and battles starting in the next 7200 seconds gain 1.5 times experience

#### Scenario: Use records the item

- **WHEN** a player drinks item `item-2257` (神力秘藥LV1, Attack ×1.05, 7200 seconds) at 2026-11-12T08:00:00Z
- **THEN** the saved Attack bonus has multiplier 1.05, starts at 2026-11-12T08:00:00Z, ends at 2026-11-12T10:00:00Z and records item `item-2257`

#### Scenario: Clock moves between settling and saving the bonus

- **WHEN** the settlement of an elixir use runs up to 2026-11-12T08:00:00.000Z and the clock reads 2026-11-12T08:00:00.050Z when the bonus is created
- **THEN** the bonus starts at 2026-11-12T08:00:00.000Z, and a battle starting at the settled time gains the multiplier
