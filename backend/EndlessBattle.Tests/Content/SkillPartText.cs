using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Tests.Content;

// 把技能一級的出手與效果寫成一行字，讓怪物專用技能的測試可以和規格的表逐列比對
internal static class SkillPartText
{
    // 出手寫「來源 傷害種類 百分比×下數」，後面依序接出手調整與「on hit」命中後的效果
    internal static string Of(SkillLevel level) => string.Join(", ",
        level.Strikes.Select(strike => $"{strike.Source} {strike.DamageType} {strike.Percent}%×{strike.Hits}"
            + string.Concat(strike.Modifiers.Select(modifier => $" {modifier.Kind} {modifier.Percent}%"))
            + (strike.OnHit.Count == 0 ? "" : " on hit " + string.Join(" and ", strike.OnHit.Select(Part))))
        .Concat(level.Effects.Select(Part)));

    private static string Scaled(IEnumerable<SkillScaling> scaling) => string.Join("+", scaling.Select(term => $"{term.Basis}×{term.Ratio}"));

    private static string Part(SkillEffect effect) => effect switch
    {
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent}% {change.Rounds} rounds",
        DamageOverTimeEffect overTime => $"DamageOverTime {Scaled(overTime.Scaling)} {overTime.Rounds} rounds" + (overTime.Layers is null ? "" : $" up to {overTime.Layers.Maximum} layers by {overTime.Layers.PerApplication}"),
        RestoreOverTimeEffect overTime => $"RestoreOverTime {overTime.Resource} {Scaled(overTime.Scaling ?? [])} {overTime.Rounds} rounds",
        RestoreEffect restore => $"Restore {restore.Resource} {restore.PercentOfMaximum}% of maximum",
        ReduceSkillPointsEffect reduce => $"ReduceSkillPoints {reduce.Amount}",
        StunEffect stun => $"Stun {stun.Chance}% {stun.Rounds} rounds",
        _ => effect.GetType().Name,
    };
}
