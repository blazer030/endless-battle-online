## MODIFIED Requirements

### Requirement: Battle events carry monster names

Battle events that refer to a monster SHALL carry the monster's display name alongside its id: the encounter event SHALL have `monsterName`, and the mission progress event SHALL have `monsterName`. The client SHALL show these names in the battle log without another request. The event stream SHALL NOT contain a capture event.

#### Scenario: Encounter names the monster

- **WHEN** a signed-in client advances an adventure and the character met the monster `monster-1` named 史萊姆
- **THEN** the encounter event has `monsterId` `monster-1` and `monsterName` 史萊姆, and the battle log shows 遭遇 史萊姆！

#### Scenario: No capture event after a win

- **WHEN** a signed-in client advances an adventure and the character wins a fight
- **THEN** no event of the response has the type `capture`
