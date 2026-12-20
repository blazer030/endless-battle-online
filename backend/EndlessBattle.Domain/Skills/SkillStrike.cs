using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Domain.Skills;

// 技能自己的一擊從哪個值算：物理傷害、魔法傷害、兩面（物理與魔法各一份）、施放者的普通攻擊，或四項能力之一
public enum StrikeSource
{
    PhysicalDamage,
    MagicDamage,
    BothDamage,
    NormalAttack,
    Strength,
    Intelligence,
    Agility,
    Spirit,
}

// 攻擊技能一級的出手設定（規格 skill-strikes）：發動時取代那一次普通攻擊，打 Hits 下、每下 Percent% 的來源值，造成 DamageType 的傷害。
// JudgedAs 只有來源是能力時寫（內容檔原樣保留），命中與暴擊照 JudgedSide；來源是普通攻擊時沒有 DamageType、JudgedAs，照施放者的普通攻擊。
// 來源是兩面時沒有 Percent、DamageType、JudgedAs，改用 PhysicalPercent 與 MagicPercent；Percent 是 null 代表內容沒寫
public sealed record SkillStrike(StrikeSource Source, double? Percent, int Hits, DamageType? DamageType, AttackKind? JudgedAs)
{
    // 對這一筆每一下的調整，照清單順序
    public IReadOnlyList<StrikeModifier> Modifiers { get; init; } = [];

    // 這一筆在一次發動裡第一下打中時生效的效果
    public IReadOnlyList<SkillEffect> OnHit { get; init; } = [];

    // 這一筆打不打的條件（規格 skill-strikes「A strike entry can wait for the earlier entries」）；null 是一定打
    public StrikeWhen? When { get; init; }

    // 來源是兩面（BothDamage）時，物理那一份與魔法那一份各自的百分比
    public double? PhysicalPercent { get; init; }

    public double? MagicPercent { get; init; }

    // 這一筆的每一下同時算一次普通攻擊（規格 skill-strikes「A strike entry can count as a normal attack」）
    public bool CountsAsNormalAttack { get; init; }

    // 清單照內容比對，不比參考
    public bool Equals(SkillStrike? other) =>
        other is not null && (Source, Percent, Hits, DamageType, JudgedAs, PhysicalPercent, MagicPercent, When, CountsAsNormalAttack)
            == (other.Source, other.Percent, other.Hits, other.DamageType, other.JudgedAs, other.PhysicalPercent, other.MagicPercent, other.When, other.CountsAsNormalAttack)
        && Modifiers.SequenceEqual(other.Modifiers) && OnHit.SequenceEqual(other.OnHit);

    public override int GetHashCode() =>
        HashCode.Combine(Source, Percent, Hits, DamageType, JudgedAs, PhysicalPercent, MagicPercent, (When, CountsAsNormalAttack, Modifiers.Count + OnHit.Count));

    // ToString 只印內容寫的值：SinglePercent、JudgedSide 在沒寫的來源會丟例外，不能被記錄型別預設的 ToString 讀到
    private bool PrintMembers(System.Text.StringBuilder builder)
    {
        builder.Append($"Source = {Source}, Percent = {Percent}, Hits = {Hits}, DamageType = {DamageType}, JudgedAs = {JudgedAs}, ");
        builder.Append($"PhysicalPercent = {PhysicalPercent}, MagicPercent = {MagicPercent}, When = {When}, CountsAsNormalAttack = {CountsAsNormalAttack}, ");
        builder.Append($"Modifiers = {Modifiers.Count}, OnHit = {OnHit.Count}");
        return true;
    }

    // 只有一份傷害的來源一定有 Percent（載入檢查保證）
    public double SinglePercent => Percent ?? throw new InvalidOperationException($"來源 {Source} 的出手必須有 Percent");

    public bool IsStatSource => Source is not (StrikeSource.PhysicalDamage or StrikeSource.MagicDamage or StrikeSource.BothDamage or StrikeSource.NormalAttack);

    // 來源是傷害時照來源那一面；來源是能力時照 JudgedAs（載入檢查保證有寫）
    public AttackKind JudgedSide => Source switch
    {
        StrikeSource.PhysicalDamage => AttackKind.Physical,
        StrikeSource.MagicDamage => AttackKind.Magic,
        _ => JudgedAs ?? throw new InvalidOperationException($"來源 {Source} 的出手必須有 JudgedAs"),
    };
}

// 出手一筆的條件：AllPreviousStrikesHit 是同一次發動裡前面每一筆的每一下都命中才打；
// AllPreviousStrikesCritical 是前面每一下都命中而且暴擊才打（兩面的一下打中的任一份暴擊就算）
public enum StrikeWhen
{
    AllPreviousStrikesHit,
    AllPreviousStrikesCritical,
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
    TrueDamageShare,
}

// 出手一筆的一項調整（規格 skill-strikes「Strike entries can carry adjustments」）：Percent 給 DamageMultiplier、IgnoreArmor，
// Amount 給 HitRate、CriticalChance（百分點）；Chance 是每一下各擲一次的機率，null 是一定有、不擲骰
public sealed record StrikeModifier(StrikeModifierKind Kind, double? Percent, double? Amount, int? Chance)
{
    // 只在那一下結算前、對手的 HP×100 低於這個值×最大 HP 時才算；null 是不看對手的 HP（只有 DamageMultiplier 可以有）
    public double? OpponentHitPointsBelow { get; init; }

    // true 時只在那一下結算前、對手的 HP 比例高於出手一方的 HP 比例時才算；null 是不比（只接受 true，只有 DamageMultiplier 可以有）
    public bool? OpponentHitPointsShareAboveOwn { get; init; }
}

// 出手設定違反的規則：Message 接在「技能 編號 」之後；Level 是出問題的那一級，整個技能的問題時是 null
// ConcernsDelay：問題在那一級的 strikeDelayRounds，不在出手清單
public sealed record SkillStrikeProblem(int? Level, string Message)
{
    public bool ConcernsDelay { get; init; }
}
