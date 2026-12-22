## MODIFIED Requirements

### Requirement: Deploying and resting

Deploying SHALL set the contract's place and make it fight, the first fight 100 seconds later; an unknown place SHALL be rejected with `PLACE_UNKNOWN`, and every place of the content SHALL be accepted. Resting SHALL stop fighting. Every contract command without a contract SHALL be rejected with `NO_MERCENARY`.

#### Scenario: Deploying to a place that used to be restricted

- **WHEN** the mercenary is deployed to 廢棄洞窟 (place 17)
- **THEN** the request succeeds and the contract's place is 17

#### Scenario: Deploying to an unknown place

- **WHEN** the mercenary is deployed to a place the content does not have
- **THEN** the request fails with reason `PLACE_UNKNOWN`
