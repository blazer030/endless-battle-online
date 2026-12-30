namespace EndlessBattle.Domain.Mercenaries;

// PlaceId 與 NextFightAt 同時有值＝出擊中
public sealed record MercenaryContract(
    string MercenaryId,
    string Name,
    int Remaining,
    int? PlaceId,
    DateTimeOffset? NextFightAt,
    DateTimeOffset HiredAt)
{
    public bool Fighting => PlaceId is not null && NextFightAt is not null;

    // 捨棄 moment 之前的場次：推到第一個不早於它的格點
    public MercenaryContract SkipTo(DateTimeOffset moment)
    {
        if (NextFightAt is not { } fightAt || fightAt >= moment)
        {
            return this;
        }

        var interval = TimeSpan.FromSeconds(MercenaryRules.FightIntervalSeconds).Ticks;
        var skipped = ((moment - fightAt).Ticks + interval - 1) / interval;
        return this with { NextFightAt = fightAt.AddTicks(skipped * interval) };
    }
}
