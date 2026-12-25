## MODIFIED Requirements

### Requirement: Place drop tables of the magic kingdom carry the old drops that are not equipment

Each of places 2, 8, 12 and 15 SHALL keep its region egg entry first in its `drops` and SHALL add one entry for every item that is not equipment (capability `equipment-drops`) that the removed ordinary monsters of that place dropped (the five monsters whose drops went to the rare monsters excepted), so that no such item loses its only drop source. An item that the official content no longer holds (capability `unused-materials`) SHALL have no entry; removing it SHALL NOT change the other entries. The entries SHALL follow the order of those monsters in `monsters.json` before this change and of each monster's own drops, an item appearing once at its first position. An entry's `dropRarity` SHALL be N divided by the sum of 1 ÷ `dropRarity` over every drop of that item among those monsters, rounded half away from zero, where N is the number of those monsters, so that the average chance per fight stays what it was.

#### Scenario: Shape of the place drop tables

- **WHEN** the official content is loaded
- **THEN** the `drops` of each of places 2, 8, 12 and 15 start with the place's own region egg followed by at least one other entry, no item appears twice in a place's drops and no entry is equipment

#### Scenario: The ordinary monsters drop nothing themselves

- **GIVEN** the player wins against `monster-1044` 燈影蝙蝠 in place 2
- **WHEN** the drops are rolled
- **THEN** only the entries of that place's drop table are rolled

### Requirement: The official content has no mission

The official `missions.json` SHALL hold no mission: the 275 missions of the content of 2026-12-23, 267 regular and 8 daily, SHALL all be removed. Every monster that has a `missionId` SHALL be removed with them, 88 monsters of which 24 are NPCs, together with their 140 encounter rows and 132 monster skill rows, and so SHALL the 23 recipes `recipe-174` to `recipe-196`, whose `requiredMissionId` names a removed mission. The liberation missions of `world.json` are a different mechanism and SHALL stay.

The rules of missions SHALL NOT change: accepting, abandoning and completing a mission, kill targets, pet objectives, prerequisites, daily missions with their pools and reset, mission monsters, NPCs and recipes that require a mission (capabilities `missions`, `mission-objectives`, `monster-encounters` and `recipe-prerequisites`) SHALL work as before with content that has such records, and the content files SHALL still accept them. The items that only the removed missions, mission monsters or recipes gave SHALL stay in `items.json`, except those the `unused-materials` capability later removed because nothing uses them. Saved mission records of removed missions SHALL stay in the database and SHALL be skipped as records of missions that are not in the content already are; no migration SHALL be added.

Scenarios of other capabilities that name a mission, a mission monster or a recipe with a mission prerequisite by the id it had in the official content (for example `mission-1` in the `missions` capability) describe the rule for content that holds such a record; they are not statements about the official content.

#### Scenario: No mission is left

- **WHEN** the official content is loaded
- **THEN** loading succeeds, the content has no mission, no monster has a `missionId` or is an NPC and no recipe has `requiredMissionId`

##### Example: records that are gone

- **WHEN** the official content is loaded
- **THEN** it has no `mission-1` 製作漁網, no `mission-104` 末日的尾端(1), no `mission-340` 新人入門1, no daily mission `mission-222` [每日]治安維持任務, no mission monster `monster-253` 命運火炬, no NPC `monster-268` 瑪琳 and no `recipe-174`

#### Scenario: The mission board is empty

- **GIVEN** a character of any level playing with the official content
- **WHEN** the mission board is requested
- **THEN** the response succeeds, lists no mission, and `firstDailyLevel` is null

#### Scenario: The rules still work with content that has missions

- **GIVEN** content with a regular mission that has a kill target, a mission monster for it, a recipe that requires the mission, and a daily mission
- **WHEN** that content is loaded and a character accepts the regular mission, beats the target and completes it
- **THEN** loading succeeds, the mission monster is met only while the mission is active, the reward is given, the recipe can be made afterwards, and the daily mission is listed on the board

#### Scenario: A saved record of a removed mission is skipped

- **GIVEN** a character whose saved missions include an active `mission-1` and an active `mission-222`
- **WHEN** the mission board is requested with the official content
- **THEN** the response succeeds and lists neither
