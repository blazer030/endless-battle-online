using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「A level's strikes can be delayed」：延遲出手在回合開頭的倒數之前落下，落下時開始的封鎖、技能持續與冷卻
// 都從落下的那一回合起算；延後的一級持續到發動時的效果與落下後的持續較長的那個
public class SkillCasterLandingTests
{
    private static readonly ScriptedRandom Random = new(0.0);

    private static CombatantState State() =>
        new(100, 100, 100, 100, Damage.Fixed(100), Damage.Fixed(100), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20);

    private static SkillLevel Level(int cooldown, params SkillEffect[] effects) =>
        new(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects);

    private static StatChangeEffect Boost(int rounds) => new(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 50, Amount: null, Scaling: null, Rounds: rounds);

    private static EquippedSkill Skill(SkillTiming timing, SkillLevel level, SkillRole role = SkillRole.Support) =>
        new(new SkillDefinition("skill", "skill", SkillType.Active, timing, "", [level]) { Role = role }, 1, 1);

    // 落下的那一回合：落下時做 landing，接著回合開頭的倒數
    private static void LandingRound(SkillCaster caster, Action landing)
    {
        caster.BeginLandings();
        landing();
        caster.EndLandings();
        caster.ExpireAtRoundStart();
    }

    [Fact]
    public void A_silence_started_at_the_landing_covers_the_landing_round()
    {
        var caster = new SkillCaster(State(), [Skill(SkillTiming.BeforeAttack, Level(0, Boost(1)))]);
        caster.ExpireAtRoundStart();

        LandingRound(caster, () => caster.Silence(1));
        var landingRound = caster.CastBeforeAttack(100, 100, Random);
        caster.ExpireAtRoundStart();

        Assert.Empty(landingRound);
        Assert.Single(caster.CastBeforeAttack(100, 100, Random));
    }

    // 冷卻 1、效果 1 回合：落下的那一回合持續中，下一回合冷卻中，再下一回合才能再發動
    [Fact]
    public void A_skill_cast_at_the_landing_lasts_and_cools_down_from_the_landing_round()
    {
        var caster = new SkillCaster(State(), [Skill(SkillTiming.AfterMagicHit, Level(1, Boost(1)))]);
        caster.ExpireAtRoundStart();
        IReadOnlyList<SkillCast> AfterHit() => caster.CastAfterHit(SkillTiming.AfterMagicHit, damage: 100, healthPoints: 100, manaPoints: 100, Random);

        IReadOnlyList<SkillCast> atLanding = [];
        LandingRound(caster, () => atLanding = AfterHit());
        var landingRound = (caster.Current.PhysicalDamage, AfterHit().Count);
        caster.ExpireAtRoundStart();
        var nextRound = (caster.Current.PhysicalDamage, AfterHit().Count);
        caster.ExpireAtRoundStart();

        Assert.Single(atLanding);
        Assert.Equal((1.5, 0), landingRound);
        Assert.Equal((1.0, 0), nextRound);
        Assert.Single(AfterHit());
    }

    // 發動時的效果 3 回合、延後 2、冷卻 2：第 1 回合發動，持續到第 3 回合結束（3 回合與 2 + 1 回合較長的），第 4 回合能再發動
    [Fact]
    public void A_delayed_level_is_lasting_until_the_longer_of_its_activation_effects_and_its_landing()
    {
        var level = Level(2, Boost(3)) with { Strikes = [new SkillStrike(StrikeSource.MagicDamage, 400, 1, DamageType.Magic, JudgedAs: null)], StrikeDelayRounds = 2 };
        var caster = new SkillCaster(State(), [Skill(SkillTiming.BeforeAttack, level, SkillRole.Attack)]);
        caster.ExpireAtRoundStart();
        Assert.Single(caster.CastAttack(100, 100, Random));

        var activations = Enumerable.Range(2, 4).Select(_ =>
        {
            caster.ExpireAtRoundStart();
            return caster.CastAttack(100, 100, Random).Count;
        }).ToList();

        Assert.Equal([0, 0, 1, 0], activations);
    }
}
