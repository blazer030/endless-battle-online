using EndlessBattle.Domain.Skills;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格「Skill effects apply to the new battle values」的「Official skills keep their numbers」：
// 筆數是改名前的 skills.json 數出來的（76 招、509 級、720 個效果），改名只換名稱
public class OfficialSkillValueNamesTests
{
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static IEnumerable<SkillLevel> Levels => CustomContent.ImportedSkills(Content).SelectMany(skill => skill.Levels);

    private static IEnumerable<SkillEffect> Effects => Levels.SelectMany(level => level.Effects);

    [Fact]
    public void OfficialSkills_KeepTheirNumbersAfterTheRename()
    {
        // combat-stat-weights 把急影、獸騎、正義火雷各拆成兩個戰鬥值，效果多 30 個
        // 移除舊的施毒（skill-434，10 級、每級 2 個效果；變更 tier-two-hexer）後少 1 招、10 級、20 個效果
        Assert.Equal((75, 499, 730), (CustomContent.ImportedSkills(Content).Count(), Levels.Count(), Effects.Count()));

        // 改名前：Attack 94、MagicAttack 43、Defense 54、MagicDefense 17、PhysicalCriticalCap 10、MagicCriticalCap 10
        var statChanges = Effects.OfType<StatChangeEffect>().GroupBy(effect => effect.Stat).ToDictionary(group => group.Key, group => group.Count());
        Assert.Equal(
            new Dictionary<SkillStat, int>
            {
                // 舊的施毒（skill-434）移除後少 10（每級一個對手物理傷害降低）
                [SkillStat.PhysicalDamage] = 84,
                [SkillStat.MagicDamage] = 43,
                [SkillStat.PhysicalArmor] = 54,
                [SkillStat.MagicArmor] = 17,
                [SkillStat.HitRate] = 51,
                [SkillStat.Evasion] = 15,
                [SkillStat.PhysicalCriticalChance] = 54,
                [SkillStat.MagicCriticalChance] = 29,
                [SkillStat.PhysicalCriticalDamage] = 10,
                [SkillStat.MagicCriticalDamage] = 10,
                [SkillStat.EscapeRate] = 5,
                // combat-stat-weights：原本 Agility 67、Spirit 10 換成戰鬥值
                [SkillStat.HitRating] = 36,
                [SkillStat.EvasionRating] = 38,
                [SkillStat.PhysicalCriticalRating] = 16,
                [SkillStat.MagicCriticalResistanceRating] = 7,
                [SkillStat.MagicResistanceRating] = 10,
            },
            statChanges);

        // 改名前：能力基準 Attack 13、Defense 6；比能力的條件 MagicAttack 7
        var bases = Effects.SelectMany(ScalingOf).GroupBy(scaling => scaling.Basis).ToDictionary(group => group.Key, group => group.Count());
        Assert.Equal(
            new Dictionary<SkillScalingBasis, int>
            {
                [SkillScalingBasis.Strength] = 40,
                // 舊的施毒（skill-434）移除後少 10（每級一個智力 × 10% 的持續傷害）
                [SkillScalingBasis.Intelligence] = 39,
                [SkillScalingBasis.Agility] = 7,
                [SkillScalingBasis.Spirit] = 42,
                [SkillScalingBasis.SkillPoints] = 15,
                [SkillScalingBasis.PhysicalDamage] = 13,
                [SkillScalingBasis.PhysicalArmor] = 6,
            },
            bases);
        var conditionStats = Levels.SelectMany(level => level.Conditions).Where(condition => condition.Stat is not null)
            .GroupBy(condition => condition.Stat!.Value).ToDictionary(group => group.Key, group => group.Count());
        Assert.Equal(
            new Dictionary<SkillScalingBasis, int>
            {
                [SkillScalingBasis.Strength] = 20,
                [SkillScalingBasis.Intelligence] = 18,
                [SkillScalingBasis.Spirit] = 10,
                [SkillScalingBasis.MagicDamage] = 7,
            },
            conditionStats);

        // 抽查：爆氣、豪鬼、熱情律動的 lv10 的數值與回合
        Assert.Equal(
            new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 10, null, null, 3),
            Assert.Single(Content.GetSkill("skill-1").LevelAt(10).Effects));
        Assert.Equal(
            new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalCriticalDamage, null, 20, null, 1),
            Content.GetSkill("skill-464").LevelAt(10).Effects[0]);
        Assert.Equal(
            new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicCriticalDamage, null, 25, null, 2),
            Assert.Single(Content.GetSkill("skill-482").LevelAt(10).Effects));
    }

    private static IEnumerable<SkillScaling> ScalingOf(SkillEffect effect) => effect switch
    {
        StatChangeEffect change => change.Scaling ?? [],
        BonusDamageEffect bonus => bonus.Scaling,
        DamageOverTimeEffect overTime => overTime.Scaling,
        RestoreEffect restore => restore.Scaling ?? [],
        _ => [],
    };
}
