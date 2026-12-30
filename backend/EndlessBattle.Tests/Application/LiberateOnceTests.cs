using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.World;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Concurrency;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Api;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 規格 region-liberation「A liberation mission is completed on the map」：一個請求只解放它看到的下一顆星。
// 大區 central 的第 2、3 星都只要繳交 5 個測試礦石；大區 restricted 只有第 5 星只要繳交
public class LiberateOnceTests
{
    private const long AccountId = 7;
    private const string DeliveryOnly = """{ "title": "解放", "deliver": [{ "itemId": "test-ore", "quantity": 5 }] }""";
    private static readonly DateTimeOffset Now = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);

    private static readonly JsonGameContent Content = StarWorld.With(
        StarWorld.Liberation("central", 2, DeliveryOnly), StarWorld.Liberation("central", 3, DeliveryOnly), StarWorld.Liberation("restricted", 5, DeliveryOnly));

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 兩個請求都看過同一個上限，第一個在第二個結算之前就完成：第二個 409，不會接著解放再下一顆
    [Theory]
    [InlineData("central", 1)]
    [InlineData("restricted", 4)]
    public async Task A_request_that_saw_older_stars_liberates_nothing(string areaId, int unlocked)
    {
        var characters = new InMemoryCharacterRepository();
        var proficiencies = new InMemoryJobProficiencyRepository();
        var inventory = new InMemoryInventoryRepository();
        var equipment = new InMemoryEquipmentRepository(inventory);
        var areaStars = new InMemoryAreaStarsRepository();
        var unitOfWork = new InMemoryUnitOfWork(characters, proficiencies, inventory, areaStars);
        var adventure = new AdventureService(
            characters, proficiencies, new InMemorySkillBookRepository(), new InMemorySkillLoadoutRepository(),
            inventory, equipment, new InMemoryMissionRepository(), new InMemoryPetRepository(), new InMemoryMercenaryRepository(), new InMemoryBuffRepository(), new InMemoryLodgingRepository(), areaStars, new InMemoryAwayReportRepository(),
            Content, new FakeClock(Now), new CallbackRandomFactory(), unitOfWork, new CharacterSettlementGate(), new SilentSettlementLog());
        var service = new WorldService(characters, areaStars, inventory, equipment, Content, unitOfWork, adventure);
        var character = await characters.AddAsync(TestCharacters.Default(AccountId, "測試者", 1, 1, Now), CancellationToken);
        await areaStars.SaveAsync(character.Id, new AreaStars(areaId, unlocked, 1, []), CancellationToken);
        await inventory.AddAsync(character.Id, new InventoryEntry(0, "test-ore", 10, 0, StatBonus.Zero, [], 0), CancellationToken);
        areaStars.AfterNextList = () => service.LiberateAsync(AccountId, areaId, CancellationToken);

        var exception = await Assert.ThrowsAsync<ConflictException>(() => service.LiberateAsync(AccountId, areaId, CancellationToken));

        Assert.Equal([ErrorCodes.ConcurrentUpdate], exception.Reasons);
        Assert.Equal(unlocked + 1, AreaStars.Stored(areaId, await areaStars.ListAsync(character.Id, CancellationToken)).Unlocked);
        Assert.Equal(5, Assert.Single(await inventory.ListAsync(character.Id, CancellationToken)).Quantity);
    }
}
