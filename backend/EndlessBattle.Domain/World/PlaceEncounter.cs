using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.World;

// 遭遇清單的一列與它的怪物
public sealed record PlaceEncounter(EncounterRow Row, MonsterDefinition Monster);

// 一次遇敵的候選：同一隻怪的幾列合成一隻，等級區間取最寬
public sealed record EncounterCandidate(MonsterDefinition Monster, int MinimumLevel, int MaximumLevel);

// 遇到的怪物與這次的等級；Monster 是內容的原值（Lv 1），要打用 Monster.AtLevel(Level)
public sealed record MetMonster(MonsterDefinition Monster, int Level);
