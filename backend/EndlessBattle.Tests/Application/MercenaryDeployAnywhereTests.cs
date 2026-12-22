using EndlessBattle.Application.Common;
using EndlessBattle.Application.Mercenaries;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 規格 mercenaries「Deploying and resting」：內容裡的每個地點都能派（TestContent 的 17 測試禁地也一樣），沒有的地點才擋
public class MercenaryDeployAnywhereTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Now = new(2026, 3, 1, 12, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly InMemoryCharacterRepository characters = new();
    private readonly InMemoryMercenaryRepository mercenaries = new();
    private readonly MercenaryService service;

    public MercenaryDeployAnywhereTests()
    {
        service = new MercenaryService(characters, mercenaries, Content, new FakeClock(Now), new InMemoryUnitOfWork(characters, mercenaries));
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<long> HireAsync()
    {
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        await service.HireAsync(AccountId, "test-mercenary", CancellationToken);
        return character.Id;
    }

    // Deploying to a place that used to be restricted
    [Fact]
    public async Task Deploy_ToPlace17_Succeeds()
    {
        var characterId = await HireAsync();

        await service.DeployAsync(AccountId, placeId: 17, CancellationToken);

        Assert.Equal(17, (await mercenaries.FindAsync(characterId, CancellationToken))!.PlaceId);
    }

    // Deploying to an unknown place
    [Fact]
    public async Task Deploy_ToAnUnknownPlace_IsRejected()
    {
        var characterId = await HireAsync();

        var error = await Assert.ThrowsAsync<InputValidationException>(() => service.DeployAsync(AccountId, placeId: 999, CancellationToken));

        Assert.Equal(["PLACE_UNKNOWN"], error.Reasons);
        Assert.Null((await mercenaries.FindAsync(characterId, CancellationToken))!.PlaceId);
    }
}
