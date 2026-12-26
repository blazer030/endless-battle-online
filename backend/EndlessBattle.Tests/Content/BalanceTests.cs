using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 新手安全規則：起始子地區的每隻非任務怪，在那裡遇得到的最高等級，最大單擊都不能超過最弱新角色 HP 的一半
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
            new CreateCharacterCommand("基準", Sex: 1, Birth: 1, job.Id),
            job,
            Content.StartingPlaceId,
            Content.StartingSubPlace,
            Now);
        return CombatBridge.ToCombatant(character, job, []);
    }

    // 最弱的新角色：四個初階職業各自建角，HP 上限、物理護甲、魔法護甲、敏捷、精神各取最小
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

    // 術士 HP 250 最低；沒穿裝備只有能力換算的基本護甲，物理、魔法最低都是 1；敏捷、精神最低是不以它們為主能力的 10
    [Fact]
    public void Balance_ReferenceIsTheWeakestOfTheFirstTierStarts()
    {
        var reference = Reference();

        Assert.Equal((250, 1, 1, 10, 10), (reference.MaxHealthPoints, reference.PhysicalArmor, reference.MagicArmor, reference.Agility, reference.Spirit));
    }

    [Fact]
    public void Balance_StartingSubPlaceNeverTakesHalfAFreshCharactersHp()
    {
        var reference = Reference();
        var candidates = MonsterPool.Candidates(
            Content.EncountersOf(Content.StartingPlaceId),
            Content.StartingPlaceId,
            Content.StartingSubPlace,
            FarthestRoll)
            .Where(candidate => candidate.Monster.MissionId is null)
            .ToList();
        Assert.NotEmpty(candidates);

        var tooStrong = candidates
            .Select(candidate => (candidate.Monster.Id, Hit: HighestSingleHit(candidate.Monster.AtLevel(candidate.MaximumLevel), reference)))
            .Where(entry => entry.Hit > reference.MaxHealthPoints / 2)
            .Select(entry => $"{entry.Id} 最大單擊 {entry.Hit}")
            .ToList();

        // 過渡狀態：怪物還沒重調。新公式的怪物傷害只跟攻擊成正比（不再平方），起始地區已沒有超過一半 HP 的怪；
        // 怪物重調後這裡要重新確認
        Assert.Empty(tooStrong);
    }

    // 暴擊（取上限×暴擊傷害）、最剋制的屬性，再用參考角色的護甲減傷、不被魔法抵抗；取物理與魔法較大者
    private static int HighestSingleHit(MonsterDefinition monster, CombatantState player)
    {
        var state = CombatantState.From(monster);
        int Part(DamageRange range, AttackKind kind, int armor) => CombatFormulas.Mitigate(
            DerivedStats.RoundLikePhp(CombatFormulas.RollPart(range, critical: true, state.CriticalDamageOf(kind), new HighestRandom()) * StrongestElement(monster)),
            armor,
            state.ArmorPenetration);
        return Math.Max(
            Part(state.PhysicalDamage!, AttackKind.Physical, player.PhysicalArmor),
            Part(state.MagicDamage!, AttackKind.Magic, player.MagicArmor));
    }

    private static double StrongestElement(MonsterDefinition monster) =>
        Enumerable.Range(1, 6).Max(element => ElementTable.Multiplier(monster.Element, element));
}
