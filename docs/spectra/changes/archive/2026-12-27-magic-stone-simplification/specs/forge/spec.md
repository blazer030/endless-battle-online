## MODIFIED Requirements

### Requirement: Socketing a magic stone

`POST /api/forge/socket` with `inventoryId`, `hole` (from 1) and `stoneInventoryId` SHALL put the magic stone into the hole and consume it. The checks SHALL report only the first failing reason, in this order: `NOT_EQUIPMENT`, `NOT_STONE`, `HOLE_OUT_OF_RANGE` (the hole is below 1 or above the item's holes, at most 4), `HOLE_OCCUPIED`, `DUPLICATE_STONE`. A stone that has a kind SHALL be a duplicate when the item already holds a stone of the same kind, whatever their levels; a stone without a kind SHALL be a duplicate when the item already holds a stone of the same item id. A random stone SHALL roll each stat once between its minimum and maximum, and the rolled bonus SHALL be stored with the socket. A fixed stone SHALL NOT roll.

#### Scenario: Socketing consumes the stone

- **WHEN** the player sockets a fixed attack +10 stone into hole 1 of a one-hole sword
- **THEN** hole 1 holds the stone with bonus attack +10 and the stone leaves the bag

#### Scenario: Same stone twice is rejected

- **WHEN** the item already has that stone in another hole
- **THEN** the response is 400 with reason `DUPLICATE_STONE`

#### Scenario: Another level of the same kind is rejected

- **WHEN** the item holds a level 1 stone of kind `physicalAttack` and the player sockets a level 3 stone of kind `physicalAttack` into an empty hole
- **THEN** the response is 400 with reason `DUPLICATE_STONE`, the stone stays in the bag and the hole stays empty

#### Scenario: Stones of different kinds share an item

- **WHEN** the item holds a stone of kind `physicalAttack` and the player sockets a stone of kind `strength` into an empty hole
- **THEN** the stone is socketed

#### Scenario: Stones without a kind are compared by item

- **WHEN** the item holds a stone without a kind and the player sockets a different stone without a kind
- **THEN** the stone is socketed

## ADDED Requirements

### Requirement: Magic stone kinds

A magic stone MAY have a kind, one of `strength`, `intelligence`, `agility`, `spirit`, `physicalAttack`, `magicAttack`, `physicalArmor`, `magicArmor` and `maxHealthPoints`: the one stat it adds. A stone with a kind SHALL be a fixed stone whose fixed bonus adds that stat and no other. The game content SHALL refuse to load when a stone's kind is not one of the nine, when a stone with a kind is random, or when its fixed bonus is zero for that stat or adds another stat; the error SHALL name the item id.

The inventory and forge responses SHALL carry the kind of every magic stone, in the bag and in a socket, or null when it has none.

#### Scenario: A stone of a kind that adds another stat is refused

- **WHEN** the content has a stone of kind `strength` whose fixed bonus is `agility` 10
- **THEN** the content fails to load and the error names that item

#### Scenario: A random stone with a kind is refused

- **WHEN** the content has a random stone with kind `spirit`
- **THEN** the content fails to load and the error names that item

#### Scenario: The kind is in the responses

- **WHEN** the player reads the bag holding a stone of kind `magicArmor` and an item with a stone without a kind in hole 1
- **THEN** the bag's stone carries kind `magicArmor` and the socket's stone carries a null kind

### Requirement: A fixed stone's bonus follows the content

The bonus of a socketed fixed stone SHALL be the fixed bonus the game content gives that stone now, wherever the bonus is used: the item's bonus, the character's battle values and the socket in the inventory and forge responses. Changing a fixed stone's bonus in the content SHALL change it on every item that already holds the stone, without socketing again. The bonus of a socketed random stone SHALL stay the bonus rolled when it was socketed. A socket whose stone is not in the content SHALL add nothing and SHALL NOT make the inventory unreadable.

#### Scenario: A stone changed after socketing

- **GIVEN** a sword with a fixed stone socketed while the content gave it attack +10
- **WHEN** the content gives that stone attack +25 and the character's battle values are computed
- **THEN** the stone adds attack 25 and the inventory response shows the socket with attack +25

#### Scenario: A random stone keeps its roll

- **GIVEN** a random stone socketed with a rolled strength of 31
- **WHEN** the content's range for that stone changes
- **THEN** the socket still adds strength 31

#### Scenario: A stone missing from the content

- **WHEN** an item holds a stone whose item id the content no longer has
- **THEN** the inventory loads, and that socket adds nothing
