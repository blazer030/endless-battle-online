## Purpose

How a character drinks potions by itself in a fight: which potion it has chosen for health points and which for skill points, when each is drunk, and where the potions come from.

## ADDED Requirements

### Requirement: A character chooses a health potion and a mana potion

The adventure settings of a character SHALL hold `healthPotionItemId` and `manaPotionItemId`, each null or the id of an item, next to `potionHealthPointsPercent` and `potionManaPointsPercent`. An item SHALL be accepted as the health potion only when it is a consumable of kind `Supply` whose `supplyHealthPoints` is above 0, and as the mana potion only when it is one whose `supplyManaPoints` is above 0; an item that restores both SHALL be accepted as either and MAY be chosen as both. The character need not hold the item to choose it, and a choice SHALL stay when the last of the item leaves the bag.

`PUT /api/characters/me/settings` SHALL take the two ids with the thresholds and SHALL answer with them, as `GET /api/characters/me` does. It SHALL be refused with HTTP 400 and SHALL change nothing with `INVALID_POTION` when an id names no item or an item that is not accepted for that choice, and with `INVALID_PERCENT` when a potion threshold is below 0 or above 100. A request without the two ids SHALL be read as both null. A new character SHALL start with both ids null, `potionHealthPointsPercent` 15 and `potionManaPointsPercent` 20.

A stored id that is no longer accepted — the item was removed from the content, or no longer restores that kind — SHALL be answered as null by `GET /api/characters/me` and by every response that carries the settings, and SHALL count as no potion in a fight; the stored value SHALL stay until the settings are next saved.

#### Scenario: Choosing a potion that restores the other kind is refused

- **GIVEN** 1500SP藥水 restores 1,500 skill points and no health points
- **WHEN** a client sends the settings with `healthPotionItemId` set to 1500SP藥水
- **THEN** the request is refused with `INVALID_POTION` and the settings are unchanged

#### Scenario: A potion that restores both can be chosen twice

- **GIVEN** a supply item that restores 500 health points and 200 skill points
- **WHEN** a client sends the settings with that item as both `healthPotionItemId` and `manaPotionItemId`
- **THEN** the request succeeds and the answer carries the item in both fields

#### Scenario: A chosen potion removed from the content reads as not chosen

- **GIVEN** a character whose stored health potion is an item the content no longer has, and whose stored mana potion is an item that no longer restores skill points
- **WHEN** the character is read and the settings it returned are saved again unchanged
- **THEN** both ids are read as null, and the save answers HTTP 200

#### Scenario: A threshold of −1 is refused

- **WHEN** a client sends the settings with `potionHealthPointsPercent` −1
- **THEN** the request is refused with `INVALID_PERCENT`

### Requirement: Potions are drunk from the bag, the health potion first

At the potion step of a round (capability `battle-turn-flow`) a player who is not stunned SHALL make two checks in this order, the second with the health points and skill points as the first left them:

1. The health potion: drunk when `healthPotionItemId` is not null, `potionHealthPointsPercent` is above 0, the player's health points × 100 are below `potionHealthPointsPercent` × the maximum, the bag holds at least one of the item, and fewer than 9 health potions have been drunk in this fight.
2. The mana potion: drunk when `manaPotionItemId` is not null, `potionManaPointsPercent` is above 0, the player's skill points × 100 are below `potionManaPointsPercent` × the maximum, the bag holds at least one of the item, and fewer than 9 mana potions have been drunk in this fight.

A drunk potion SHALL restore the item's `supplyHealthPoints` and `supplyManaPoints`, each up to the maximum, SHALL take one of the item from the bag, and SHALL be one action and one potion event as before, the event's remaining quantity being what the bag holds of the item afterwards. A potion drunk at the first check SHALL count toward the 9 health potions and one drunk at the second toward the 9 mana potions, also when both are the same item. Neither check SHALL look at the other threshold. The quantity of an item SHALL be the sum of its stacks in the bag, and the potions drunk SHALL be taken from the stack with the lowest inventory id first; an emptied stack SHALL leave the bag. Fights settled while away (capability `adventure-catch-up`) SHALL follow the same rule and take from the same bag.

##### Example: one round

- **GIVEN** a player with maximum 1,000 health points and 400 skill points, `potionHealthPointsPercent` 30 and `potionManaPointsPercent` 20

| Health potion | Mana potion | HP, SP before | Drunk | HP, SP after |
| ------------- | ----------- | ------------- | ----- | ------------ |
| 300HP回復劑 | 1500SP藥水 | 250, 60 | both, the health potion first | 550, 400 |
| 300HP回復劑 | 1500SP藥水 | 250, 200 | the health potion | 550, 200 |
| 300HP回復劑 | 1500SP藥水 | 600, 60 | the mana potion | 600, 400 |
| 300HP回復劑 | none | 250, 60 | the health potion | 550, 60 |
| an item restoring 300 HP and 100 SP, chosen as both | the same item | 250, 60 | one: after the first the skill points are 160, not below 80 | 550, 160 |
| an item restoring 300 HP and 10 SP, chosen as both | the same item | 250, 60 | two: after the first the skill points are 70, still below 80 | 850, 80 |

#### Scenario: The bag runs out

- **GIVEN** a character whose health potion is 300HP回復劑 with 1 in the bag, at health points below the threshold in two rounds of one fight
- **WHEN** the fight is settled
- **THEN** one potion is drunk in the first of those rounds, none in the second, the stack has left the bag, and `healthPotionItemId` is still 300HP回復劑

#### Scenario: Each kind has its own limit

- **GIVEN** a fight in which 9 health potions have been drunk and the skill points fall below the mana threshold
- **WHEN** the next potion step runs with health points below the health threshold
- **THEN** no health potion is drunk and the mana potion is drunk

#### Scenario: A threshold of 0 never drinks

- **GIVEN** `potionHealthPointsPercent` 0 and a chosen health potion in the bag
- **WHEN** the player's health points fall to 1
- **THEN** no health potion is drunk

### Requirement: The adventure lists the potions a character can choose

`GET /api/adventure/potions` SHALL return, for the signed-in character, `healthPotions` and `manaPotions`: the supply items in the bag that are accepted as the health potion and as the mana potion, one entry per item in content order, each with `itemId`, `name`, `healthPoints`, `manaPoints` and `quantity` (the sum of its stacks). An item that restores both SHALL be in both lists. A chosen item the bag no longer holds SHALL still be listed in its list with `quantity` 0. The request SHALL NOT settle the adventure nor change anything.

#### Scenario: A chosen potion that ran out stays listed

- **GIVEN** a character whose health potion is 300HP回復劑 with none left, holding 12 50HP回復劑 and 8 1500SP藥水
- **WHEN** the client requests `GET /api/adventure/potions`
- **THEN** `healthPotions` holds 50HP回復劑 with quantity 12 and 300HP回復劑 with quantity 0, and `manaPotions` holds 1500SP藥水 with quantity 8

### Requirement: Potions in supply slots return to the bag

When this change is applied to stored characters, every potion in a supply slot SHALL return to its owner's bag in full, also when the Consumable category is already full, and no character SHALL keep a supply slot. For a character that had a potion in the slot, that item SHALL become its health potion when it restores health points and its mana potion when it restores skill points. `potionHealthPointsPercent` SHALL keep its value, and `potionManaPointsPercent` SHALL keep its value when the item became the mana potion and SHALL be 20 otherwise; a stored −1 SHALL become 0.

#### Scenario: A health potion in the slot

- **GIVEN** a stored character with 30 300HP回復劑 in the supply slot, 5 more in the bag, and thresholds 15 and 100
- **WHEN** the change is applied
- **THEN** the bag holds 35 300HP回復劑, the health potion is 300HP回復劑 with threshold 15, the mana potion is null with threshold 20, and the character has no supply slot
