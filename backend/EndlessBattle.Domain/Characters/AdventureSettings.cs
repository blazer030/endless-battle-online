using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Domain.Characters;

// 用藥 0 不用；住宿 -1 表示略過該條件；逃跑 0 表示不逃。
// HealthPotionItemId、ManaPotionItemId 是選好的藥水，沒選是 null；背包裡沒有了也保留
public sealed record AdventureSettings(
    int PotionHealthPointsPercent, int PotionManaPointsPercent, int RestHealthPointsPercent, int RestManaPointsPercent, int EscapeHealthPointsPercent)
{
    public const int Skip = -1;
    public const int MaximumPercent = 100;

    public static AdventureSettings Default { get; } = new(15, 20, 15, 15, 0);

    public string? HealthPotionItemId { get; init; }

    public string? ManaPotionItemId { get; init; }

    public IReadOnlyList<string> Validate(Func<string, ItemDefinition?> items)
    {
        var reasons = new List<string>();
        int[] potionAndEscape = [PotionHealthPointsPercent, PotionManaPointsPercent, EscapeHealthPointsPercent];
        int[] rest = [RestHealthPointsPercent, RestManaPointsPercent];
        if (potionAndEscape.Any(percent => percent is < 0 or > MaximumPercent) || rest.Any(percent => percent is < Skip or > MaximumPercent))
        {
            reasons.Add(ErrorCodes.InvalidPercent);
        }

        if (!Accepts(HealthPotionItemId, PotionRules.IsHealthPotion) || !Accepts(ManaPotionItemId, PotionRules.IsManaPotion))
        {
            reasons.Add(ErrorCodes.InvalidPotion);
        }

        return reasons;

        bool Accepts(string? itemId, Func<ItemDefinition, bool> isKind) => itemId is null || (items(itemId) is { } item && isKind(item));
    }
}
