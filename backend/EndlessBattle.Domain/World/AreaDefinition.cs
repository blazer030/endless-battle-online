namespace EndlessBattle.Domain.World;

// ExperienceMultiplier 乘在這個大區所有地點的怪物經驗上，沒寫是 1
public sealed record AreaDefinition(string Id, string Name, IReadOnlyList<int> PlaceIds, double ExperienceMultiplier = 1);
