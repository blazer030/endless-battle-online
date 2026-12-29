using EndlessBattle.Application.Common;
using EndlessBattle.Application.Pets;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

// 預設角色戰士、2000 錢。
// 擲骰一律 0.5：飽腹 rand(10,20) → 15、親密度 rand(2,6) → 4
public class PetServiceTests
{
    private const long AccountId = 7;
    private static readonly DateTimeOffset Now = new(2026, 3, 1, 12, 0, 0, TimeSpan.Zero);
    private static readonly JsonGameContent Content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));

    private readonly List<string> log = [];
    private readonly LoggingCharacterRepository characters;
    private readonly InMemoryPetRepository pets;
    private readonly InMemoryInventoryRepository inventory = new();
    private readonly InMemoryEquipmentRepository equipment;
    private readonly InMemoryUnitOfWork unitOfWork;
    private readonly PetService service;

    public PetServiceTests()
    {
        characters = new LoggingCharacterRepository(log);
        pets = new InMemoryPetRepository(log);
        equipment = new InMemoryEquipmentRepository(inventory);
        unitOfWork = new InMemoryUnitOfWork(characters, pets, inventory);
        service = new PetService(
            characters, pets, equipment, new InMemoryJobProficiencyRepository(log), Content, new FakeClock(Now), new HalfRandomFactory(), unitOfWork);
    }

    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<Character> AddCharacterAsync(long accountId = AccountId) =>
        await characters.AddAsync(TestCharacters.Default(accountId, $"測試者{accountId}", 1, 1, Now), CancellationToken);

    // 準備寵物並清掉準備過程的紀錄；HungerSince 1 分鐘前，可以餵
    private async Task<long> AddPetAsync(Character character, Pet pet)
    {
        var id = await pets.AddAsync(character.Id, pet with { HungerSince = Now.AddMinutes(-1) }, CancellationToken);
        log.Clear();
        return id;
    }

    private async Task<Pet> FindPetAsync(Character character, long petId) =>
        (await pets.ListAsync(character.Id, CancellationToken)).Single(pet => pet.Id == petId);

    private Task<Character?> StoredAsync() => characters.FindByAccountAsync(AccountId, CancellationToken);

    [Fact]
    public async Task Get_ListsAgeNextFeedAtAndMenu()
    {
        var character = await AddCharacterAsync();
        var id = await AddPetAsync(character, TestPets.Create() with { BornAt = Now.AddDays(-15) });

        var overview = await service.GetAsync(AccountId, CancellationToken);

        var view = Assert.Single(overview.Pets);
        Assert.Equal(id, view.Pet.Id);
        Assert.Equal(2, view.Age);
        Assert.Equal(Now.AddSeconds(-50), view.NextFeedAt);
        Assert.Equal(PetRules.MaxPets, overview.MaxPets);
        Assert.Equal(PetCare.Foods, overview.Foods);
    }

    // 半數亂數：飽腹 rand(10,20) → 15（80 → 95）；初級果實親密度 +1
    [Fact]
    public async Task Feed_ChargesMoneyAndWritesCharacterFirst()
    {
        var character = await AddCharacterAsync();
        var id = await AddPetAsync(character, TestPets.Create());

        var overview = await service.FeedAsync(AccountId, id, "fruit-vigor-small", CancellationToken);

        Assert.Equal(["update", $"pet:update:{id}"], log);
        Assert.Equal(["begin", "commit"], unitOfWork.Log);
        Assert.Equal(1980, (await StoredAsync())!.Money);
        var fed = await FindPetAsync(character, id);
        Assert.Equal((95, 1, Now), (fed.Satiety, fed.Intimacy, fed.HungerSince));
        Assert.Equal(fed, Assert.Single(overview.Pets).Pet);
    }

    // 規格 pets：Feeding raises the pet——100 錢吃 20 錢的果實剩 80
    [Fact]
    public async Task Feed_SpecExampleCharges20Of100()
    {
        var character = await characters.AddAsync(
            TestCharacters.Default(AccountId, $"測試者{AccountId}", 1, 1, Now) with { Money = 100 }, CancellationToken);
        var id = await AddPetAsync(character, TestPets.Create());

        await service.FeedAsync(AccountId, id, "fruit-vigor-small", CancellationToken);

        Assert.Equal(80, Assert.IsType<Character>(await StoredAsync()).Money);
    }

    [Fact]
    public async Task Feed_ConflictWritesNoPet()
    {
        var character = await AddCharacterAsync();
        var id = await AddPetAsync(character, TestPets.Create());
        var before = await FindPetAsync(character, id);
        characters.FailNextUpdate = true;

        await Assert.ThrowsAsync<ConflictException>(() => service.FeedAsync(AccountId, id, "fruit-vigor-small", CancellationToken));

        Assert.Empty(log);
        Assert.Equal(before, await FindPetAsync(character, id));
    }

    [Fact]
    public async Task Feed_UnknownFoodIsRejected()
    {
        var character = await AddCharacterAsync();
        var id = await AddPetAsync(character, TestPets.Create());

        var error = await Assert.ThrowsAsync<InputValidationException>(() => service.FeedAsync(AccountId, id, "vip-fruit", CancellationToken));

        Assert.Equal(["FOOD_UNKNOWN"], error.Reasons);
        Assert.Empty(log);
    }

    [Fact]
    public async Task Carry_SwitchesTheCarriedPet()
    {
        var character = await AddCharacterAsync();
        var first = await AddPetAsync(character, TestPets.Create(name: "甲", carried: true));
        var second = await AddPetAsync(character, TestPets.Create(name: "乙", carried: false));

        var overview = await service.CarryAsync(AccountId, second, CancellationToken);

        Assert.Equal(["update", $"pet:update:{first}", $"pet:update:{second}"], log);
        Assert.Equal([(first, false), (second, true)], overview.Pets.Select(view => (view.Pet.Id, view.Pet.Carried)));
        Assert.Equal([false, true], (await pets.ListAsync(character.Id, CancellationToken)).Select(pet => pet.Carried));
    }

    [Fact]
    public async Task Store_PutsThePetInTheStable()
    {
        var character = await AddCharacterAsync();
        var id = await AddPetAsync(character, TestPets.Create(carried: true));

        await service.StoreAsync(AccountId, id, CancellationToken);

        Assert.Equal(["update", $"pet:update:{id}"], log);
        Assert.False((await FindPetAsync(character, id)).Carried);
    }

    [Fact]
    public async Task Rename_TrimsTheName()
    {
        var character = await AddCharacterAsync();
        var id = await AddPetAsync(character, TestPets.Create());

        await service.RenameAsync(AccountId, id, "  小風  ", CancellationToken);

        Assert.Equal(["update", $"pet:update:{id}"], log);
        Assert.Equal("小風", (await FindPetAsync(character, id)).Name);

        var error = await Assert.ThrowsAsync<InputValidationException>(() => service.RenameAsync(AccountId, id, " ", CancellationToken));
        Assert.Equal(["NAME_INVALID"], error.Reasons);
    }

    [Fact]
    public async Task Release_RemovesThePet()
    {
        var character = await AddCharacterAsync();
        var kept = await AddPetAsync(character, TestPets.Create(name: "甲"));
        var released = await AddPetAsync(character, TestPets.Create(name: "乙", carried: false));

        var overview = await service.ReleaseAsync(AccountId, released, CancellationToken);

        Assert.Equal(["update", $"pet:remove:{released}"], log);
        Assert.Equal([kept], overview.Pets.Select(view => view.Pet.Id));
        Assert.Equal([kept], (await pets.ListAsync(character.Id, CancellationToken)).Select(pet => pet.Id));
    }

    // 餵寵物在同一次儲存裡：角色版本鎖、刪掉全部被餵掉的、寫回吃的那隻（Lv 1 吃 Lv 1 的 Common → Lv 2）；重複的 id 只刪一次
    [Fact]
    public async Task Absorb_removes_the_absorbed_pet_and_writes_the_other()
    {
        var character = await AddCharacterAsync();
        var eater = await AddPetAsync(character, TestPets.Create(name: "甲"));
        var eaten = await AddPetAsync(character, TestPets.Create(name: "乙", carried: false));

        var overview = await service.AbsorbAsync(AccountId, eater, [eaten, eaten], CancellationToken);

        Assert.Equal(["update", $"pet:remove:{eaten}", $"pet:update:{eater}"], log);
        Assert.Equal([(eater, 2)], overview.Pets.Select(view => (view.Pet.Id, view.Pet.Level)));
        Assert.Equal([(eater, 2)], (await pets.ListAsync(character.Id, CancellationToken)).Select(pet => (pet.Id, pet.Level)));
    }

    // 拒絕時什麼都不寫
    [Fact]
    public async Task Absorb_refused_writes_nothing()
    {
        var character = await AddCharacterAsync();
        var carried = await AddPetAsync(character, TestPets.Create(name: "甲"));
        var stored = await AddPetAsync(character, TestPets.Create(name: "乙", carried: false));
        var other = await AddPetAsync(character, TestPets.Create(name: "丙", carried: false));

        var refused = await Assert.ThrowsAsync<InputValidationException>(() => service.AbsorbAsync(AccountId, stored, [other, carried], CancellationToken));

        Assert.Equal(["PET_CARRIED"], refused.Reasons);
        Assert.Empty(log);
        Assert.Equal(3, (await pets.ListAsync(character.Id, CancellationToken)).Count);
    }

    // 不存在的 id 與別的角色的寵物都一樣
    [Fact]
    public async Task Pets_UnknownPetIsRejected()
    {
        await AddCharacterAsync();
        var other = await AddCharacterAsync(accountId: 8);
        var othersPet = await AddPetAsync(other, TestPets.Create());

        foreach (var petId in new[] { othersPet, 999 })
        {
            Assert.Equal(["PET_UNKNOWN"], (await Assert.ThrowsAsync<InputValidationException>(
                () => service.CarryAsync(AccountId, petId, CancellationToken))).Reasons);
            Assert.Equal(["PET_UNKNOWN"], (await Assert.ThrowsAsync<InputValidationException>(
                () => service.StoreAsync(AccountId, petId, CancellationToken))).Reasons);
            Assert.Equal(["PET_UNKNOWN"], (await Assert.ThrowsAsync<InputValidationException>(
                () => service.RenameAsync(AccountId, petId, "阿雪", CancellationToken))).Reasons);
            Assert.Equal(["PET_UNKNOWN"], (await Assert.ThrowsAsync<InputValidationException>(
                () => service.ReleaseAsync(AccountId, petId, CancellationToken))).Reasons);
            Assert.Equal(["PET_UNKNOWN"], (await Assert.ThrowsAsync<InputValidationException>(
                () => service.FeedAsync(AccountId, petId, "fruit-vigor-small", CancellationToken))).Reasons);
        }

        Assert.Empty(log);
        Assert.Single(await pets.ListAsync(other.Id, CancellationToken));
    }

    private sealed class HalfRandomFactory : IRandomSourceFactory
    {
        public IRandomSource Create() => new ScriptedRandom(0.5);
    }
}
