using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Domain.Skills;

// 攻擊技能自己的一擊從哪個值算：物理傷害、魔法傷害，或四項能力之一
public enum StrikeSource
{
    PhysicalDamage,
    MagicDamage,
    Strength,
    Intelligence,
    Agility,
    Spirit,
}

// 攻擊技能一級的出手設定（規格 skill-strikes）：發動時取代那一次普通攻擊，打 Hits 下、每下 Percent% 的來源值，造成 DamageType 的傷害。
// JudgedAs 只有來源是能力時寫（內容檔原樣保留），命中與暴擊照 JudgedSide
public sealed record SkillStrike(StrikeSource Source, double Percent, int Hits, DamageType DamageType, AttackKind? JudgedAs)
{
    public bool IsStatSource => Source is not (StrikeSource.PhysicalDamage or StrikeSource.MagicDamage);

    // 來源是傷害時照來源那一面；來源是能力時照 JudgedAs（載入檢查保證有寫）
    public AttackKind JudgedSide => Source switch
    {
        StrikeSource.PhysicalDamage => AttackKind.Physical,
        StrikeSource.MagicDamage => AttackKind.Magic,
        _ => JudgedAs ?? throw new InvalidOperationException($"來源 {Source} 的出手必須有 JudgedAs"),
    };
}

// 出手設定違反的規則：Message 接在「技能 編號 」之後；Level 是出問題的那一級，整個技能的問題時是 null
public sealed record SkillStrikeProblem(int? Level, string Message);
