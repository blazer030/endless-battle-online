using EndlessBattle.Domain.Items;

namespace EndlessBattle.Application.Admin.Content;

// 魔石種類的規則與內容載入相同；存檔前就拒絕，不寫草稿
public sealed class ItemStoneKindCheck : IContentRecordCheck<ItemRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(ItemRecord record, CancellationToken cancellationToken)
    {
        var error = record.Stone is { } stone
            ? StoneKinds.ErrorOf(new StoneSpec(stone.Random, ToBonus(stone.Fixed), null, null) { Kind = stone.Kind })
            : null;
        return Task.FromResult(error is null ? null : new ContentFieldError("stone.kind", error));
    }

    private static StatBonus ToBonus(ItemStatsRecord? stats) => stats is null
        ? StatBonus.Zero
        : new StatBonus(
            stats.Strength, stats.Intelligence, stats.Agility, stats.Spirit,
            stats.PhysicalAttack, stats.MagicAttack, stats.PhysicalArmor, stats.MagicArmor, stats.MaxHealthPoints, stats.ArmorPenetration,
            stats.Hit, stats.Evasion, stats.PhysicalCritical, stats.MagicCritical,
            stats.PhysicalCriticalResistance, stats.MagicCriticalResistance, stats.MagicResistance, stats.StatusResistance);
}
