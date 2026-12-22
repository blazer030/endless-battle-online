using EndlessBattle.Application.Mercenaries;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 region-liberation「The selected stars apply to every fight in the area」；怪物與大區見 StarWorld
public class AdventureStarsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    // 「Time away uses the stars selected when leaving」：兩星（加 12）離開 3 小時，每一場都是 1＋12 級
    [Fact]
    public async Task Offline_fights_at_the_selected_stars()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddHours(-3), new AreaStars("central", 2, 2, []));

        StarWorld.AssertEveryWinAtLevel(13, (await StarWorld.OfflineAsync(client)).GetProperty("summary"));
    }

    // 看著時開的遭遇也一樣
    [Fact]
    public async Task Advance_opens_a_fight_at_the_selected_stars()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("central", 3, 3, []));

        var body = await AdventureEndpointsTests.AdvanceAsync(client);

        var encounter = Assert.Single(body.GetProperty("events").EnumerateArray(), battleEvent => battleEvent.GetProperty("type").GetString() == "encounter");
        Assert.Equal(27, encounter.GetProperty("monsterLevel").GetInt32());
    }

    // 「Another area's stars do not matter」
    [Fact]
    public async Task The_stars_of_another_area_do_not_matter()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow.AddHours(-3), new AreaStars("restricted", 3, 3, []));

        StarWorld.AssertEveryWinAtLevel(1, (await StarWorld.OfflineAsync(client)).GetProperty("summary"));
    }

    // 傭兵照出擊地點的大區：角色在一星的大區、傭兵在三星（加 26）的大區
    [Fact]
    public async Task A_mercenary_fights_at_the_stars_of_its_own_place()
    {
        await using var factory = new EndlessBattleApiFactory(database) { Content = StarWorld.Content };
        var now = factory.Clock.UtcNow;
        var client = await StarWorld.CreateClientInTempleAsync(factory, now.AddMinutes(-10), new AreaStars("restricted", 3, 3, []));
        using (var scope = factory.Services.CreateScope())
        {
            var character = await StarWorld.StoredCharacterAsync(factory, client);
            await scope.ServiceProvider.GetRequiredService<IMercenaryRepository>().AddAsync(
                character.Id, new MercenaryContract("test-honour-mercenary", "阿傭", 5, PlaceId: 17, NextFightAt: now, HiredAt: now.AddDays(-1)), CancellationToken);
        }

        var body = await StarWorld.OfflineAsync(client);

        var fight = Assert.Single(body.GetProperty("mercenary").GetProperty("recent").EnumerateArray());
        Assert.True(fight.GetProperty("won").GetBoolean());
        Assert.Equal(MonsterLevel.Scale(StarWorld.Money, 27), fight.GetProperty("money").GetInt64());
        StarWorld.AssertEveryWinAtLevel(1, body.GetProperty("summary"));
    }
}
