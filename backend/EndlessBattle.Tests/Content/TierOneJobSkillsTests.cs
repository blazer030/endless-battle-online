using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 tier-one-job-skills：戰士與盜賊的新技能（正式內容）
public class TierOneJobSkillsTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly long[] LearningMoney = [1000, 5000, 20000, 60000, 150000];

    private static string Effects(SkillLevel level) => string.Join(", ", level.Effects.Select(effect => effect switch
    {
        DamageReductionEffect reduction => $"DamageReduction {reduction.AttackKind} {reduction.Percent}"
            + (reduction.WhileHitPointsBelow is { } threshold ? $" below {threshold}" : ""),
        StatChangeEffect change => $"{change.Target} {change.Stat} {change.Percent?.ToString() ?? $"+{change.Amount}"}"
            + (change.Trigger is { } trigger ? $" {trigger}" : ""),
        ResetCooldownEffect reset => $"ResetCooldown {reset.When}",
        _ => effect.GetType().Name,
    }));

    private static string Strikes(SkillLevel level) =>
        string.Join(", ", level.Strikes.Select(strike => $"{strike.Source} {strike.DamageType} {strike.Percent}% ×{strike.Hits}"));

    // 規格「Tier-one jobs teach the new skills」：5 級、沒有前置、學習金額
    [Theory]
    [InlineData("skill-701", "重斬", SkillType.Active, SkillRole.Attack)]
    [InlineData("skill-702", "鐵壁", SkillType.Passive, SkillRole.Support)]
    [InlineData("skill-705", "連擊", SkillType.Active, SkillRole.Attack)]
    [InlineData("skill-706", "急影", SkillType.Passive, SkillRole.Support)]
    public void New_skills_have_five_levels_and_the_learning_money(string skillId, string name, SkillType type, SkillRole role)
    {
        var skill = Content.GetSkill(skillId);

        Assert.Equal((name, type, role, SkillTiming.BeforeAttack, 5), (skill.Name, skill.Type, skill.Role, skill.Timing, skill.MaxLevel));
        Assert.Null(skill.Prerequisite);
        Assert.Equal(LearningMoney, skill.Levels.Select(level => level.Money));
    }

    // 規格「戰士 skills」「盜賊 skills」：主動技能機率 100、SP 消耗、冷卻與出手
    [Theory]
    [InlineData("skill-701", 1, 8, 5, "PhysicalDamage Physical 140% ×1", "")]
    [InlineData("skill-701", 2, 9, 5, "PhysicalDamage Physical 148% ×1", "")]
    [InlineData("skill-701", 3, 10, 5, "PhysicalDamage Physical 156% ×1", "")]
    [InlineData("skill-701", 4, 11, 5, "PhysicalDamage Physical 164% ×1", "")]
    [InlineData("skill-701", 5, 12, 4, "PhysicalDamage Physical 175% ×1", "")]
    [InlineData("skill-705", 1, 6, 4, "PhysicalDamage Physical 70% ×2", "")]
    [InlineData("skill-705", 2, 7, 4, "PhysicalDamage Physical 75% ×2", "")]
    [InlineData("skill-705", 3, 8, 4, "PhysicalDamage Physical 80% ×2", "")]
    [InlineData("skill-705", 4, 9, 4, "PhysicalDamage Physical 85% ×2", "")]
    [InlineData("skill-705", 5, 10, 4, "PhysicalDamage Physical 95% ×2", "ResetCooldown AnyStrikeCritical")]
    public void Attack_skill_levels_follow_the_tables(string skillId, int number, int skillPoints, int cooldown, string strikes, string effects)
    {
        var level = Content.GetSkill(skillId).LevelAt(number);

        Assert.Equal([new SkillCondition(SkillConditionKind.Chance, 100)], level.Conditions);
        Assert.Equal([new SkillCost(SkillCostKind.SkillPoints, skillPoints)], level.Costs);
        Assert.Equal((cooldown, strikes, effects), (level.Cooldown, Strikes(level), Effects(level)));
    }

    // 規格「戰士 skills」「盜賊 skills」：常駐，沒有條件、消耗與冷卻
    [Theory]
    [InlineData("skill-702", 1, "DamageReduction Physical 3")]
    [InlineData("skill-702", 2, "DamageReduction Physical 4")]
    [InlineData("skill-702", 3, "DamageReduction Physical 5")]
    [InlineData("skill-702", 4, "DamageReduction Physical 6")]
    [InlineData("skill-702", 5, "DamageReduction Physical 8, DamageReduction Physical 8 below 30")]
    [InlineData("skill-706", 1, "Caster EvasionRating 3, Caster HitRating 3")]
    [InlineData("skill-706", 2, "Caster EvasionRating 4, Caster HitRating 4")]
    [InlineData("skill-706", 3, "Caster EvasionRating 5, Caster HitRating 5")]
    [InlineData("skill-706", 4, "Caster EvasionRating 6, Caster HitRating 6")]
    [InlineData("skill-706", 5, "Caster EvasionRating 8, Caster HitRating 8, Caster HitRate +20 Evaded")]
    public void Always_on_skill_levels_follow_the_tables(string skillId, int number, string effects)
    {
        var level = Content.GetSkill(skillId).LevelAt(number);

        Assert.Equal((0, 0, 0, 0), (level.Conditions.Count, level.Costs.Count, level.Cooldown, level.Strikes.Count));
        Assert.Equal(effects, Effects(level));
    }

    // 規格「Tier-one jobs teach the new skills」的例子表：戰士與盜賊只教這兩招
    [Theory]
    [InlineData("job-6", "skill-701", "skill-702")]
    [InlineData("job-8", "skill-705", "skill-706")]
    public void Warriors_and_thieves_teach_only_the_new_skills(string jobId, string first, string second) =>
        Assert.Equal([first, second], Content.SkillsOf(jobId).Select(skill => skill.Id).Order());

    private static CombatantState Fighter(int healthPoints = 1000, int skillPoints = 100) =>
        new(healthPoints, MaxHealthPoints: 1000, skillPoints, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 0);

    private static CombatantState Dummy() =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(10), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0,
            Strength: 10, Intelligence: 0);

    private static EquippedSkill Equip(string skillId, int level) => new(Content.GetSkill(skillId), level, Slot: 1);

    // 玩家的技能在哪幾回合發動
    private static List<int> RoundsUsed(BattleOutcome outcome, string skillId)
    {
        var rounds = new List<int>();
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Player, Triggered: false } skill && skill.SkillId == skillId)
            {
                rounds.Add(round);
            }
        }

        return rounds;
    }

    // 規格「重斬 at level 1」：扣 8 SP、取代普通攻擊打一下 140（對手沒有護甲）、接下來 5 次出手不能再選。擲骰一律 0.5：命中、不暴擊
    [Fact]
    public void Heavy_strike_at_level_one()
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-701", 1)], new ScriptedRandom(0.5));

        var cast = outcome.Events.OfType<SkillEvent>().First(skill => skill.Caster == CombatSide.Player);
        Assert.Equal(92, cast.ManaPointsAfter);
        Assert.Equal(140, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).Damage);
        Assert.Equal([1, 7], RoundsUsed(outcome, "skill-701").Take(2));
    }

    // 規格「鐵壁 at level 5 with low HP」：最大 HP 1000、299 HP 時受到的物理傷害 -16%
    [Fact]
    public void Iron_wall_at_level_five_with_low_health_points()
    {
        var caster = new SkillCaster(Fighter(healthPoints: 299), [Equip("skill-702", 5)]);

        Assert.Equal(0.84, caster.Current.PhysicalTaken, 10);
    }

    // 規格「連擊 at level 5 with a critical hit」：第 1 回合玩家先攻（0.1）、技能機率 0.1，第一下命中不暴擊、第二下暴擊 → 第 2 回合可以再選；
    // 都沒暴擊時照冷卻 4 等到第 6 回合
    [Theory]
    [InlineData(new[] { 0.1, 0.1, 0.1, 0.5, 0.5, 0.1, 0.1 }, 2)]
    [InlineData(new[] { 0.1, 0.1 }, 6)]
    public void Flurry_at_level_five_with_a_critical_hit(double[] rolls, int nextRound)
    {
        var outcome = WogBattle.Run(Fighter(), Dummy(), [Equip("skill-705", 5)], new ScriptedRandom(0.5, rolls));

        Assert.Equal([1, nextRound], RoundsUsed(outcome, "skill-705").Take(2));
    }

    // 規格「急影 at level 5 after an evasion」：迴避後自己命中率 +20 到下一次出手結束
    [Fact]
    public void Swift_shadow_at_level_five_after_an_evasion()
    {
        var caster = new SkillCaster(Fighter(), [Equip("skill-706", 5)]);
        Assert.Equal(0, caster.Current.HitRate);

        caster.Evaded();
        Assert.Equal(20, caster.Current.HitRate);

        caster.EndAttack();
        Assert.Equal(0, caster.Current.HitRate);
    }
}
