using EndlessBattle.Api.Endpoints;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Api;

// 角色回應的轉換（不經資料庫）
public class CharacterResponseTests
{
    // 規格 job-proficiency-levels「Stored points above the sum SHALL be read as the sum」：舊存檔的 62,000 點回 50,000，技能點不動
    [Fact]
    public void JobProficiency_AboveTheSumReadsAsTheSum()
    {
        var character = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch);

        var response = CharacterEndpoints.ToResponse(
            character, [new JobProficiency("warrior", 62_000, 7)], EquipmentBonus.Zero, TestGameContent.Instance);

        var warrior = Assert.Single(response.JobProficiency);
        Assert.Equal((50_000L, 7L), (warrior.Proficiency, warrior.SkillPoints));
    }
}
