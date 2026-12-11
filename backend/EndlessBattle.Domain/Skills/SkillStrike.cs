using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Domain.Skills;

// 技能自己的一擊從哪個值算：物理傷害、魔法傷害、施放者的普通攻擊，或四項能力之一
public enum StrikeSource
{
    PhysicalDamage,
    MagicDamage,
    NormalAttack,
    Strength,
    Intelligence,
    Agility,
    Spirit,
}

// 攻擊技能一級的出手設定（規格 skill-strikes）：發動時取代那一次普通攻擊，打 Hits 下、每下 Percent% 的來源值，造成 DamageType 的傷害。
// JudgedAs 只有來源是能力時寫（內容檔原樣保留），命中與暴擊照 JudgedSide；來源是普通攻擊時沒有 DamageType、JudgedAs，照施放者的普通攻擊
public sealed record SkillStrike(StrikeSource Source, double Percent, int Hits, DamageType? DamageType, AttackKind? JudgedAs)
{
    // 對這一筆每一下的調整，照清單順序
    public IReadOnlyList<StrikeModifier> Modifiers { get; init; } = [];

    // 這一筆在一次發動裡第一下打中時生效的效果
    public IReadOnlyList<SkillEffect> OnHit { get; init; } = [];

    // 清單照內容比對，不比參考
    public bool Equals(SkillStrike? other) =>
        other is not null && (Source, Percent, Hits, DamageType, JudgedAs) == (other.Source, other.Percent, other.Hits, other.DamageType, other.JudgedAs)
        && Modifiers.SequenceEqual(other.Modifiers) && OnHit.SequenceEqual(other.OnHit);

    public override int GetHashCode() => HashCode.Combine(Source, Percent, Hits, DamageType, JudgedAs, Modifiers.Count, OnHit.Count);

    public bool IsStatSource => Source is not (StrikeSource.PhysicalDamage or StrikeSource.MagicDamage or StrikeSource.NormalAttack);

    // 來源是傷害時照來源那一面；來源是能力時照 JudgedAs（載入檢查保證有寫）
    public AttackKind JudgedSide => Source switch
    {
        StrikeSource.PhysicalDamage => AttackKind.Physical,
        StrikeSource.MagicDamage => AttackKind.Magic,
        _ => JudgedAs ?? throw new InvalidOperationException($"來源 {Source} 的出手必須有 JudgedAs"),
    };
}

public enum StrikeModifierKind
{
    DamageMultiplier,
    HitRate,
    CriticalChance,
    AlwaysHit,
    AlwaysCritical,
    IgnoreArmor,
    DamagePerSkillPointSpent,
}

// 出手一筆的一項調整（規格 skill-strikes「Strike entries can carry adjustments」）：Percent 給 DamageMultiplier、IgnoreArmor，
// Amount 給 HitRate、CriticalChance（百分點）；Chance 是每一下各擲一次的機率，null 是一定有、不擲骰
public sealed record StrikeModifier(StrikeModifierKind Kind, double? Percent, double? Amount, int? Chance);

// 出手設定違反的規則：Message 接在「技能 編號 」之後；Level 是出問題的那一級，整個技能的問題時是 null
public sealed record SkillStrikeProblem(int? Level, string Message);
