using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Jobs;

// 規格 game-api-contract「The character reports its dominant attack kind」
public class JobDamageDominantAttackKindTests
{
    [Theory]
    [InlineData(NormalAttack.Physical, 1, 0.5, AttackKind.Physical)]
    [InlineData(NormalAttack.Physical, 0.9, 0.5, AttackKind.Physical)]
    [InlineData(NormalAttack.Magic, 0.5, 1, AttackKind.Magic)]
    [InlineData(NormalAttack.Magic, 0.5, 0.9, AttackKind.Magic)]
    [InlineData(NormalAttack.Both, 1, 0.1, AttackKind.Physical)]
    [InlineData(NormalAttack.Both, 0.6, 0.4, AttackKind.Physical)]
    [InlineData(NormalAttack.Both, 0.6, 0.6, AttackKind.Physical)]
    [InlineData(NormalAttack.Both, 0.3, 0.7, AttackKind.Magic)]
    public void DominantAttackKind_FollowsTheNormalAttackThenTheLargerWeightTotal(
        NormalAttack normalAttack, double physicalWeight, double magicWeight, AttackKind expected)
    {
        var damage = new JobDamage(new StatWeights(physicalWeight, 0, 0, 0), new StatWeights(0, magicWeight, 0, 0), 70) { NormalAttack = normalAttack };

        Assert.Equal(expected, damage.DominantAttackKind);
    }

    [Fact]
    public void DominantAttackKind_OfTheOfficialJobs()
    {
        var content = JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

        var magicJobs = content.AllJobs.Where(job => job.Damage.DominantAttackKind == AttackKind.Magic).Select(job => job.Name);

        Assert.Equal(14, content.AllJobs.Count);
        Assert.Equal(["術士", "樂手", "魔導師", "祈禱師", "吟遊詩人", "咒術師"], magicJobs);
    }
}
