## MODIFIED Requirements

### Requirement: Pets are not captured in battle

Winning a fight SHALL NOT create a pet and SHALL NOT use a random roll for capturing, whatever potions the character has chosen and whether or not a pet is carried. The consumable kind `Capture` SHALL NOT exist: content with an item of that kind SHALL be rejected at load. Pets SHALL be obtained only by hatching a region egg or as a mission reward.

#### Scenario: A win rolls no capture

- **GIVEN** two characters in the same state and the same random seed, one with a chosen potion in the bag and one with no potion, neither carrying a pet
- **WHEN** each wins the same fight
- **THEN** both use the same number of random rolls after the reward, and neither gains a pet

#### Scenario: Capture items are rejected

- **WHEN** content has an item with `consumable` "Capture"
- **THEN** loading the content throws a `GameContentException`
