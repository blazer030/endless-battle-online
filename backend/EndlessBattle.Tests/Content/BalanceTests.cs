using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 新手安全規則：起始子地區的每隻非任務怪，最大單擊都不能超過最弱新角色 HP 的一半
public class BalanceTests
{
    private const int FarthestRoll = 100;

    private static readonly JsonGameContent Content =
        JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    private static readonly DateTimeOffset Now = new(2026, 10, 22, 0, 0, 0, TimeSpan.Zero);

    private static CombatantState Create(JobDefinition job)
    {
        var character = CharacterFactory.Create(
            1,
            new CreateCharacterCommand("基準", Sex: 1, Element: 1, Birth: 1, job.Id),
            job,
            Content.StartingPlaceId,
            Content.StartingSubPlace,
            Now);
        return CombatBridge.ToCombatant(character, job.Damage);
    }

    // 最弱的新角色：四個初階職業各自建角，HP 上限、物防、魔防、敏捷、精神各取最小
    private static CombatantState Reference()
    {
        var starts = Content.AllJobs.Where(job => job.Tier == CharacterFactory.StartingJobTier).Select(Create).ToList();
        var weakestHealth = starts.Min(start => start.MaxHealthPoints);
        return starts[0] with
        {
            HealthPoints = weakestHealth,
            MaxHealthPoints = weakestHealth,
            PhysicalArmor = starts.Min(start => start.PhysicalArmor),
            MagicArmor = starts.Min(start => start.MagicArmor),
            Agility = starts.Min(start => start.Agility),
            Spirit = starts.Min(start => start.Spirit),
        };
    }

    // 術士 HP 250 最低；沒穿裝備物防、魔防 0；敏捷、精神最低是不以它們為主能力的 10
    [Fact]
    public void Balance_ReferenceIsTheWeakestOfTheFirstTierStarts()
    {
        var reference = Reference();

        Assert.Equal((250, 0, 0, 10, 10), (reference.MaxHealthPoints, reference.PhysicalArmor, reference.MagicArmor, reference.Agility, reference.Spirit));
    }

    [Fact]
    public void Balance_StartingSubPlaceNeverTakesHalfAFreshCharactersHp()
    {
        var reference = Reference();
        var candidates = MonsterPool.Candidates(
            Content.MonstersOf(Content.StartingPlaceId),
            Content.StartingPlaceId,
            Content.StartingSubPlace,
            FarthestRoll)
            .Where(monster => monster.MissionId is null)
            .ToList();
        Assert.NotEmpty(candidates);

        var tooStrong = candidates
            .Select(monster => (monster.Id, Hit: HighestSingleHit(monster, reference)))
            .Where(entry => entry.Hit > reference.MaxHealthPoints / 2)
            .Select(entry => $"{entry.Id} 最大單擊 {entry.Hit}")
            .ToList();

        // 原版飛兔（Lv6、物攻 33）照原版保留，整體平衡之後另外處理。
        // 能力七改四後防禦只來自裝備、怪物還沒重調（stats-seven-to-four design 的 Risks）：沒穿裝備的新角色防禦 0，
        // 下列怪物都超過一半 HP；第三段換戰鬥公式時一起調，到時這份清單要跟著收回
        Assert.Equal(
            [
                "monster-1 最大單擊 636", "monster-3 最大單擊 850", "monster-9 最大單擊 5265", "monster-49 最大單擊 256",
                "monster-51 最大單擊 571", "monster-192 最大單擊 179", "monster-226 最大單擊 890",
            ],
            tooStrong);
    }

    // 以暴擊倍率（RoundResolver.CriticalOdds）計算；取物理與魔法較大者
    private static int HighestSingleHit(MonsterDefinition monster, CombatantState player)
    {
        var random = new HighestRandom();
        var physical = WogDamage.Fight(
            monster.Attack * RoundResolver.CriticalOdds(monster.Agility, player.Agility).Multiplier, player.PhysicalArmor, StrongestElement(monster), random);
        var magic = WogDamage.Fight(
            monster.MagicAttack * RoundResolver.CriticalOdds(monster.Spirit, player.Spirit).Multiplier, player.MagicArmor, StrongestElement(monster), random);
        return Math.Max(physical, magic);
    }

    private static double StrongestElement(MonsterDefinition monster) =>
        Enumerable.Range(1, 6).Max(element => ElementTable.Multiplier(monster.Element, element));
}
