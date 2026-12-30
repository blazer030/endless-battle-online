using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Pets;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 新戰士 2000 錢；TestContent 的 test-sprite 名為「測試雪精」
public class PetEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static async Task<HttpClient> CreateClientWithCharacterAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var created = await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("養寵")));
        created.EnsureSuccessStatusCode();
        return client;
    }

    // 直接寫入寵物：取得寵物要靠捕捉，這裡跳過
    private static async Task<long> GivePetAsync(EndlessBattleApiFactory factory, HttpClient client, Pet pet)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        return await scope.ServiceProvider.GetRequiredService<IPetRepository>().AddAsync(character!.Id, pet, CancellationToken);
    }

    // 直接讀資料庫裡這個角色的寵物
    private static async Task<IReadOnlyList<Pet>> StoredPetsAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        using var scope = factory.Services.CreateScope();
        var character = await scope.ServiceProvider.GetRequiredService<ICharacterRepository>()
            .FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        return await scope.ServiceProvider.GetRequiredService<IPetRepository>().ListAsync(character!.Id, CancellationToken);
    }

    private static async Task<JsonElement> ReadOkAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    // 規格 pet-growth「Growth values of a pet」：Lv 8、冷酷、Uncommon 物種（測試狼遇敵率 30）、300 經驗、香氣 40 點 →
    // 下一級 800、最高 150、被餵掉值 100 × 8 × 2 = 1600、魔法傷害加成 140（果實 40）、其他三項 0；果實選單每顆有加成種類與點數
    [Fact]
    public async Task Listing_carries_growth_values()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await GivePetAsync(factory, client, TestPets.Create(monsterId: "test-wolf", personality: PetPersonality.Cold) with
        {
            Level = 8,
            Experience = 300,
            FruitPoints = PetBonusPoints.None with { MagicDamage = 40 },
        });

        var body = await ReadOkAsync(await client.GetAsync("/api/pets", CancellationToken));

        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        Assert.Equal(
            (8, 300, 800, 150, 1600),
            (pet.GetProperty("level").GetInt32(), pet.GetProperty("experience").GetInt32(), pet.GetProperty("experienceToNextLevel").GetInt32(),
                pet.GetProperty("maxLevel").GetInt32(), pet.GetProperty("absorbWorth").GetInt32()));
        var bonuses = pet.GetProperty("bonuses");
        (int, int) Bonus(string name) => (bonuses.GetProperty(name).GetProperty("points").GetInt32(), bonuses.GetProperty(name).GetProperty("fruitPoints").GetInt32());
        Assert.Equal(((0, 0), (140, 40), (0, 0), (0, 0)), (Bonus("physicalDamage"), Bonus("magicDamage"), Bonus("healthPoints"), Bonus("entry")));

        var foods = body.GetProperty("foods").EnumerateArray().ToList();
        Assert.Equal(
            [("fruit-vigor-small", "PhysicalDamage", 1), ("fruit-aroma-small", "MagicDamage", 1), ("fruit-sweet-small", "HealthPoints", 1),
                ("fruit-wild-small", "Entry", 1), ("fruit-vigor-medium", "PhysicalDamage", 2), ("fruit-aroma-medium", "MagicDamage", 2),
                ("fruit-sweet-medium", "HealthPoints", 2), ("fruit-wild-medium", "Entry", 2)],
            foods.Select(food => (food.GetProperty("id").GetString(), food.GetProperty("bonus").GetString(), food.GetProperty("points").GetInt32())));
    }

    // Lv 150 沒有下一級：所需 0、經驗 0
    [Fact]
    public async Task Next_level_experience_is_0_at_level_150()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await GivePetAsync(factory, client, TestPets.Create() with { Level = 150 });

        var body = await ReadOkAsync(await client.GetAsync("/api/pets", CancellationToken));

        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        Assert.Equal((150, 0, 0), (pet.GetProperty("level").GetInt32(), pet.GetProperty("experience").GetInt32(), pet.GetProperty("experienceToNextLevel").GetInt32()));
    }

    // 規格 pet-combat「A pet's abilities come from its species, level and intimacy」：加成的乘法不會溢位。
    // Lv 200 的測試幽魂（HP 900）親密度 100 → 900 × 1.05^199 = 14,822,212，鐵壁 HP +10% → 16,304,433；以前 int 相乘會變成負數
    [Fact]
    public async Task Listing_keeps_the_bonus_of_a_large_health_points()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await GivePetAsync(factory, client, TestPets.Create(monsterId: "test-wraith", personality: PetPersonality.Ironwall) with { Level = 200, Intimacy = 100 });

        var body = await ReadOkAsync(await client.GetAsync("/api/pets", CancellationToken));

        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        Assert.Equal(16_304_433, pet.GetProperty("maxHealthPoints").GetInt32());
    }

    // 規格 pets「Strength and battle ratings are listed」：力量、智力與八個戰鬥值照寵物進戰鬥時的值回傳（規格的數字在 PetAbilitiesTests）
    [Fact]
    public async Task Listing_carries_strength_intelligence_and_battle_ratings()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var given = TestPets.Create(monsterId: "test-wolf", intimacy: 100);
        await GivePetAsync(factory, client, given);

        var body = await ReadOkAsync(await client.GetAsync("/api/pets", CancellationToken));

        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        var state = new CarriedPet(given, content.GetMonster("test-wolf")).State();
        Assert.True(state.Hit > 0);
        int[] expected = [state.Strength, state.Intelligence, state.Hit, state.Evasion, state.PhysicalCritical, state.MagicCritical,
            state.PhysicalCriticalResistance, state.MagicCriticalResistance, state.MagicResistance, state.StatusResistance];
        string[] names = ["strength", "intelligence", "hit", "evasion", "physicalCritical", "magicCritical",
            "physicalCriticalResistance", "magicCriticalResistance", "magicResistance", "statusResistance"];
        Assert.Equal(expected, names.Select(name => pet.GetProperty(name).GetInt32()));
    }

    // 規格 pet-growth「Absorbing removes the other pet and gives its worth」：Lv 1、0 經驗吃 Lv 1 的 Common（測試雪精）→ Lv 2、0；
    // 回傳更新後的清單，資料庫裡被餵掉的那一列不見、吃的那一列更新
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Absorbing_returns_the_updated_listing(bool recipientLocked)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var eater = await GivePetAsync(factory, client, TestPets.Create(name: "甲", carried: false) with { Locked = recipientLocked });
        var eaten = await GivePetAsync(factory, client, TestPets.Create(name: "乙", carried: false));

        var body = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/absorb", new { petId = eater, absorbedPetIds = new[] { eaten } }, CancellationToken));

        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        Assert.Equal((eater, 2, 0), (pet.GetProperty("id").GetInt64(), pet.GetProperty("level").GetInt32(), pet.GetProperty("experience").GetInt32()));
        var stored = Assert.Single(await StoredPetsAsync(factory, client));
        Assert.Equal((eater, 2, 0), (stored.Id, stored.Level, stored.Experience));
        Assert.Equal(recipientLocked, stored.Locked);
    }

    // 規格 pet-growth「Several pets in one feeding」：Lv 1 一次吃 Lv 1 與 Lv 2 的 Common（100＋200）→ Lv 3、0，兩隻都不在了
    [Fact]
    public async Task Absorbing_several_pets_at_once()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var eater = await GivePetAsync(factory, client, TestPets.Create(name: "甲", carried: false));
        var first = await GivePetAsync(factory, client, TestPets.Create(name: "乙", carried: false));
        var second = await GivePetAsync(factory, client, TestPets.Create(name: "丙", carried: false) with { Level = 2 });

        var body = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/absorb", new { petId = eater, absorbedPetIds = new[] { first, second } }, CancellationToken));

        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        Assert.Equal((eater, 3, 0), (pet.GetProperty("id").GetInt64(), pet.GetProperty("level").GetInt32(), pet.GetProperty("experience").GetInt32()));
        Assert.Equal([eater], (await StoredPetsAsync(factory, client)).Select(stored => stored.Id));
    }

    // 沒有被餵的 id（沒給或空清單）是無效請求，寵物不變
    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public async Task Absorbing_without_any_absorbed_id_is_invalid(bool sendsEmptyList)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var eater = await GivePetAsync(factory, client, TestPets.Create());
        var before = await StoredPetsAsync(factory, client);

        var response = await client.PostAsJsonAsync("/api/pets/absorb", new { petId = eater, absorbedPetIds = sendsEmptyList ? Array.Empty<long>() : null }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["REQUEST_INVALID"], problem.GetProperty("reasons").EnumerateArray().Select(code => code.GetString()));
        Assert.Equal(before, await StoredPetsAsync(factory, client));
    }

    // 規格 pet-growth「Absorbing removes the other pet and gives its worth」：值看被吃的那隻的物種。
    // Lv 1、0 經驗：吃 Lv 1 Uncommon（測試狼）得 200 → Lv 2、100；吃物種已從內容移除的（monster-476）以 Common 計得 100 → Lv 2、0。
    // 吃的與被吃的物種稀有度不同，查錯那隻會得到另一個結果
    [Theory]
    [InlineData("test-sprite", "test-wolf", 2, 100)]
    [InlineData("test-wolf", "monster-476", 2, 0)]
    public async Task Absorbing_uses_the_rarity_of_the_absorbed_species(string eaterSpecies, string eatenSpecies, int level, int experience)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var eater = await GivePetAsync(factory, client, TestPets.Create(name: "甲", monsterId: eaterSpecies, carried: false));
        var eaten = await GivePetAsync(factory, client, TestPets.Create(name: "乙", monsterId: eatenSpecies, carried: false));

        var body = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/absorb", new { petId = eater, absorbedPetIds = new[] { eaten } }, CancellationToken));

        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        Assert.Equal((eater, level, experience), (pet.GetProperty("id").GetInt64(), pet.GetProperty("level").GetInt32(), pet.GetProperty("experience").GetInt32()));
    }

    // 規格 pet-growth「Absorbing a pet is refused in four cases」的 refusals 表逐列：回 400 與第一個原因，一隻都不變。
    // 「not the character's」用另一個角色的寵物
    [Theory]
    [InlineData("not the character's", "stored pet", "PET_UNKNOWN")]
    [InlineData("stored pet A", "stored pet B, not the character's", "PET_UNKNOWN")]
    [InlineData("stored pet A", "the same pet A", "SAME_PET")]
    [InlineData("stored pet A", "stored pet B, the carried pet", "PET_CARRIED")]
    [InlineData("stored pet A", "locked pet B, the carried pet", "PET_CARRIED")]
    [InlineData("level 150 pet", "locked pet B", "PET_LOCKED")]
    [InlineData("level 150 pet", "stored pet B", "MAX_LEVEL")]
    [InlineData("level 150 pet", "locked pet B, the carried pet, level 150 pet, not the character's", "PET_UNKNOWN")]
    [InlineData("level 150 pet", "locked pet B, the carried pet, level 150 pet", "SAME_PET")]
    [InlineData("stored pet A", "stored pet B, locked pet B", "PET_LOCKED")]
    public async Task Absorbing_is_refused(string absorbing, string absorbed, string reason)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var stranger = await CreateClientWithCharacterAsync(factory);
        var ids = new Dictionary<string, long>
        {
            ["stored pet A"] = await GivePetAsync(factory, client, TestPets.Create(name: "甲", carried: false)),
            ["stored pet B"] = await GivePetAsync(factory, client, TestPets.Create(name: "乙", carried: false)),
            ["locked pet B"] = await GivePetAsync(factory, client, TestPets.Create(name: "乙", carried: false) with { Locked = true }),
            ["the carried pet"] = await GivePetAsync(factory, client, TestPets.Create(name: "丙")),
            ["level 150 pet"] = await GivePetAsync(factory, client, TestPets.Create(name: "丁", carried: false) with { Level = 150 }),
            ["not the character's"] = await GivePetAsync(factory, stranger, TestPets.Create(name: "戊")),
        };
        ids["stored pet"] = ids["stored pet A"];
        ids["the same pet A"] = ids["stored pet A"];
        var before = await StoredPetsAsync(factory, client);

        var response = await client.PostAsJsonAsync("/api/pets/absorb", new { petId = ids[absorbing], absorbedPetIds = absorbed.Split(", ").Select(name => ids[name]) }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal([reason], problem.GetProperty("reasons").EnumerateArray().Select(code => code.GetString()));
        Assert.Equal(before, await StoredPetsAsync(factory, client));
        Assert.Single(await StoredPetsAsync(factory, stranger));
    }

    [Fact]
    public async Task Pets_GetListsAgeAndFoods()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var now = factory.Clock.UtcNow;
        var id = await GivePetAsync(factory, client, TestPets.Create(name: "小雪", monsterId: "test-sprite") with
        {
            BornAt = now.AddDays(-15),
            HungerSince = now.AddSeconds(-4),
        });

        var body = await ReadOkAsync(await client.GetAsync("/api/pets", CancellationToken));

        Assert.Equal(50, body.GetProperty("maxPets").GetInt32());
        var foods = body.GetProperty("foods").EnumerateArray().ToList();
        Assert.Equal(8, foods.Count);
        Assert.Equal(
            ("fruit-vigor-small", "初級活力果實", 1, 20L),
            (foods[0].GetProperty("id").GetString(), foods[0].GetProperty("name").GetString(), foods[0].GetProperty("intimacy").GetInt32(),
                foods[0].GetProperty("cost").GetInt64()));
        Assert.False(foods[0].TryGetProperty("stat", out _));
        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        Assert.Equal(id, pet.GetProperty("id").GetInt64());
        Assert.Equal("test-sprite", pet.GetProperty("monsterId").GetString());
        Assert.Equal("測試雪精", pet.GetProperty("species").GetString());
        Assert.Equal("小雪", pet.GetProperty("name").GetString());
        Assert.Equal("Aggressive", pet.GetProperty("personality").GetString());
        Assert.True(pet.GetProperty("carried").GetBoolean());
        Assert.Equal(2, pet.GetProperty("age").GetInt32());
        Assert.Equal(now.AddSeconds(6), pet.GetProperty("nextFeedAt").GetDateTimeOffset());
    }

    // 規格 pets「Pet listing」：等級、物種在那一級乘親密度比例的能力、以主人目前能力算的登場率；不回報寵物自己的攻擊、魔法、防禦數字。
    // 測試雪精 HP 30、SP 10、物理 14、魔法 8、護甲 6／4、敏捷 9、精神 6、元素 2；測試內容的新戰士：物理上限 22、護甲 3／1、敏捷 10、精神 10、不打魔法。
    // 親密度 0（比例 0.5）：15、5、7、4、3、2、5、3 → 七／二十二、1、2、0.5、0.3 平均 0.82 ≤ 1 → 登場率 20；
    // 親密度 35（比例 0.675）：物理 9、護甲 4／3、敏捷 6、精神 4 → 平均 1.148 → 係數 0.703 → 26 × 0.703 = 18.3
    [Fact]
    public async Task Listing_reports_level_abilities_and_entry_chance()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        // 個性冷酷（魔法傷害 +10%）：第一隻的魔法 4 × 1.1 = 4.4 仍是 4，主角不打魔法、魔法不列入登場率，其他斷言的值不受影響
        await GivePetAsync(factory, client, TestPets.Create(monsterId: "test-sprite", personality: PetPersonality.Cold, intimacy: 0));
        await GivePetAsync(factory, client, TestPets.Create(monsterId: "test-sprite", personality: PetPersonality.Cold, intimacy: 35, carried: false));
        await GivePetAsync(factory, client, TestPets.Create(monsterId: "test-sprite", personality: PetPersonality.Cold, intimacy: 40, carried: false) with { Level = 11 });

        var body = await ReadOkAsync(await client.GetAsync("/api/pets", CancellationToken));

        var pets = body.GetProperty("pets").EnumerateArray().ToList();
        var first = pets[0];
        Assert.Equal(
            (1, 15, 5, 7, 4, 3, 2, 5, 3, 2, 20.0),
            (first.GetProperty("level").GetInt32(), first.GetProperty("maxHealthPoints").GetInt32(), first.GetProperty("maxManaPoints").GetInt32(),
                first.GetProperty("physicalDamage").GetInt32(), first.GetProperty("magicDamage").GetInt32(), first.GetProperty("physicalArmor").GetInt32(),
                first.GetProperty("magicArmor").GetInt32(), first.GetProperty("agility").GetInt32(), first.GetProperty("spirit").GetInt32(),
                first.GetProperty("element").GetInt32(), first.GetProperty("activationPercent").GetDouble()));
        foreach (var removed in new[] { "attack", "magic", "defense" })
        {
            Assert.False(first.TryGetProperty(removed, out _));
        }

        Assert.Equal(18.3, pets[1].GetProperty("activationPercent").GetDouble());

        var content = JsonGameContent.Load(Path.Combine(AppContext.BaseDirectory, "TestContent"));
        var leveled = PetAbilities.Of(content.GetMonster("test-sprite"), 11, 40);
        Assert.True(leveled.HealthPoints > 30);
        Assert.Equal((11, leveled.HealthPoints, leveled.Attack),
            (pets[2].GetProperty("level").GetInt32(), pets[2].GetProperty("maxHealthPoints").GetInt32(), pets[2].GetProperty("physicalDamage").GetInt32()));
    }

    // 規格 pets「Fruit menu」：果實回報加的親密度；親密度 10 的寵物吃中級果實（+2）→ 12
    [Fact]
    public async Task Feeding_returns_raised_intimacy()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var id = await GivePetAsync(factory, client, TestPets.Create(intimacy: 10) with { HungerSince = factory.Clock.UtcNow.AddMinutes(-1) });

        var body = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/feed", new { petId = id, foodId = "fruit-wild-medium" }, CancellationToken));

        Assert.Equal(12, Assert.Single(body.GetProperty("pets").GetProperty("pets").EnumerateArray()).GetProperty("intimacy").GetInt32());
        Assert.All(body.GetProperty("pets").GetProperty("foods").EnumerateArray(), food => Assert.InRange(food.GetProperty("intimacy").GetInt32(), 1, 2));
    }

    // 規格 pets「The pet overview with a removed species」：內容裡沒有 monster-476，存檔裡這個物種的寵物照樣列出、能改名，物種名稱以編號代替
    [Fact]
    public async Task Pets_OfASpeciesNoLongerInTheContentStillWork()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var id = await GivePetAsync(factory, client, TestPets.Create(name: "小鵺", monsterId: "monster-476"));

        var body = await ReadOkAsync(await client.GetAsync("/api/pets", CancellationToken));
        var pet = Assert.Single(body.GetProperty("pets").EnumerateArray());
        Assert.Equal(("monster-476", "monster-476", "小鵺"),
            (pet.GetProperty("monsterId").GetString(), pet.GetProperty("species").GetString(), pet.GetProperty("name").GetString()));
        Assert.Equal(JsonValueKind.Null, pet.GetProperty("maxHealthPoints").ValueKind);
        Assert.Equal(0, pet.GetProperty("activationPercent").GetDouble());

        var renamed = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/rename", new { petId = id, name = "阿鵺" }, CancellationToken));
        Assert.Equal("monster-476", renamed.GetProperty("pets")[0].GetProperty("species").GetString());
    }

    // 規格 pets「Rarity of a listed pet」：物種是 Rare 的回 Rare，物種已不在內容的回 Common
    [Fact]
    public async Task Listing_reports_the_rarity_of_each_species()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        await GivePetAsync(factory, client, TestPets.Create(monsterId: "test-decimal-beast", carried: false));
        await GivePetAsync(factory, client, TestPets.Create(monsterId: "monster-476", carried: false));

        var body = await ReadOkAsync(await client.GetAsync("/api/pets", CancellationToken));

        Assert.Equal(["Rare", "Common"], body.GetProperty("pets").EnumerateArray().Select(pet => pet.GetProperty("rarity").GetString()));
    }

    [Fact]
    public async Task Pets_FeedReturnsCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var id = await GivePetAsync(factory, client, TestPets.Create() with { HungerSince = factory.Clock.UtcNow.AddMinutes(-1) });

        var body = await ReadOkAsync(await client.PostAsJsonAsync(
            "/api/pets/feed", new { petId = id, foodId = "fruit-wild-small" }, CancellationToken));

        Assert.Equal(1980, body.GetProperty("character").GetProperty("money").GetInt64());
        var pet = Assert.Single(body.GetProperty("pets").GetProperty("pets").EnumerateArray());
        Assert.Equal(1, pet.GetProperty("intimacy").GetInt32());
        Assert.Equal(factory.Clock.UtcNow.AddSeconds(10), pet.GetProperty("nextFeedAt").GetDateTimeOffset());

        var again = await client.PostAsJsonAsync("/api/pets/feed", new { petId = id, foodId = "fruit-wild-small" }, CancellationToken);
        Assert.Equal(HttpStatusCode.BadRequest, again.StatusCode);
        var problem = await again.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["TOO_SOON"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
    }

    [Fact]
    public async Task Release_LockedPetStaysCarried()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var petId = await GivePetAsync(factory, client, TestPets.Create(carried: true) with { Locked = true });
        var before = await StoredPetsAsync(factory, client);

        var response = await client.PostAsJsonAsync("/api/pets/release", new { petId }, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(["PET_LOCKED"], problem.GetProperty("reasons").EnumerateArray().Select(reason => reason.GetString()));
        Assert.Equal(before, await StoredPetsAsync(factory, client));
    }

    [Fact]
    public async Task Pets_CarryRenameStoreAndRelease()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await CreateClientWithCharacterAsync(factory);
        var first = await GivePetAsync(factory, client, TestPets.Create(name: "甲", carried: true));
        var second = await GivePetAsync(factory, client, TestPets.Create(name: "乙", carried: false));

        var carried = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/carry", new { petId = second }, CancellationToken));
        Assert.Equal([false, true], carried.GetProperty("pets").EnumerateArray().Select(pet => pet.GetProperty("carried").GetBoolean()));

        var renamed = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/rename", new { petId = second, name = "阿乙" }, CancellationToken));
        Assert.Equal("阿乙", renamed.GetProperty("pets")[1].GetProperty("name").GetString());

        var stored = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/store", new { petId = second }, CancellationToken));
        Assert.All(stored.GetProperty("pets").EnumerateArray(), pet => Assert.False(pet.GetProperty("carried").GetBoolean()));

        var released = await ReadOkAsync(await client.PostAsJsonAsync("/api/pets/release", new { petId = first }, CancellationToken));
        Assert.Equal([second], released.GetProperty("pets").EnumerateArray().Select(pet => pet.GetProperty("id").GetInt64()));
    }

    [Fact]
    public async Task Pets_RequireLogin()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/pets", CancellationToken)).StatusCode);
        Assert.Equal(
            HttpStatusCode.Unauthorized,
            (await client.PostAsJsonAsync("/api/pets/feed", new { petId = 1, foodId = "fruit-wild-small" }, CancellationToken)).StatusCode);
    }
}
