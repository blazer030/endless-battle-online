using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Tests.Api;

public class CharacterEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Create_ReturnsCharacterAtStartingPlace()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("墨客");

        var created = await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name));
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var body = await created.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(name, body.GetProperty("name").GetString());
        Assert.Equal(0, body.GetProperty("experience").GetInt64());
        Assert.Equal(1, body.GetProperty("placeId").GetInt32());
        Assert.Equal(1, body.GetProperty("subPlace").GetInt32());
        Assert.False(body.TryGetProperty("currentStageId", out _));

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(body.ToString(), me.ToString());
    }

    // 規格 character-creation-rules「Creation choices」：角色沒有屬性，請求帶 element（即使不合法）也照常建立，回應沒有 element
    [Fact]
    public async Task Create_ignores_an_element_in_the_request()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var body = new
        {
            name = TestNames.Unique("無屬"),
            sex = 1,
            element = 99,
            birth = 1,
            jobId = "warrior",
        };

        var created = await client.CreateCharacterAsync(body);

        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var character = await created.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.False(character.TryGetProperty("element", out _));
    }

    // 規格範例：配點 4/2/3/1 的新角色
    [Fact]
    public async Task GetMe_UsesCompleteFieldNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var body = new
        {
            name = TestNames.Unique("全名"),
            sex = 1,
            birth = 1,
            jobId = "warrior",
        };
        Assert.Equal(HttpStatusCode.Created, (await client.CreateCharacterAsync(body)).StatusCode);

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        // 測試戰士的起始 HP、SP
        Assert.Equal(350, me.GetProperty("healthPoints").GetInt32());
        Assert.Equal(60, me.GetProperty("manaPoints").GetInt32());
        Assert.Equal(0, me.GetProperty("experience").GetInt64());
        Assert.Equal(1000, me.GetProperty("nextLevelExperience").GetInt64());
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"strength":15,"intelligence":10,"agility":10,"spirit":10}"""),
            JsonNode.Parse(me.GetProperty("baseStats").GetRawText())));
        var stats = me.GetProperty("stats");
        foreach (var name in new[]
                 {
                     "strength", "intelligence", "agility", "spirit",
                     "physicalDamage", "magicDamage", "physicalArmor", "magicArmor", "hit", "evasion", "maxHealthPoints", "maxManaPoints",
                 })
        {
            Assert.True(stats.TryGetProperty(name, out _), name);
        }

        var settings = me.GetProperty("settings");
        foreach (var name in new[]
                 {
                     "potionHealthPointsPercent", "potionManaPointsPercent", "restHealthPointsPercent", "restManaPointsPercent",
                     "escapeHealthPointsPercent",
                 })
        {
            Assert.True(settings.TryGetProperty(name, out _), name);
        }

        var abbreviated = new[] { "hp", "sp", "exp", "nextExp", "str", "smart", "vit", "agi", "au", "be", "at", "mat", "df", "mdf", "hpMax", "spMax" };
        Assert.DoesNotContain(abbreviated, name => me.TryGetProperty(name, out _) || stats.TryGetProperty(name, out _));
    }

    // 規格「Four base stats」：角色的 baseStats 只有四項，stats 是四項加八個衍生數值，沒有生命、體質、魅力、信仰
    [Fact]
    public async Task GetCharacter_StatsHaveFourBaseStats()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("四項")))).EnsureSuccessStatusCode();

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        Assert.Equal(["strength", "intelligence", "agility", "spirit"], me.GetProperty("baseStats").EnumerateObject().Select(stat => stat.Name));
        Assert.Equal(
            [
                "strength", "intelligence", "agility", "spirit", "physicalDamage", "magicDamage", "physicalArmor", "magicArmor", "hit", "evasion",
                "physicalCritical", "magicCritical", "physicalCriticalResistance", "magicCriticalResistance", "magicResistance", "statusResistance",
                "maxHealthPoints", "maxManaPoints", "physicalCriticalDamage", "magicCriticalDamage",
            ],
            me.GetProperty("stats").EnumerateObject().Select(stat => stat.Name));
    }

    // 規格 combat-stat-weights「Jobs define their critical damage」：stats 帶現職的暴擊傷害（測試劍士 170／130）
    [Fact]
    public async Task GetCharacter_StatsCarryCriticalDamage()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("暴傷");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Name == name)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.JobId, "berserker"), CancellationToken);
        }

        var stats = (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("stats");

        Assert.Equal((170, 130), (stats.GetProperty("physicalCriticalDamage").GetInt32(), stats.GetProperty("magicCriticalDamage").GetInt32()));
    }

    // 規格 combat-formulas Example「a new character」：22／0，基本護甲 3／1（力量 15 × 0.2、精神 10 × 0.1），
    // 命中 15 × 0.3＋10 × 0.7＝11.5 → 12，其他七個戰鬥值都是 10
    [Fact]
    public async Task GetCharacter_NewWarriorHasTheNewBattleValues()
    {
        using var directories = new AdminContentDirectories();
        WarriorHitWeights.Apply(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await directories.Configure(factory).CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("戰士")))).EnsureSuccessStatusCode();

        var stats = (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("stats");

        Assert.Equal(
            (22, 0, 3, 1),
            (stats.GetProperty("physicalDamage").GetInt32(), stats.GetProperty("magicDamage").GetInt32(), stats.GetProperty("physicalArmor").GetInt32(),
                stats.GetProperty("magicArmor").GetInt32()));
        Assert.Equal(12, stats.GetProperty("hit").GetInt32());
        Assert.All(
            new[] { "evasion", "physicalCritical", "magicCritical", "physicalCriticalResistance", "magicCriticalResistance", "magicResistance", "statusResistance" },
            name => Assert.Equal(10, stats.GetProperty(name).GetInt32()));
        Assert.DoesNotContain(new[] { "attack", "magicAttack", "defense", "magicDefense" }, name => stats.TryGetProperty(name, out _));
    }

    // 缺陷：力量 41 × 0.3＋敏捷 46 × 0.7 在 double 是 44.49999999999999，要先修掉浮點誤差，命中是 45（背包預覽也是 45）
    [Fact]
    public async Task GetCharacter_WeightedHitRoundsTheExactSum()
    {
        using var directories = new AdminContentDirectories();
        WarriorHitWeights.Apply(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await directories.Configure(factory).CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("進位");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Name == name)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.BaseStr, 41).SetProperty(character => character.BaseAgi, 46), CancellationToken);
        }

        var stats = (await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)).GetProperty("stats");

        Assert.Equal((41, 46), (stats.GetProperty("strength").GetInt32(), stats.GetProperty("agility").GetInt32()));
        Assert.Equal(45, stats.GetProperty("hit").GetInt32());
    }

    // 規格「Created without an allocation」
    [Fact]
    public async Task Create_WithoutAllocation_Returns201()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var body = new { name = TestNames.Unique("免配"), sex = 1, birth = 2, jobId = "warrior" };

        var created = await client.CreateCharacterAsync(body);

        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
    }

    // 請求裡的 allocation 不看：測試戰士的主能力是力量，照樣是 15／10／10／10
    [Fact]
    public async Task Create_IgnoresAnAllocationField()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var body = new
        {
            name = TestNames.Unique("舊配"),
            sex = 1,
            birth = 1,
            jobId = "warrior",
            allocation = new { strength = 9, intelligence = -3, life = 0, agility = 50 },
        };

        var created = await client.CreateCharacterAsync(body);

        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var character = await created.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""{"strength":15,"intelligence":10,"agility":10,"spirit":10}"""),
            JsonNode.Parse(character.GetProperty("baseStats").GetRawText())));
    }

    [Fact]
    public async Task Create_WithoutSpecialAttackName_CreatesCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var body = new
        {
            name = TestNames.Unique("無名"),
            sex = 1,
            birth = 1,
            jobId = "warrior",
        };

        var created = await client.CreateCharacterAsync(body);

        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var character = await created.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.False(character.TryGetProperty("specialAttackName", out _));
    }

    // 測試戰士主能力力量 → Base (15,10,10,10)；HP、SP 上限是測試戰士的起始值 350／60，沒穿裝備物理護甲、魔法護甲 0
    [Fact]
    public async Task Create_ReturnsFullCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("全貌");

        var created = await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name));

        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var body = await created.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(2000, body.GetProperty("money").GetInt64());
        Assert.Equal("warrior", body.GetProperty("jobId").GetString());
        Assert.Equal("測試戰士", body.GetProperty("jobName").GetString());
        var stats = body.GetProperty("stats");
        Assert.Equal(22, stats.GetProperty("physicalDamage").GetInt32());
        Assert.Equal(0, stats.GetProperty("magicDamage").GetInt32());
        // 沒穿裝備只有基本護甲：力量 15 × 0.2、精神 10 × 0.1
        Assert.Equal(3, stats.GetProperty("physicalArmor").GetInt32());
        Assert.Equal(1, stats.GetProperty("magicArmor").GetInt32());
        Assert.Equal(350, stats.GetProperty("maxHealthPoints").GetInt32());
        Assert.Equal(60, stats.GetProperty("maxManaPoints").GetInt32());
        Assert.Equal(350, body.GetProperty("baseMaxHealthPoints").GetInt32());
        Assert.Equal(60, body.GetProperty("baseMaxManaPoints").GetInt32());
    }

    // 銀行已拿掉：角色回應沒有存款
    [Fact]
    public async Task Me_HasNoBankField()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("存款")));

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        Assert.False(me.TryGetProperty("bank", out _));
    }

    // TestContent 的起始地：測試大陸・測試平原・甲地（正式內容為 中央大陸・中央平原・香茅綠地）
    [Fact]
    public async Task Me_ReturnsPlaceNames()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("地名")));

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        Assert.Equal(1, me.GetProperty("placeId").GetInt32());
        Assert.Equal("測試平原", me.GetProperty("placeName").GetString());
        Assert.Equal(1, me.GetProperty("subPlace").GetInt32());
        Assert.Equal("甲地", me.GetProperty("subPlaceName").GetString());
        Assert.Equal("測試大陸", me.GetProperty("areaName").GetString());
    }

    [Fact]
    public async Task Create_ReturnsNoProficiency()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var created = await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("體力")));

        var body = await created.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Empty(body.GetProperty("jobProficiency").EnumerateArray());
    }

    [Theory]
    [InlineData("name")]
    [InlineData("sex")]
    [InlineData("birth")]
    [InlineData("jobId")]
    public async Task Create_Returns400_WhenAnyFieldIsMissing(string missingField)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var body = new Dictionary<string, object?>
        {
            ["name"] = TestNames.Unique("缺欄"),
            ["sex"] = 1,
            ["birth"] = 1,
            ["jobId"] = "warrior",
        };
        body.Remove(missingField);

        var response = await client.CreateCharacterAsync(body);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task Create_Returns400_ForMalformedJson()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        using var content = new StringContent("{", System.Text.Encoding.UTF8, "application/json");

        var response = await client.PostAsync("/api/characters", content, CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Theory]
    [InlineData(3, 1, "warrior", "SEX_INVALID")]
    [InlineData(1, 0, "warrior", "BIRTH_INVALID")]
    [InlineData(1, 1, "ghost", "JOB_UNKNOWN")]
    [InlineData(1, 1, "berserker", "JOB_NOT_FIRST_TIER")]
    public async Task Create_RejectsInvalidChoices(int sex, int birth, string jobId, string reason)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var body = new
        {
            name = TestNames.Unique("選項"),
            sex,
            birth,
            jobId,
        };

        var response = await client.CreateCharacterAsync(body);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal([reason], await response.ReadReasonsAsync());
    }

    [Fact]
    public async Task GetMe_Returns404_WhenNoCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var response = await client.GetAsync("/api/characters/me", CancellationToken);
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
        Assert.Equal(["CHARACTER_NOT_FOUND"], await response.ReadReasonsAsync());
    }

    [Fact]
    public async Task Create_Returns409_WhenAccountAlreadyHasCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody(TestNames.Unique("初")), CancellationToken);

        var second = await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody(TestNames.Unique("再")), CancellationToken);
        Assert.Equal(HttpStatusCode.Conflict, second.StatusCode);
        Assert.Equal(["ACCOUNT_HAS_CHARACTER"], await second.ReadReasonsAsync());
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.StartsWith("初", me.GetProperty("name").GetString());
    }

    [Fact]
    public async Task Create_Returns409_WhenNameTakenInOtherLetterCase()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var firstClient = await factory.CreateAuthenticatedClientAsync();
        var secondClient = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("Allen");

        (await firstClient.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        var duplicate = await secondClient.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name.ToUpperInvariant()));

        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
        Assert.Equal(["CHARACTER_NAME_TAKEN"], await duplicate.ReadReasonsAsync());
    }

    // spec 名字長度範例表的「艾倫」與「12 個中文字」列；名字要唯一，用隨機漢字
    [Theory]
    [InlineData(2)]
    [InlineData(12)]
    public async Task Create_AcceptsNameLengthBounds(int length)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = string.Concat(Enumerable.Range(0, length).Select(_ => (char)Random.Shared.Next(0x4E00, 0x9FA6)));

        var response = await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    public async Task Create_Returns400_ForAdvancedJob()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("轉職"), jobId: "berserker"));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["JOB_NOT_FIRST_TIER"], await response.ReadReasonsAsync());
    }

    [Fact]
    public async Task Create_Returns409_WhenNameTaken()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var firstClient = await factory.CreateAuthenticatedClientAsync();
        var secondClient = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("同名");

        await firstClient.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody(name), CancellationToken);
        var duplicate = await secondClient.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody(name), CancellationToken);
        Assert.Equal(HttpStatusCode.Conflict, duplicate.StatusCode);
    }

    // spec 名字長度範例表的「艾」列；另外兩列是超過 12 字與只有空白
    [Theory]
    [InlineData("艾")]
    [InlineData("墨")]
    [InlineData("一二三四五六七八九十甲乙丙")]
    [InlineData("   ")]
    public async Task Create_Returns400_ForInvalidName(string name)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var response = await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody(name), CancellationToken);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["CHARACTER_NAME_LENGTH"], await response.ReadReasonsAsync());
    }

    // 6 個文字單位（通過字數檢查），但有 15 個 code point，超過資料庫 VARCHAR(12)
    [Fact]
    public async Task Create_Returns400_ForNameExceedingStorageLength()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        const string meditator = "\U0001F9D8‍♂️";

        var response = await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody($"修仙者{meditator}{meditator}{meditator}"), CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal(["CHARACTER_NAME_TOO_COMPLEX"], await response.ReadReasonsAsync());
    }

    [Fact]
    public async Task Create_TrimsSurroundingWhitespace()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("劍心");

        var response = await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody($"  {name}  "), CancellationToken);
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(name, body.GetProperty("name").GetString());
    }

    // 規格 job-mastery-rewards「Stat breakdown reports how every value is built」：測試哨兵（力量 −10%、物理護甲 +20%、迴避 −3），
    // 戰士 Lv 2（力量 +10 ×2）、哨兵 Lv 1（物理護甲 +2%），戴怪力戒指（力量 +50）、穿鐵甲（物理護甲 4）、拿鐵劍（物理攻擊 8）；
    // 明細的 14 個值與兩份傷害上限都等於角色資料的數字
    // 設計「API 欄位」：技能點拿掉後，角色的 jobProficiency 每一列只有 jobId 與 proficiency
    [Fact]
    public async Task 熟練度清單沒有技能點()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("熟練");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await using (var context = database.CreateDbContext())
        {
            var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
            await context.Database.ExecuteSqlInterpolatedAsync(
                $"INSERT INTO character_job_proficiency (character_id, job_id, proficiency) VALUES ({characterId}, 'warrior', 1200)", CancellationToken);
        }

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        var warrior = Assert.Single(me.GetProperty("jobProficiency").EnumerateArray());
        Assert.Equal(["jobId", "proficiency"], warrior.EnumerateObject().Select(property => property.Name));
        Assert.Equal(("warrior", 1200L), (warrior.GetProperty("jobId").GetString(), warrior.GetProperty("proficiency").GetInt64()));
    }

    [Fact]
    public async Task StatBreakdown_MatchesTheCharacterResponse()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("明細");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        (await client.PostAsJsonAsync("/api/jobs/change", new { jobId = "sentinel" }, CancellationToken)).EnsureSuccessStatusCode();
        await using (var context = database.CreateDbContext())
        {
            var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
            var proficiencies = new JobProficiencyRepository(context);
            await proficiencies.AddAsync(characterId, "warrior", 10_000, CancellationToken);
            await proficiencies.AddAsync(characterId, "sentinel", 4_000, CancellationToken);
            var inventory = new InventoryRepository(context, TestGameContent.Instance);
            foreach (var itemId in new[] { "test-power-ring", "test-armor", "test-sword" })
            {
                var entry = await inventory.AddAsync(characterId, TestItems.Entry(0, itemId, 1), CancellationToken);
                (await client.PostAsJsonAsync("/api/inventory/equip", new { inventoryId = entry }, CancellationToken)).EnsureSuccessStatusCode();
            }
        }

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        var breakdown = await client.GetFromJsonAsync<JsonElement>("/api/characters/me/stat-breakdown", CancellationToken);

        var stats = me.GetProperty("stats");
        var values = breakdown.GetProperty("values").EnumerateArray().ToList();
        string[] names =
        [
            "strength", "intelligence", "agility", "spirit", "hit", "evasion", "physicalCritical", "magicCritical",
            "physicalCriticalResistance", "magicCriticalResistance", "magicResistance", "statusResistance", "physicalArmor", "magicArmor",
        ];
        Assert.Equal(names.Select(statName => stats.GetProperty(statName).GetInt32()), values.Select(value => value.GetProperty("value").GetInt32()));
        Assert.Equal(stats.GetProperty("physicalDamage").GetInt32(), breakdown.GetProperty("physicalDamage").GetProperty("maximum").GetInt32());
        Assert.Equal(JsonValueKind.Null, breakdown.GetProperty("magicDamage").ValueKind);
        Assert.Equal(0, stats.GetProperty("magicDamage").GetInt32());

        var strength = values[0];
        Assert.Equal(("Strength", 50, 20, -10), (strength.GetProperty("target").GetString(), strength.GetProperty("equipment").GetInt32(),
            strength.GetProperty("proficiencyFlat").GetInt32(), strength.GetProperty("jobPercent").GetInt32()));
        var physicalArmor = values[12];
        Assert.Equal((31, 4, 20, 2), (physicalArmor.GetProperty("base").GetInt32(), physicalArmor.GetProperty("equipment").GetInt32(),
            physicalArmor.GetProperty("jobPercent").GetInt32(), physicalArmor.GetProperty("proficiencyPercent").GetInt32()));
        Assert.Equal(("agility", -3), (values[5].GetProperty("terms")[0].GetProperty("stat").GetString(), values[5].GetProperty("jobFlat").GetInt32()));
        Assert.Equal(0, strength.GetProperty("terms").GetArrayLength());
        Assert.All(values, value => Assert.False(value.TryGetProperty("fromStat", out _)));
        Assert.Equal(8, breakdown.GetProperty("physicalDamage").GetProperty("equipmentAttack").GetInt32());
        Assert.Equal("strength", breakdown.GetProperty("physicalDamage").GetProperty("terms")[0].GetProperty("stat").GetString());

        // 小計＝自己＋裝備＋兩種固定值；每項傷害帶乘積，各項的和是 baseDamage；沒有被壓到 0 的值 floored 是 false
        Assert.Equal(
            strength.GetProperty("base").GetInt32() + 50 + 20,
            strength.GetProperty("subtotal").GetInt32());
        Assert.All(values, value => Assert.False(value.GetProperty("floored").GetBoolean()));
        var physical = breakdown.GetProperty("physicalDamage");
        Assert.Equal(
            physical.GetProperty("baseDamage").GetDouble(),
            physical.GetProperty("terms").EnumerateArray().Sum(term => term.GetProperty("product").GetDouble()),
            9);
    }

    // 規格 job-mastery-rewards「Stat breakdown reports how every value is built」：戰鬥值與護甲的 terms 是能力 × 權重；
    // 新戰士力量 15、敏捷 10：命中 15 × 0.3＝4.5、10 × 0.7＝7 → base 12；物理護甲 15 × 0.2＝3
    [Fact]
    public async Task StatBreakdown_RatingsCarryTerms()
    {
        using var directories = new AdminContentDirectories();
        WarriorHitWeights.Apply(directories);
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await directories.Configure(factory).CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("權重")))).EnsureSuccessStatusCode();

        var values = (await client.GetFromJsonAsync<JsonElement>("/api/characters/me/stat-breakdown", CancellationToken)).GetProperty("values");

        var hit = values[4];
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"stat":"strength","value":15,"weight":0.3,"product":4.5},{"stat":"agility","value":10,"weight":0.7,"product":7}]"""),
            JsonNode.Parse(hit.GetProperty("terms").GetRawText())));
        Assert.Equal((12, 12), (hit.GetProperty("base").GetInt32(), hit.GetProperty("value").GetInt32()));
        Assert.True(JsonNode.DeepEquals(
            JsonNode.Parse("""[{"stat":"strength","value":15,"weight":0.2,"product":3}]"""),
            JsonNode.Parse(values[12].GetProperty("terms").GetRawText())));
    }

    [Fact]
    public async Task StatBreakdown_WithoutACharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.GetAsync("/api/characters/me/stat-breakdown", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal(["CHARACTER_NOT_FOUND"], await response.ReadReasonsAsync());
    }

    private static object SettingsBody(int potionHp = 30, int potionSp = 25, int restHp = 20, int restSp = -1, int escapeHp = 10) =>
        new
        {
            potionHealthPointsPercent = potionHp,
            potionManaPointsPercent = potionSp,
            restHealthPointsPercent = restHp,
            restManaPointsPercent = restSp,
            escapeHealthPointsPercent = escapeHp,
        };

    // 規格「The job decides the attack, not a setting」：設定只有五個門檻，沒有 attack
    [Fact]
    public async Task GetCharacter_SettingsHaveNoAttack()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("設定")))).EnsureSuccessStatusCode();

        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);

        Assert.False(me.GetProperty("settings").TryGetProperty("attack", out _));
    }

    // 送來的 attack（即使是不存在的值 7）直接忽略，門檻照常儲存
    [Fact]
    public async Task PutSettings_IgnoresAnAttackField()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("設定")))).EnsureSuccessStatusCode();
        var body = new
        {
            attack = 7,
            potionHealthPointsPercent = 42,
            potionManaPointsPercent = 25,
            restHealthPointsPercent = 20,
            restManaPointsPercent = -1,
            escapeHealthPointsPercent = 10,
        };

        var response = await client.PutAsJsonAsync("/api/characters/me/settings", body, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(42, me.GetProperty("settings").GetProperty("potionHealthPointsPercent").GetInt32());
    }

    [Fact]
    public async Task Settings_UpdateAndReadBack()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("設定")))).EnsureSuccessStatusCode();
        var created = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(
            """{"potionHealthPointsPercent":15,"potionManaPointsPercent":20,"restHealthPointsPercent":15,"restManaPointsPercent":15,"escapeHealthPointsPercent":0,"healthPotionItemId":null,"manaPotionItemId":null}""",
            created.GetProperty("settings").GetRawText());

        var response = await client.PutAsJsonAsync("/api/characters/me/settings", SettingsBody(), CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(
            """{"potionHealthPointsPercent":30,"potionManaPointsPercent":25,"restHealthPointsPercent":20,"restManaPointsPercent":-1,"escapeHealthPointsPercent":10,"healthPotionItemId":null,"manaPotionItemId":null}""",
            me.GetProperty("settings").GetRawText());
        Assert.Equal(body.GetProperty("settings").GetRawText(), me.GetProperty("settings").GetRawText());
    }

    // 規格 auto-potions「A potion that restores both can be chosen twice」：test-supply 兩種都回；沒帶兩個 id 的請求是兩種都沒選
    [Fact]
    public async Task Settings_CarryTheChosenPotions()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("設定")))).EnsureSuccessStatusCode();

        Assert.Equal(("test-supply", "test-supply"), await SaveAsync(PotionBody("test-supply", "test-supply")));
        var refused = await client.PutAsJsonAsync("/api/characters/me/settings", PotionBody(null, "test-large-supply"), CancellationToken);
        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        Assert.Equal("INVALID_POTION", (await refused.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("reasons")[0].GetString());
        Assert.Equal(("test-supply", "test-supply"), Potions(await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken)));
        Assert.Equal((null, null), await SaveAsync(SettingsBody()));

        async Task<(string?, string?)> SaveAsync(object body)
        {
            var response = await client.PutAsJsonAsync("/api/characters/me/settings", body, CancellationToken);
            Assert.Equal(HttpStatusCode.OK, response.StatusCode);
            return Potions(await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken));
        }

        static object PotionBody(string? health, string? mana) => new
        {
            potionHealthPointsPercent = 30, potionManaPointsPercent = 25, restHealthPointsPercent = 20, restManaPointsPercent = 15, escapeHealthPointsPercent = 10,
            healthPotionItemId = health, manaPotionItemId = mana,
        };

        static (string?, string?) Potions(JsonElement character) =>
            (character.GetProperty("settings").GetProperty("healthPotionItemId").GetString(), character.GetProperty("settings").GetProperty("manaPotionItemId").GetString());
    }

    [Fact]
    public async Task UpdateSettings_WithoutSpecialAttackName_SavesSettings()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("設定")))).EnsureSuccessStatusCode();

        var saved = await client.PutAsJsonAsync("/api/characters/me/settings", SettingsBody(potionHp: 42), CancellationToken);
        var refused = await client.PutAsJsonAsync("/api/characters/me/settings", SettingsBody(potionHp: 101), CancellationToken);

        Assert.Equal(HttpStatusCode.OK, saved.StatusCode);
        var body = await saved.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal(42, body.GetProperty("settings").GetProperty("potionHealthPointsPercent").GetInt32());
        Assert.Equal(HttpStatusCode.BadRequest, refused.StatusCode);
        var problem = await refused.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("INVALID_PERCENT", problem.GetProperty("reasons")[0].GetString());
    }

    // 舊客戶端還會送這個欄位：直接忽略，不回錯誤
    [Fact]
    public async Task UpdateSettings_WithOldSpecialAttackNameField_IgnoresIt()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("設定")))).EnsureSuccessStatusCode();
        var oldClientBody = new
        {
            attack = "Magic",
            potionHealthPointsPercent = 42,
            potionManaPointsPercent = 25,
            restHealthPointsPercent = 20,
            restManaPointsPercent = -1,
            escapeHealthPointsPercent = 10,
            specialAttackName = "破軍",
        };

        var response = await client.PutAsJsonAsync("/api/characters/me/settings", oldClientBody, CancellationToken);

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task Settings_Returns400_WithReasons()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("設定")))).EnsureSuccessStatusCode();

        var response = await client.PutAsJsonAsync("/api/characters/me/settings", SettingsBody(potionHp: 101), CancellationToken);

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
        Assert.Equal("INVALID_PERCENT", problem.GetProperty("reasons")[0].GetString());
    }

    [Fact]
    public async Task Settings_RequireLogin()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();

        var response = await client.PutAsJsonAsync("/api/characters/me/settings", SettingsBody(), CancellationToken);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Endpoints_Require_Authentication()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();
        var create = await client.PostAsJsonAsync("/api/characters", ApiClientExtensions.ValidCharacterBody("無名氏"), CancellationToken);
        var me = await client.GetAsync("/api/characters/me", CancellationToken);
        Assert.Equal(HttpStatusCode.Unauthorized, create.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, me.StatusCode);
    }

    // 建角 15 秒後喝經驗密藥（同一筆交易裡先結算這 15 秒，先住宿 10 秒再打一場）：使用結果帶出效果；列表只含 now < endsAt 的密藥（已到期的物理傷害密藥不列），1 小時後全部到期
    [Fact]
    public async Task Buffs_ListsOnlyActive()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("密藥");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await client.EnterAdventureAsync();
        factory.Clock.Advance(TimeSpan.FromSeconds(15));
        var now = factory.Clock.UtcNow;
        long elixir;
        await using (var context = database.CreateDbContext())
        {
            var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
            elixir = await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, TestItems.Entry(0, "test-exp-elixir"), CancellationToken);
            await new BuffRepository(context).SaveAsync(
                characterId, new CharacterBuff(BuffKind.Attack, 1.2, now.AddHours(-1), now.AddSeconds(-1)), CancellationToken);
        }

        var used = await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = elixir }, CancellationToken);
        used.EnsureSuccessStatusCode();
        var buff = (await used.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("buff");
        Assert.Equal(("Experience", 1.5), (buff.GetProperty("kind").GetString(), buff.GetProperty("multiplier").GetDouble()));
        var me = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.True(me.GetProperty("experience").GetInt64() > 0);

        var buffs = await client.GetFromJsonAsync<JsonElement>("/api/characters/me/buffs", CancellationToken);
        var active = Assert.Single(buffs.EnumerateArray());
        Assert.Equal("Experience", active.GetProperty("kind").GetString());
        Assert.Equal(1.5, active.GetProperty("multiplier").GetDouble());
        Assert.Equal(now.AddHours(1), active.GetProperty("endsAt").GetDateTimeOffset());

        factory.Clock.Advance(TimeSpan.FromHours(1));
        Assert.Empty((await client.GetFromJsonAsync<JsonElement>("/api/characters/me/buffs", CancellationToken)).EnumerateArray());
    }

    // 規格 Previously stored buff kind reads back：資料庫裡的舊代碼 Exp 讀成 Experience，再喝經驗密藥仍存 Exp
    [Fact]
    public async Task Buffs_StoredExpReadsAsExperience()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("舊密藥");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        var now = factory.Clock.UtcNow;
        long characterId;
        long elixir;
        await using (var context = database.CreateDbContext())
        {
            characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
            context.CharacterBuffs.Add(new EndlessBattle.Infrastructure.Persistence.Models.CharacterBuff
            {
                CharacterId = characterId,
                Kind = "Exp",
                Multiplier = 1.2m,
                StartsAt = now.UtcDateTime,
                EndsAt = now.AddMinutes(10).UtcDateTime,
            });
            await context.SaveChangesAsync(CancellationToken);
            elixir = await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, TestItems.Entry(0, "test-exp-elixir"), CancellationToken);
        }

        var buffs = await client.GetFromJsonAsync<JsonElement>("/api/characters/me/buffs", CancellationToken);
        Assert.Equal("Experience", Assert.Single(buffs.EnumerateArray()).GetProperty("kind").GetString());

        (await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = elixir }, CancellationToken)).EnsureSuccessStatusCode();
        await using var reader = database.CreateDbContext();
        Assert.Equal(["Exp"], await reader.CharacterBuffs.Where(row => row.CharacterId == characterId).Select(row => row.Kind).ToListAsync(CancellationToken));
    }

    // 規格 Entry carries the item：喝下的密藥列出道具 id、名稱與開始、結束時刻
    [Fact]
    public async Task Buffs_EntryCarriesTheItem()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("道具密藥");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        var now = factory.Clock.UtcNow;
        long elixir;
        await using (var context = database.CreateDbContext())
        {
            var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
            elixir = await new InventoryRepository(context, TestGameContent.Instance).AddAsync(characterId, TestItems.Entry(0, "test-exp-elixir"), CancellationToken);
        }
        (await client.PostAsJsonAsync("/api/inventory/use", new { inventoryId = elixir }, CancellationToken)).EnsureSuccessStatusCode();

        var buffs = await client.GetFromJsonAsync<JsonElement>("/api/characters/me/buffs", CancellationToken);

        var entry = Assert.Single(buffs.EnumerateArray());
        Assert.Equal("test-exp-elixir", entry.GetProperty("itemId").GetString());
        Assert.Equal("測試經驗密藥", entry.GetProperty("itemName").GetString());
        Assert.Equal(now, entry.GetProperty("startsAt").GetDateTimeOffset());
        Assert.Equal(now.AddHours(1), entry.GetProperty("endsAt").GetDateTimeOffset());
    }

    // 規格 Bonus without a recorded item：舊資料沒有道具，itemId、itemName 都是 null
    [Fact]
    public async Task Buffs_EntryWithoutRecordedItemIsNull()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("無名密藥");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        var now = factory.Clock.UtcNow;
        await using (var context = database.CreateDbContext())
        {
            var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
            await new BuffRepository(context).SaveAsync(characterId, new CharacterBuff(BuffKind.Experience, 1.2, now, now.AddMinutes(10)), CancellationToken);
        }

        var entry = Assert.Single((await client.GetFromJsonAsync<JsonElement>("/api/characters/me/buffs", CancellationToken)).EnumerateArray());

        Assert.Equal(JsonValueKind.Null, entry.GetProperty("itemId").ValueKind);
        Assert.Equal(JsonValueKind.Null, entry.GetProperty("itemName").ValueKind);
    }

    // 規格 Recorded item removed from the content：記下的道具已不在內容檔，itemId、itemName 都是 null
    [Fact]
    public async Task Buffs_EntryWithRemovedItemIsNull()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("下架密藥");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        var now = factory.Clock.UtcNow;
        await using (var context = database.CreateDbContext())
        {
            var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
            await new BuffRepository(context).SaveAsync(characterId, new CharacterBuff(BuffKind.Experience, 1.2, now, now.AddMinutes(10), "removed-item"), CancellationToken);
        }

        var entry = Assert.Single((await client.GetFromJsonAsync<JsonElement>("/api/characters/me/buffs", CancellationToken)).EnumerateArray());

        Assert.Equal(JsonValueKind.Null, entry.GetProperty("itemId").ValueKind);
        Assert.Equal(JsonValueKind.Null, entry.GetProperty("itemName").ValueKind);
    }

    [Fact]
    public async Task Buffs_Returns404WithoutCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = await factory.CreateAuthenticatedClientAsync();

        var response = await client.GetAsync("/api/characters/me/buffs", CancellationToken);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
