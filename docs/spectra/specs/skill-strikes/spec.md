# skill-strikes Specification

## Purpose

Attack skills can carry strikes of their own: a list of entries, each saying which value it is computed from, how hard and how often it hits, and what type of damage it deals. This capability defines the content shape, the load checks, how such a strike is resolved in battle and how it is described to the player.

## Requirements

### Requirement: Attack skill levels can define a strike

A skill level in the content SHALL accept an optional `strikes` list of one or more entries, resolved in the order they are written. Each entry SHALL have `source` (`PhysicalDamage`, `MagicDamage`, `Strength`, `Intelligence`, `Agility` or `Spirit`), `percent` (a number greater than 0 and at most 10000, decimals allowed), `damageType` (`Physical`, `Magic` or `True`), `judgedAs` (`Physical` or `Magic`) and an optional `hits` (an integer of 1 or more; 1 when omitted). The hits of a level SHALL be the sum of the hits of its entries and SHALL be at most 20. The judged side of an entry SHALL be the side of its source when the source is `PhysicalDamage` (physical) or `MagicDamage` (magic), and `judgedAs` when the source is a base stat. A level without `strikes` SHALL behave as before this capability existed. The official skill content SHALL NOT define strikes on any skill.

#### Scenario: A single strike is loaded with its values

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 150, "damageType": "True" }]`
- **THEN** the loaded level has one entry computed from physical damage at 150%, one hit, true damage, judged as physical

#### Scenario: A stat source names its judged side

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "Spirit", "percent": 200, "hits": 2, "damageType": "Magic", "judgedAs": "Magic" }]`
- **THEN** the loaded level has one entry computed from spirit at 200%, two hits, magic damage, judged as magic

#### Scenario: Entries keep their order and their own values

- **WHEN** the content has an attack skill whose level 1 has `"strikes": [{ "source": "PhysicalDamage", "percent": 80, "hits": 2, "damageType": "Physical" }, { "source": "PhysicalDamage", "percent": 200, "damageType": "True" }]`
- **THEN** the loaded level has two entries in that order, the first with two hits at 80% of physical type and the second with one hit at 200% of true type, three hits in all

#### Scenario: The official skills have no strikes

- **WHEN** the official content is loaded
- **THEN** no level of any skill has strikes


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Strike settings are checked at load

Content loading SHALL fail with a `GameContentException` that names the skill and the level when `strikes` is on a skill whose role is not `Attack`, when some levels of a skill have `strikes` and others do not, when `strikes` is an empty list, when a level has a `strike` key (the single-object form is not accepted), when an entry's `source`, `damageType` or `judgedAs` is not one of the allowed values, when its `percent` is not greater than 0 or is greater than 10000, when its `hits` is not an integer of 1 or more, when the hits of the level add up to more than 20, when an entry's source is a base stat and `judgedAs` is missing, when its source is `PhysicalDamage` or `MagicDamage` and `judgedAs` is present, or when the same level also has a `MultiHit` effect. The levels of a skill MAY differ in how many entries they have.

#### Scenario: Rejected strikes

##### Example: each line is a separate content file

| Strikes or skill | Loading |
| --- | --- |
| a `Support` skill with strikes | fails, names the skill |
| level 1 has strikes, level 2 has none | fails, names the skill |
| `"strikes": []` | fails, names the skill and level |
| `"strike": { ... }` instead of `strikes` | fails, names the skill and level |
| an entry with `"source": "Luck"` | fails, names the skill and level |
| an entry with `"percent": 0` | fails, names the skill and level |
| an entry with `"percent": 10001` | fails, names the skill and level |
| an entry with `"hits": 0` | fails, names the skill and level |
| two entries with `"hits": 20` and `"hits": 1` | fails, names the skill and level |
| an entry with `"source": "Spirit"` without `judgedAs` | fails, names the skill and level |
| an entry with `"source": "MagicDamage"` and `"judgedAs": "Physical"` | fails, names the skill and level |
| a level with strikes and a `MultiHit` effect | fails, names the skill and level |

#### Scenario: Accepted strikes

##### Example: each line is a separate content file

| Strikes | Loading |
| --- | --- |
| one entry with `"hits": 20` | succeeds |
| level 1 has one entry, level 2 has three entries | succeeds |


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: A strike replaces the normal attack of that action

When an attack skill activates and its level has strikes, the attack of that action SHALL be those strikes instead of the normal attack: the entries SHALL be resolved in order, each entry SHALL make its `hits` hits, each hit SHALL have exactly one part resolved on its own with the source, percent, damage type and judged side of its own entry, and the hits SHALL stop as soon as the defender has 0 HP, leaving any later entries unresolved. Each hit SHALL be its own attack event and all the hits of the level SHALL be spread evenly within one action, as the hits of a multi-hit are. An attack skill whose level has no strikes SHALL be followed by the normal attack with the skill's effects, as before. The rule SHALL be the same for the player, for monsters and for skills carried by weapons. A hit of a monster's strikes SHALL be subject to the pet's guard as a hit of its normal attack is.

#### Scenario: A strike of three hits

- **GIVEN** a player whose first attack skill has one entry with 3 hits and activates, against a monster that survives all of them
- **WHEN** the player acts
- **THEN** the round has the skill event followed by three attack events of one part each, and no normal attack is made in that action

#### Scenario: Entries of different settings

##### Example: two light hits, then a true hit

- **GIVEN** a player whose attack skill has the entries { PhysicalDamage, 80%, 2 hits, Physical } and { PhysicalDamage, 200%, True }, against a monster that survives
- **WHEN** the skill activates
- **THEN** the action has three attack events in that order: the first two with a part of damageType Physical computed at 80%, the third with a part of damageType True computed at 200%

#### Scenario: The hits stop when the defender falls

- **GIVEN** strikes of two entries whose first hit brings the monster to 0 HP
- **WHEN** the player acts
- **THEN** one attack event is recorded and the battle ends

#### Scenario: An attack skill without strikes keeps the normal attack

- **GIVEN** a 舞者 whose attack skill has a `BonusDamage` effect and no strikes
- **WHEN** the skill activates
- **THEN** the action is a normal attack with a physical part and a magic part and the bonus damage added

#### Scenario: A monster's strikes

- **GIVEN** a monster whose attack skill has one entry of 2 hits computed from magic damage
- **WHEN** the skill activates on the monster's action
- **THEN** the monster makes two hits of one part each and makes no normal attack in that action


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: A strike's damage is computed from its source

The rules of this requirement and of the two that follow SHALL be applied to each hit with the settings of its own entry; "a strike" below means one entry. For a source of `PhysicalDamage` or `MagicDamage`, the minimum and the maximum of a hit SHALL be the caster's current minimum and maximum of that damage (with every effect in force on the caster, including the activated skill's own effects on the caster) each multiplied by `percent` ÷ 100 and rounded half away from zero; when the caster has no damage of that kind (multiplier 0) both SHALL be 0. For a base stat source, the maximum SHALL be the caster's value of that stat in battle × `percent` ÷ 100, rounded half away from zero, and the minimum SHALL be the maximum × the caster's stability, rounded half away from zero; effects that change physical or magic damage SHALL NOT change it. A hit that is not critical SHALL be rolled uniformly between the minimum and the maximum, inclusive. A critical hit SHALL NOT be rolled: it SHALL be the maximum × the critical damage of the judged side, rounded half away from zero. `BonusDamage` effects in force on the caster SHALL be added before defense when their attack kind is the judged side or `Any`; an `Any` bonus SHALL be added whole.

#### Scenario: Physical damage at 150%

##### Example: 戰士

- **GIVEN** a caster with physical damage 158 to 210 and a strike of `PhysicalDamage` at 150%
- **WHEN** a hit is not critical
- **THEN** it is rolled between 237 and 315
- **AND** a critical hit with physical critical damage 150% is 473 before defense

#### Scenario: A support buff applies to its own side only

- **GIVEN** a caster with physical damage 158 to 210, magic damage 53 to 70 and a support effect in force that raises physical damage by 20%
- **WHEN** it makes a strike of `MagicDamage` at 100%
- **THEN** the hit is rolled between 53 and 70

#### Scenario: A stat source

##### Example: spirit at 200%

- **GIVEN** a caster with spirit 80 and stability 70, under an effect that raises magic damage by 30%, and a strike of `Spirit` at 200%
- **WHEN** a hit is not critical
- **THEN** it is rolled between 112 and 160

#### Scenario: A source the caster has no damage for

- **GIVEN** a caster whose job has magic multiplier 0 and a strike of `MagicDamage` at 150% of type `Magic`
- **WHEN** a hit lands
- **THEN** the defender loses 1 HP


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Hit and critical follow the judged side

A hit judged as physical SHALL be checked for hit with the caster's hit rating against the defender's evasion rating (with the hit percentage points of skills, as a physical part of a normal attack is), and for a critical with the caster's physical critical rating against the defender's physical critical resistance, using physical critical damage. A hit judged as magic SHALL always hit and SHALL be checked for a critical with the magic critical rating against the magic critical resistance, using magic critical damage. The damage type SHALL NOT change these checks. A skill with the `AfterHit` timing SHALL trigger after a hit judged as physical lands, whatever its damage type, and SHALL NOT trigger after a hit judged as magic; with entries of different judged sides this SHALL be decided hit by hit.

#### Scenario: A physical-judged true strike can miss

- **GIVEN** a strike of `PhysicalDamage` with damage type `True` and a hit roll that fails
- **WHEN** the hit is resolved
- **THEN** the part is reported as missed with damage 0

#### Scenario: A magic-judged physical strike always hits

- **GIVEN** a strike of `MagicDamage` with damage type `Physical` against a defender with evasion rating 100000
- **WHEN** the hit is resolved
- **THEN** no hit roll is made, the part hits and its critical check uses the magic critical rating

#### Scenario: A stat source follows judgedAs

- **GIVEN** a strike of `Agility` with `judgedAs` `Physical`
- **WHEN** the hit is resolved
- **THEN** a hit roll is made and the critical check uses the physical critical rating


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Defense follows the damage type

A hit that lands SHALL be multiplied by the element multiplier as a part of a normal attack is, whatever its damage type. A hit of damage type `Physical` SHALL then be reduced by the defender's physical armor (less the caster's armor penetration) and by the defender's damage-reduction effects against physical damage, and SHALL NOT be checked for magic resistance. A hit of damage type `Magic` SHALL be reduced by the defender's magic armor (less the caster's armor penetration), SHALL be checked for magic resistance and halved when it triggers, and SHALL be reduced by the defender's damage-reduction effects against magic damage. A hit of damage type `True` SHALL NOT be changed by armor, magic resistance or damage-reduction effects. A hit that lands SHALL deal at least 1.

#### Scenario: Physical damage dealt as true damage

##### Example: against heavy armor

- **GIVEN** a strike of `PhysicalDamage` at 150% with damage type `True` that rolls 300, no element advantage, against a defender with physical armor 100000 and a 50% reduction of physical damage in force
- **WHEN** the hit lands
- **THEN** the defender loses 300 HP

#### Scenario: Physical damage dealt as magic damage

- **GIVEN** a strike of `PhysicalDamage` with damage type `Magic` against a defender with physical armor 100000 and magic armor 0
- **WHEN** the hit lands
- **THEN** the damage is not reduced by armor, a magic resistance check is made, and the hit is halved when the check triggers

#### Scenario: Magic damage dealt as physical damage

- **GIVEN** a strike of `MagicDamage` with damage type `Physical` against a defender with magic resistance rating 100000
- **WHEN** the hit lands
- **THEN** it is reduced by physical armor and no magic resistance check is made


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: Effect text describes the strike

The effect summary of a level with strikes SHALL list, before its other effects, one line describing them. The phrase of one entry SHALL be `造成 <percent>% <source name>` when the damage type is the side of a damage source, `造成 <percent>% <source name>的<type name>` when a damage source is dealt as another type, and `造成<stat name> <percent>% 的<type name>` for a base stat source, where the source names are `物理傷害` and `魔法傷害`, the stat names are `力量`, `智力`, `敏捷` and `精神`, and the type names are `物理傷害`, `魔法傷害` and `真實傷害`. An entry with more than one hit SHALL begin `造成 <hits> 次 ` instead of `造成 ` (a base stat source then reads `造成 <hits> 次<stat name> <percent>% 的<type name>`). With more than one entry the line SHALL be the phrases in order, the second and later ones prefixed with `再`, joined by `，`. The judged side SHALL NOT be written. Percentages SHALL be written without trailing zeros.

#### Scenario: Strike lines

##### Example: one line per level

| Strikes | Line |
| --- | --- |
| `PhysicalDamage`, 150%, 1 hit, `Physical` | `造成 150% 物理傷害` |
| `PhysicalDamage`, 150%, 1 hit, `True` | `造成 150% 物理傷害的真實傷害` |
| `MagicDamage`, 150%, 1 hit, `Physical` | `造成 150% 魔法傷害的物理傷害` |
| `Spirit`, 200%, 1 hit, `Magic`, judged as magic | `造成精神 200% 的魔法傷害` |
| `PhysicalDamage`, 80%, 3 hits, `Physical` | `造成 3 次 80% 物理傷害` |
| `Spirit`, 200%, 2 hits, `Magic` | `造成 2 次精神 200% 的魔法傷害` |
| `PhysicalDamage` 80% 2 hits `Physical`, then `PhysicalDamage` 200% 1 hit `True` | `造成 2 次 80% 物理傷害，再造成 200% 物理傷害的真實傷害` |


<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->

---
### Requirement: A level with a strike needs no effect

The strikes of a level SHALL count as an effect of that level. The rule that every level has at least one effect SHALL therefore be met by a level that has strikes and an empty `effects` list, and the rule that a skill whose effects are all restores does not activate while the resources it restores are full SHALL NOT hold back a level that has strikes, because its strikes are not a restore: such a level SHALL activate under its other conditions and deliver its strikes. The effect summary of a level with strikes and no other effects SHALL be the strike line alone. The same rules SHALL apply to monster skills and to the admin draft checks.

#### Scenario: A level with only strikes loads and strikes

- **WHEN** an Attack skill whose every level has `strikes` and an empty `effects` list is loaded, and its conditions hold in battle
- **THEN** content loading succeeds, and the action delivers the strikes with no normal attack

##### Example: strikes only

- **GIVEN** an Attack skill whose level 1 has `strikes` [{ source PhysicalDamage, percent 150, damageType True }] and `effects` []
- **WHEN** it activates for an attacker at full HP and SP
- **THEN** the action has one attack event with one part of damageType True, and the level's effect summary is `造成 150% 物理傷害的真實傷害`

#### Scenario: Strikes with a restore still strike at full health

- **WHEN** a level has strikes and one effect that restores HP, and the caster's HP is full
- **THEN** the skill activates and the strikes are delivered

#### Scenario: A level without strikes still needs an effect

- **WHEN** a skill level has neither strikes nor any effect
- **THEN** content loading fails with a `GameContentException` that names the skill and the level

<!-- @trace
source: skill-damage-sources
updated: 2026-12-11
code:
  - admin/src/content/skills/SkillStrikeFields.tsx
  - docs/art/prompts/demo/CodexPortraitTrial.md
  - backend/EndlessBattle.Application/Skills/SkillSummary.cs
  - admin/src/content/jobs/testData.ts
  - docs/art/prompts/demo/README.md
  - admin/src/content/skills/SkillVo.ts
  - frontend/src/api/adventureData.ts
  - backend/EndlessBattle.Infrastructure/Content/JsonGameContent.cs
  - admin/src/content/jobs/JobFormModal.tsx
  - backend/EndlessBattle.Tests/Domain/Skills/SkillEffectTests.cs
  - backend/EndlessBattle.Domain/Skills/SkillStrike.cs
  - backend/EndlessBattle.Domain/Skills/SkillParts.cs
  - backend/EndlessBattle.Application/Admin/Content/JobRecord.cs
  - backend/EndlessBattle.Tests/Domain/Battle/RoundResolverTests.cs
  - admin/src/content/skills/skillFormValues.ts
  - backend/EndlessBattle.Domain/Battle/WogBattle.cs
  - backend/EndlessBattle.Tests/Infrastructure/JsonGameContentTests.cs
  - backend/EndlessBattle.Domain/Characters/CombatBridge.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleTests.cs
  - backend/EndlessBattle.Application/DependencyInjection.cs
  - backend/EndlessBattle.Domain/Battle/CombatantState.cs
  - backend/EndlessBattle.Domain/Battle/SkillCaster.cs
  - backend/content/jobs.json
  - backend/EndlessBattle.Domain/Content/JobDefinition.cs
  - backend/EndlessBattle.Tests/Infrastructure/JobCodecTests.cs
  - backend/EndlessBattle.Tests/TestContent/jobs.json
  - frontend/src/render/portraitFigure.ts
  - backend/EndlessBattle.Domain/Skills/SkillDefinition.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleSkillTests.cs
  - backend/EndlessBattle.Domain/Battle/DamageType.cs
  - admin/src/content/skills/SkillConverter.ts
  - backend/EndlessBattle.Application/Admin/Content/SkillStrikeCheck.cs
  - admin/src/content/skills/SkillFormModal.tsx
  - backend/EndlessBattle.Infrastructure/Content/SkillCodec.cs
  - frontend/src/game/character.ts
  - backend/EndlessBattle.Application/Admin/Content/JobDamageCheck.cs
  - frontend/src/ui/adventure/testing.ts
  - backend/EndlessBattle.Tests/Api/Admin/AdminSkillTests.cs
  - admin/src/content/jobs/JobVo.ts
  - backend/openapi/EndlessBattle.Api.json
  - backend/EndlessBattle.Infrastructure/Content/JobCodec.cs
  - backend/EndlessBattle.Tests/Api/Admin/ContentRecordBodyTests.cs
  - backend/EndlessBattle.Tests/Api/BattleEventResponsesTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/CombatFormulasTests.cs
  - backend/EndlessBattle.Tests/Application/BalanceReportServiceTests.cs
  - frontend/src/game/battleEvents.ts
  - frontend/src/game/characterScreen.ts
  - admin/src/api/schema.ts
  - frontend/src/assets/content-manifest.json
  - backend/EndlessBattle.Domain/Content/NormalAttack.cs
  - backend/EndlessBattle.Tests/Api/AdventureEndpointsTests.cs
  - backend/EndlessBattle.Tests/Domain/CharacterFactoryTests.cs
  - docs/art/prompts/demo/GeminiSoftFace.md
  - backend/EndlessBattle.Infrastructure/Content/ContentCodec.cs
  - admin/src/content/jobs/JobConverter.ts
  - backend/openapi/EndlessBattle.Api_admin.json
  - backend/EndlessBattle.Application/Admin/Content/SkillRecord.cs
  - backend/EndlessBattle.Tests/Application/SkillSummaryTests.cs
  - backend/EndlessBattle.Api/Endpoints/BattleEventResponses.cs
  - backend/EndlessBattle.Domain/Battle/RoundResolver.cs
  - backend/EndlessBattle.Tests/Api/Admin/AdminJobTests.cs
  - backend/EndlessBattle.Tests/Domain/Battle/WogBattleMonsterSkillTests.cs
  - frontend/src/game/stageModel.ts
  - frontend/src/api/schema.ts
tests:
  - frontend/src/game/stageModel.test.ts
  - tools/content-sheet/src/cli.test.ts
  - frontend/src/ui/adventure/AdventureStage.test.tsx
  - admin/src/test/skillTestPage.tsx
  - admin/src/content/skills/SkillStrike.test.tsx
  - frontend/src/api/adventureData.test.ts
  - admin/src/content/jobs/JobListPage.test.tsx
  - frontend/src/render/portraitFigure.test.ts
  - frontend/src/game/battleLog.test.ts
  - frontend/src/game/battleEvents.test.ts
-->