using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 角色回應的轉換（不經資料庫）
public class CharacterResponseTests
{
    // 規格 job-proficiency-levels「Stored points above the sum SHALL be read as the sum」：舊存檔的 62,000 點回 50,000
    [Fact]
    public void JobProficiency_AboveTheSumReadsAsTheSum()
    {
        var character = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

        var response = CharacterEndpoints.ToResponse(
            character, [new JobProficiency("warrior", 62_000)], EquipmentBonus.Zero, TestGameContent.Instance);

        var warrior = Assert.Single(response.JobProficiency);
        Assert.Equal(50_000L, warrior.Proficiency);
    }

    // 規格 game-api-contract「The character reports its dominant attack kind」
    [Theory]
    [InlineData("sorcerer", AttackKind.Magic)]
    [InlineData("warrior", AttackKind.Physical)]
    public void DominantAttackKind_IsTheOneOfTheJob(string jobId, AttackKind expected)
    {
        var character = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with { JobId = jobId };

        var response = CharacterEndpoints.ToResponse(character, [], EquipmentBonus.Zero, TestGameContent.Instance);

        Assert.Equal(expected, response.DominantAttackKind);
    }
}
