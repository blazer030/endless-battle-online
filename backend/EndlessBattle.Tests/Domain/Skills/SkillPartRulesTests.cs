using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;

namespace EndlessBattle.Tests.Domain.Skills;

// 一級的零件規則（SkillPartRules）：內容載入與後台草稿共用
public class SkillPartRulesTests
{
    private static readonly SkillStrike OneHit = new(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null);

    private static readonly RestoreOverTimeEffect Blessing = new(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.3)], Rounds: 3);

    // 有出手、冷卻 1 的一級
    private static SkillLevel StrikeLevel(params SkillEffect[] effects) => new(1, 0, 1, [], [], effects) { Strikes = [OneHit] };

    // 缺陷：每回合回復不能有 when，有出手的一級也一樣
    [Fact]
    public void A_restore_over_rounds_cannot_have_when() =>
        Assert.NotNull(SkillPartRules.RestoreOverTimeProblem(StrikeLevel(Blessing with { When = SkillEffectWhen.AnyStrikeHit })));

    // 持續 3 回合的每回合回復要放在有條件的一級（沒有條件的一級是常駐，rounds 要是 0）
    [Fact]
    public void A_restore_over_rounds_without_when_is_fine() =>
        Assert.Null(SkillPartRules.RestoreOverTimeProblem(StrikeLevel(Blessing) with { Conditions = [new SkillCondition(SkillConditionKind.Chance, 100)] }));

    private static readonly ResetCooldownEffect ResetOnCritical = new() { When = SkillEffectWhen.AnyStrikeCritical };

    private static StatChangeEffect Buff(int rounds) => new(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, rounds);

    // 重置冷卻與持續 2 回合以上的效果不能放在同一級（effects 或 onHit）
    [Theory]
    [InlineData(1, true)]
    [InlineData(2, false)]
    public void A_reset_cooldown_cannot_sit_beside_a_lasting_effect(int rounds, bool fine) =>
        Assert.Equal(fine, SkillPartRules.ResetCooldownProblem(StrikeLevel(ResetOnCritical, Buff(rounds))) is null);

    [Fact]
    public void A_reset_cooldown_cannot_sit_beside_a_lasting_on_hit_effect()
    {
        var level = StrikeLevel(ResetOnCritical) with { Strikes = [OneHit with { OnHit = [Buff(3)] }] };

        Assert.NotNull(SkillPartRules.ResetCooldownProblem(level));
    }
}
