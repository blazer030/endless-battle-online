using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Content;

public sealed record StatRange(int Minimum, int Maximum);

public sealed record JobGrowth(
    StatRange Strength,
    StatRange Intelligence,
    StatRange Agility,
    StatRange Spirit,
    StatRange MaxHealthPoints,
    StatRange MaxManaPoints);

// 初階職業建角時的 HP、SP 上限
public sealed record JobStartingValues(int MaxHealthPoints, int MaxManaPoints);

public sealed record StatRequirement(BaseStat Stat, int Minimum);

// 職業的傷害設定：四項能力各乘權重後加總是基礎傷害；物理加乘與魔法加乘互相獨立（一般相加是 1，可以附帶一點另一種，或偏防守而小於 1）；
// 穩定度是傷害下限佔上限的百分比（1～100）
public sealed record DamageWeights(double Strength, double Intelligence, double Agility, double Spirit);

public sealed record JobDamage(DamageWeights Weights, double PhysicalMultiplier, double MagicMultiplier, int Stability);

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
    JobStartingValues? Starting,
    JobDamage Damage);
