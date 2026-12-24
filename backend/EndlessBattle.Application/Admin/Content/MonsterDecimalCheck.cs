using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

// 會隨等級放大的數值最多寫到小數一位，規則與內容載入相同；存檔前就拒絕，不寫草稿
public sealed class MonsterDecimalCheck : IContentRecordCheck<MonsterRecord>
{
    public Task<ContentFieldError?> FindErrorAsync(MonsterRecord record, CancellationToken cancellationToken) =>
        Task.FromResult(
            ScaledFields(record).FirstOrDefault(entry => entry.Value is { } value && !MonsterDefinition.HasAllowedDecimals(value)) is { Field: { } field }
                ? new ContentFieldError(field, "最多寫到小數一位")
                : null);

    private static IEnumerable<(string Field, decimal? Value)> ScaledFields(MonsterRecord monster) =>
    [
        ("hitPoints", monster.HitPoints),
        ("skillPoints", monster.SkillPoints),
        ("physicalDamage", monster.PhysicalDamage),
        ("magicDamage", monster.MagicDamage),
        ("physicalArmor", monster.PhysicalArmor),
        ("magicArmor", monster.MagicArmor),
        ("strength", monster.Strength),
        ("intelligence", monster.Intelligence),
        ("agility", monster.Agility),
        ("spirit", monster.Spirit),
        ("experience", monster.Experience),
        ("money", monster.Money),
        .. RatingFields.Of(monster),
    ];
}
