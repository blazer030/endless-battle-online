using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;

namespace EndlessBattle.Domain.Items;

public enum BuffKind
{
    Experience,
    JobExperience,
    Attack,
    Magic,
    Defense,
    MagicDefense,
}

// 密藥：喝下後 Seconds 秒內，指定項目乘上 Multiplier
public sealed record ElixirSpec(BuffKind Kind, double Multiplier, int Seconds);

// 開打時刻落在 [StartsAt, EndsAt) 的場次才生效；每個角色每種至多一筆。ItemId 是最後喝的道具，住宿與舊資料為 null
public sealed record CharacterBuff(BuffKind Kind, double Multiplier, DateTimeOffset StartsAt, DateTimeOffset EndsAt, string? ItemId = null)
{
    public bool ActiveAt(DateTimeOffset at) => StartsAt <= at && at < EndsAt;

    // 到期時刻（含）起不再列出
    public bool ExpiredAt(DateTimeOffset at) => EndsAt <= at;
}

public static class Buffs
{
    // 沒有生效的 → 1
    public static double Multiplier(IReadOnlyList<CharacterBuff> buffs, BuffKind kind, DateTimeOffset at) =>
        Multiplier(buffs, kind, at, lodgings: []);

    // 密藥與房型加成同種同時生效時相乘；住宿每次入住一筆、時段不重疊，取 at 所在的那筆
    public static double Multiplier(IReadOnlyList<CharacterBuff> buffs, BuffKind kind, DateTimeOffset at, IReadOnlyList<CharacterBuff> lodgings)
    {
        var elixir = buffs.Where(buff => buff.Kind == kind && buff.ActiveAt(at)).Select(buff => buff.Multiplier).DefaultIfEmpty(1).Max();
        var lodging = lodgings.FirstOrDefault(stay => stay.ActiveAt(at));

        return lodging is not null && lodging.Kind == kind ? elixir * lodging.Multiplier : elixir;
    }

    // 兩份傷害的上下限、物理與魔法護甲各乘倍率後以 PHP round 取整；負護甲照 CombatFormulas.ScaleArmor
    public static CombatantState ApplyTo(CombatantState player, IReadOnlyList<CharacterBuff> buffs, DateTimeOffset at) =>
        ApplyTo(player, buffs, at, lodgings: []);

    public static CombatantState ApplyTo(CombatantState player, IReadOnlyList<CharacterBuff> buffs, DateTimeOffset at, IReadOnlyList<CharacterBuff> lodgings) => player with
    {
        PhysicalDamage = player.PhysicalDamage?.Scale(Multiplier(buffs, BuffKind.Attack, at, lodgings)),
        MagicDamage = player.MagicDamage?.Scale(Multiplier(buffs, BuffKind.Magic, at, lodgings)),
        PhysicalArmor = ScaleArmor(player.PhysicalArmor, Multiplier(buffs, BuffKind.Defense, at, lodgings)),
        MagicArmor = ScaleArmor(player.MagicArmor, Multiplier(buffs, BuffKind.MagicDefense, at, lodgings)),
    };

    public static CharacterBuff Start(string itemId, ElixirSpec elixir, DateTimeOffset now) =>
        new(elixir.Kind, elixir.Multiplier, now, now.AddSeconds(elixir.Seconds), itemId);

    // 經驗與熟練度用：倍率 1 時原值不動
    public static long Scale(long value, double multiplier) =>
        multiplier == 1 ? value : (long)Math.Round(value * multiplier, MidpointRounding.AwayFromZero);

    private static int ScaleArmor(int armor, double multiplier) =>
        multiplier == 1 ? armor : DerivedStats.RoundLikePhp(CombatFormulas.ScaleArmor(armor, multiplier));
}
