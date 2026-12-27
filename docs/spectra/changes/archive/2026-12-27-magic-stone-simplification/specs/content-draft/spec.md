## ADDED Requirements

### Requirement: Item records carry the stone kind

An item record's stone SHALL carry the optional `kind`, with the same name and values in the content files, the admin API and the content sheet. Reading an item and writing it back unchanged SHALL keep the kind, and an item without a kind SHALL be written without the key. A draft write whose stone breaks the rules of a kind (a kind outside the nine, a random stone with a kind, a fixed bonus that is zero for that stat or adds another) SHALL be refused with the same check as loading the game content. The admin item form SHALL let the kind be chosen or left empty for a magic stone.

#### Scenario: The kind survives a round trip

- **GIVEN** the content has a stone with `"kind": "physicalArmor"` and a stone without a kind
- **WHEN** both records are read and written back unchanged
- **THEN** the first still has `"kind": "physicalArmor"` and the second still has no `kind` key

#### Scenario: A draft that breaks the kind is refused

- **WHEN** the admin saves a stone with kind `strength` whose fixed bonus adds `spirit`
- **THEN** the write is refused and the draft is unchanged

#### Scenario: The content sheet carries the kind

- **WHEN** the content is exported to the sheet and imported back unchanged
- **THEN** every stone has the kind it had before
