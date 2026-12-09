using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

public class LevelUpProficiencyServiceTests
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static LevelUpEvent LevelUpGiving(long proficiency) =>
        new(0, 2, new BaseStats(0, 0, 0, 0), 0, 0, proficiency, "測試戰士", 4, 4, null);

    // 設計「封頂在升級當下算」：讀熟練度之後、寫入之前別的請求加過，寫入時對現值再封一次，不超過五級門檻合計 50,000
    [Fact]
    public async Task RecordAsync_CapsAgainstTheValueAtWriteTime()
    {
        var proficiencies = new InMemoryJobProficiencyRepository();
        var service = new LevelUpProficiencyService(proficiencies, new InMemoryBuffRepository(), new InMemoryLodgingRepository(), TestGameContent.Instance);
        var character = TestCharacters.Default(1, "封頂", 1, null, DateTimeOffset.UnixEpoch) with { Id = 7 };
        await proficiencies.AddAsync(7, "warrior", 49_900, CancellationToken);

        await service.RecordAsync(character, [LevelUpGiving(400)], CancellationToken);

        var warrior = (await proficiencies.ListAsync(7, CancellationToken)).Single(entry => entry.JobId == "warrior");
        Assert.Equal(50_000, warrior.Proficiency);
    }
}
