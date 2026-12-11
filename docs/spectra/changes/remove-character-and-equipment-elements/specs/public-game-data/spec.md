## MODIFIED Requirements

### Requirement: Public character options

`GET /api/public/settings` SHALL return the options used to create and describe a character: sexes and birthplaces, each as a numeric id with a name, in id order. The response SHALL NOT list elements.

#### Scenario: Options are listed with numeric ids

- **WHEN** a client requests `GET /api/public/settings`
- **THEN** the response lists sexes 1 男 and 2 女 and birthplaces 1 中央大陸 to 4 末日王城, and has no `elements`
