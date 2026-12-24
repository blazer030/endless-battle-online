namespace EndlessBattle.Application.Admin.Content;

// 戰鬥值不可為負，規則與內容載入相同；存檔前就拒絕，不寫草稿
internal static class RatingFields
{
    public static IEnumerable<(string Field, decimal? Value)> Of(ItemStatsRecord stats) =>
    [
        ("hit", stats.Hit),
        ("evasion", stats.Evasion),
        ("physicalCritical", stats.PhysicalCritical),
        ("magicCritical", stats.MagicCritical),
        ("physicalCriticalResistance", stats.PhysicalCriticalResistance),
        ("magicCriticalResistance", stats.MagicCriticalResistance),
        ("magicResistance", stats.MagicResistance),
        ("statusResistance", stats.StatusResistance),
    ];

    public static IEnumerable<(string Field, decimal? Value)> Of(ItemRefineRecord refine) =>
    [
        ("hit", refine.Hit?.Minimum),
        ("evasion", refine.Evasion?.Minimum),
        ("physicalCritical", refine.PhysicalCritical?.Minimum),
        ("magicCritical", refine.MagicCritical?.Minimum),
        ("physicalCriticalResistance", refine.PhysicalCriticalResistance?.Minimum),
        ("magicCriticalResistance", refine.MagicCriticalResistance?.Minimum),
        ("magicResistance", refine.MagicResistance?.Minimum),
        ("statusResistance", refine.StatusResistance?.Minimum),
    ];

    public static IEnumerable<(string Field, decimal? Value)> Of(MonsterRecord monster) =>
    [
        ("hit", monster.Hit),
        ("evasion", monster.Evasion),
        ("physicalCritical", monster.PhysicalCritical),
        ("magicCritical", monster.MagicCritical),
        ("physicalCriticalResistance", monster.PhysicalCriticalResistance),
        ("magicCriticalResistance", monster.MagicCriticalResistance),
        ("magicResistance", monster.MagicResistance),
        ("statusResistance", monster.StatusResistance),
    ];

    public static ContentFieldError? FirstNegative(string prefix, IEnumerable<(string Field, decimal? Value)> fields) =>
        fields.FirstOrDefault(field => field.Value < 0) is { Field: not null } negative
            ? new ContentFieldError($"{prefix}{negative.Field}", "戰鬥值不可為負")
            : null;
}

public sealed class ItemRatingCheck : IContentRecordCheck<ItemRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(ItemRecord record, CancellationToken cancellationToken)
    {
        IEnumerable<(string Prefix, IEnumerable<(string Field, decimal? Value)> Fields)> sections =
        [
            ("bonus.", record.Bonus is { } bonus ? RatingFields.Of(bonus) : []),
            ("stone.fixed.", record.Stone?.Fixed is { } stoneFixed ? RatingFields.Of(stoneFixed) : []),
            ("stone.minimum.", record.Stone?.Minimum is { } minimum ? RatingFields.Of(minimum) : []),
            ("stone.maximum.", record.Stone?.Maximum is { } maximum ? RatingFields.Of(maximum) : []),
            ("refine.", record.Refine is { } refine ? RatingFields.Of(refine) : []),
        ];
        var error = sections.Select(section => RatingFields.FirstNegative(section.Prefix, section.Fields)).FirstOrDefault(found => found is not null);
        return Task.FromResult(error);
    }
}

public sealed class MonsterRatingCheck : IContentRecordCheck<MonsterRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(MonsterRecord record, CancellationToken cancellationToken) =>
        Task.FromResult(RatingFields.FirstNegative("", RatingFields.Of(record)));
}
