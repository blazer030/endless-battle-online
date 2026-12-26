## MODIFIED Requirements

### Requirement: Mercenary hall

The hall SHALL show the catalogue as five notes by grade with the price (amounts of 10,000 or more written as `n萬`, insufficient marked), or the continent and kingdom medals for honour-only grades, and a hired stamp on the contracted grade. Clicking a note SHALL open a detail sheet with fights, money, drop and experience percents, death cost and a `僱用` seal; the seal SHALL be disabled when the money is below the price or a contract exists, and absent for honour-only grades, which SHALL show `只能在勳章所兌換`. The contract SHALL be shown as a sheet with its name and rename (`n / 8`), a status stamp `戰鬥中` or `休息中`, remaining fights with a bar out of the catalogue's fights, the place, the shares, `派遣` or `召回休息`, and `解約` with a second confirmation. `派遣` SHALL open a sheet listing deployable places grouped by continent with their recommended levels `Lv a–b`; every place of the world list SHALL be listed.

#### Scenario: Price text

- **WHEN** catalogue prices are shown
- **THEN** they follow the short format

##### Example: prices

| Price | Text |
| --- | --- |
| 500 | 500 |
| 100,000 | 10萬 |
| 1,000,000 | 100萬 |

#### Scenario: Deployable places

- **WHEN** the deploy sheet opens
- **THEN** it lists every place of the content under its continent
