using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Content;

public sealed record StatRange(int Minimum, int Maximum);

public sealed record JobGrowth(
    StatRange Strength,
    StatRange Intelligence,
    StatRange Life,
    StatRange Vitality,
    StatRange Agility,
    StatRange Charisma,
    StatRange Faith,
    StatRange MaxHealthPoints,
    StatRange MaxManaPoints);

// 初階職業建角時的 HP、SP 上限
public sealed record JobStartingValues(int MaxHealthPoints, int MaxManaPoints);

public sealed record StatRequirement(BaseStat Stat, int Minimum);

public sealed record JobDefinition(
    string Id,
    string Name,
    int Tier,
    string? ParentId,
    int UnlockLevel,
    int ProficiencyRequired,
    IReadOnlyList<StatRequirement> StatRequirements,
    BaseStat MainStat,
    JobGrowth Growth,
    JobStartingValues? Starting);
