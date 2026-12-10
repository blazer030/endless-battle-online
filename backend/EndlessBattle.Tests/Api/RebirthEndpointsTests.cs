using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Tests.Api;

// 規格 rebirth 的兩支端點；角色照「level 180 warrior at 5 percent」表直接寫進資料庫
public class RebirthEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<(HttpClient Client, long CharacterId)> CreateClientWithCharacterIdAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        var name = TestNames.Unique("轉生");
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(name))).EnsureSuccessStatusCode();
        await using var context = database.CreateDbContext();
        var characterId = await context.Characters.Where(character => character.Name == name).Select(character => character.Id).SingleAsync(CancellationToken);
        return (client, characterId);
    }

    // Lv 180：力量 498／448、智力 112／90、敏捷 205／179、精神 214／179、HP 上限 9640／8950、SP 上限 1205／537（現在／本輪成長）
    private async Task SetLevel180WarriorAsync(long characterId, int level = 180)
    {
        await using var context = database.CreateDbContext();
        await context.Characters.Where(character => character.Id == characterId)
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(character => character.Level, level)
                .SetProperty(character => character.BaseStr, 498).SetProperty(character => character.GrowthStrength, 448)
                .SetProperty(character => character.BaseSmart, 112).SetProperty(character => character.GrowthIntelligence, 90)
                .SetProperty(character => character.BaseAgi, 205).SetProperty(character => character.GrowthAgility, 179)
                .SetProperty(character => character.BaseSpirit, 214).SetProperty(character => character.GrowthSpirit, 179)
                .SetProperty(character => character.MaxHp, 9640).SetProperty(character => character.GrowthMaxHp, 8950)
                .SetProperty(character => character.MaxSp, 1205).SetProperty(character => character.GrowthMaxSp, 537),
                CancellationToken);
    }

    private static (string, int, int, int, int) Ability(JsonElement entry) => (
        entry.GetProperty("ability").GetString()!,
        entry.GetProperty("current").GetInt32(),
        entry.GetProperty("growth").GetInt32(),
        entry.GetProperty("retained").GetInt32(),
        entry.GetProperty("after").GetInt32());

    // 規格「Preview for an eligible character」
    [Fact]
    public async Task Preview_EligibleCharacter()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId);

        var preview = await client.GetFromJsonAsync<JsonElement>("/api/rebirth", CancellationToken);

        Assert.Equal((180, 100, true, 5), (
            preview.GetProperty("level").GetInt32(),
            preview.GetProperty("requiredLevel").GetInt32(),
            preview.GetProperty("available").GetBoolean(),
            preview.GetProperty("retainPercent").GetInt32()));
        Assert.Equal(
            [(100, 5), (300, 10), (500, 20)],
            preview.GetProperty("tiers").EnumerateArray().Select(tier => (tier.GetProperty("level").GetInt32(), tier.GetProperty("percent").GetInt32())));
        Assert.Equal(
            [
                ("strength", 498, 448, 23, 73),
                ("intelligence", 112, 90, 5, 27),
                ("agility", 205, 179, 9, 35),
                ("spirit", 214, 179, 9, 44),
                ("maxHealthPoints", 9640, 8950, 448, 1138),
                ("maxManaPoints", 1205, 537, 27, 695),
            ],
            preview.GetProperty("abilities").EnumerateArray().Select(Ability));
    }

    // 規格「Preview below level 100」：Lv 62、力量 150 其中 130 是本輪成長
    [Fact]
    public async Task Preview_BelowLevel100()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, characterId) = await CreateClientWithCharacterIdAsync(factory);
        await SetLevel180WarriorAsync(characterId, level: 62);
        await using (var context = database.CreateDbContext())
        {
            await context.Characters.Where(character => character.Id == characterId)
                .ExecuteUpdateAsync(setters => setters.SetProperty(character => character.BaseStr, 150).SetProperty(character => character.GrowthStrength, 130), CancellationToken);
        }

        var preview = await client.GetFromJsonAsync<JsonElement>("/api/rebirth", CancellationToken);

        Assert.Equal((62, false, 0), (preview.GetProperty("level").GetInt32(), preview.GetProperty("available").GetBoolean(), preview.GetProperty("retainPercent").GetInt32()));
        var abilities = preview.GetProperty("abilities").EnumerateArray().Select(Ability).ToList();
        Assert.Equal(("strength", 150, 130, 0, 20), abilities[0]);
        Assert.All(abilities, ability => Assert.Equal(0, ability.Item4));
    }

    // 規格「Unauthenticated requests are refused」
    [Fact]
    public async Task Preview_RequiresAuthorization()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var client = factory.CreateClient();

        Assert.Equal(HttpStatusCode.Unauthorized, (await client.GetAsync("/api/rebirth", CancellationToken)).StatusCode);
    }
}
