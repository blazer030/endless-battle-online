namespace EndlessBattle.Domain.World;

// ExperienceMultiplier 乘在這個大區所有地點的怪物經驗上，沒寫是 1
public sealed record AreaDefinition(string Id, string Name, IReadOnlyList<int> PlaceIds, double ExperienceMultiplier = 1)
{
    // 資訊頁公不公開；不影響遊戲裡能不能去
    public bool Published { get; init; } = true;

    // 依序是第 1 星到最高星；沒寫時只有第 1 星
    public IReadOnlyList<AreaStar> Stars { get; init; } = [AreaStar.First];
}
