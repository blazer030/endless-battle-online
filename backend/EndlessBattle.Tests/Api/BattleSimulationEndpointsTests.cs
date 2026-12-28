using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Inventory;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.Pets;
using EndlessBattle.Application.Skills;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Progression;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

// 規格 battle-simulation「A fight against a chosen monster can be simulated」「A simulation changes nothing」：
// 測試守衛在測試神廟（20，沒有分區），測試亡靈在測試禁地（17）的第 1 個分區、等級 1～2，那個大區第 2 顆星加 12 級
public class BattleSimulationEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private static readonly (string File, Action<JsonNode> Edit) WraithLevels = ("encounters.json", file =>
        file["encounters"]!.AsArray().Single(row => (string?)row!["monsterId"] == "test-wraith")!["maximumLevel"] = 2);

    private static (string File, Action<JsonNode> Edit) Guardian(int healthPoints, int physicalDamage) => ("monsters.json", file =>
    {
        var guardian = file["monsters"]!.AsArray().Single(monster => (string?)monster!["id"] == "test-guardian")!;
        (guardian["healthPoints"], guardian["physicalDamage"]) = (healthPoints, physicalDamage);
    });

    private EndlessBattleApiFactory CreateFactory(params (string File, Action<JsonNode> Edit)[] edits) => new(database) { Content = StarWorld.With([WraithLevels, .. edits]) };

    private static Task<HttpResponseMessage> PostAsync(HttpClient client, int placeId, int? subPlace, string monsterId) =>
        client.PostAsJsonAsync("/api/adventure/simulations", new { placeId, subPlace, monsterId }, CancellationToken);

    private static async Task<JsonElement> SimulateAsync(HttpClient client, int placeId, int? subPlace, string monsterId)
    {
        var response = await PostAsync(client, placeId, subPlace, monsterId);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    private static async Task ChangeAsync(EndlessBattleApiFactory factory, HttpClient client, Func<Character, Character> change)
    {
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        await scope.ServiceProvider.GetRequiredService<ICharacterRepository>().UpdateAsync(change(character), CancellationToken);
    }

    // 這個角色存著的一切
    private static async Task<string> StoredAsync(EndlessBattleApiFactory factory, HttpClient client)
    {
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        using var scope = factory.Services.CreateScope();
        var services = scope.ServiceProvider;
        object[] stored =
        [
            character,
            await services.GetRequiredService<IInventoryRepository>().ListAsync(character.Id, CancellationToken),
            await services.GetRequiredService<IEquipmentRepository>().GetAsync(character.Id, CancellationToken),
            await services.GetRequiredService<IJobProficiencyRepository>().ListAsync(character.Id, CancellationToken),
            await services.GetRequiredService<IMissionRepository>().ListAsync(character.Id, CancellationToken),
            await services.GetRequiredService<IAreaStarsRepository>().ListAsync(character.Id, CancellationToken),
            await services.GetRequiredService<IPetRepository>().ListAsync(character.Id, CancellationToken),
        ];
        return JsonSerializer.Serialize(stored);
    }

    // 情境「Simulating a monster of another place」
    [Fact]
    public async Task AMonsterOfAnotherPlaceIsMetAtItsStarLevel()
    {
        await using var factory = CreateFactory();
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow, new AreaStars("restricted", 3, 2, []));

        var body = await SimulateAsync(client, 17, 1, "test-wraith");

        Assert.Equal((17, 1, 2), (body.GetProperty("placeId").GetInt32(), body.GetProperty("subPlace").GetInt32(), body.GetProperty("stars").GetInt32()));
        var monster = body.GetProperty("monster");
        Assert.Equal(("test-wraith", "測試亡靈"), (monster.GetProperty("id").GetString(), monster.GetProperty("name").GetString()));
        Assert.InRange(monster.GetProperty("level").GetInt32(), 13, 14);
        var events = body.GetProperty("events").EnumerateArray().ToList();
        Assert.Equal("encounter", events[0].GetProperty("type").GetString());
        Assert.Equal(monster.GetProperty("level").GetInt32(), events[0].GetProperty("monsterLevel").GetInt32());
        Assert.Equal("round", events[1].GetProperty("type").GetString());
        Assert.Contains(events[^1].GetProperty("type").GetString(), new[] { "defeat", "timeout", "escape" });
        Assert.Equal(events.Count, body.GetProperty("snapshots").GetArrayLength());
        Assert.Equal(20, (await StarWorld.StoredCharacterAsync(factory, client)).PlaceId);
    }

    // 情境「The character starts full」；進場值等於開場快照，兩邊都有名稱、等級、屬性與四項能力
    [Fact]
    public async Task TheCharacterStartsFull()
    {
        await using var factory = CreateFactory();
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);
        await ChangeAsync(factory, client, character => character with { HealthPoints = 12, ManaPoints = 3 });
        var character = await StarWorld.StoredCharacterAsync(factory, client);

        var body = await SimulateAsync(client, 20, null, "test-guardian");

        var entry = body.GetProperty("entry");
        var player = entry.GetProperty("player");
        Assert.Equal((player.GetProperty("maxHealthPoints").GetInt32(), player.GetProperty("maxManaPoints").GetInt32()),
            (player.GetProperty("healthPoints").GetInt32(), player.GetProperty("manaPoints").GetInt32()));
        Assert.True(player.GetProperty("healthPoints").GetInt32() > 12);
        Assert.Equal(player.GetProperty("healthPoints").GetInt32(), body.GetProperty("events")[0].GetProperty("playerHealthPoints").GetInt32());
        foreach (var side in new[] { "player", "monster" })
        {
            Assert.Equal(entry.GetProperty(side).GetProperty("ratings").GetRawText(), body.GetProperty(side).GetProperty("entryRatings").GetRawText());
            Assert.Equal(16, body.GetProperty(side).GetProperty("entryRatings").EnumerateObject().Count());
        }

        var profile = body.GetProperty("player");
        Assert.Equal((character.Name, character.Level, 0), (profile.GetProperty("name").GetString(), profile.GetProperty("level").GetInt32(), profile.GetProperty("element").GetInt32()));
        Assert.Equal(character.Base.Strength, profile.GetProperty("strength").GetInt32());
    }

    // 情境「A monster that is not met there」：地點不存在、分區不是那裡的、怪物不在那裡、不戰鬥的 NPC 也一樣
    [Theory]
    [InlineData(17, 2, "test-wraith")]
    [InlineData(17, 9, "test-wraith")]
    [InlineData(17, null, "test-wraith")]
    [InlineData(20, 1, "test-guardian")]
    [InlineData(99, null, "test-guardian")]
    [InlineData(17, 1, "no-such-monster")]
    [InlineData(1, 1, "test-herald")]
    public async Task AMonsterThatIsNotMetThereIsRefused(int placeId, int? subPlace, string monsterId)
    {
        await using var factory = CreateFactory();
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);

        var response = await PostAsync(client, placeId, subPlace, monsterId);

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("ENCOUNTER_NOT_FOUND", (await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken)).GetProperty("reasons")[0].GetString());
    }

    // 情境「Winning gives nothing」：補給欄 3 瓶、HP 沒滿就喝，喝了藥打贏；存著的一切都不變，等待中的冒險也照舊
    [Fact]
    public async Task WinningGivesNothing()
    {
        await using var factory = CreateFactory(Guardian(healthPoints: 400, physicalDamage: 300));
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);
        await ChangeAsync(factory, client, character => character with
        {
            Experience = 5,
            Money = 2_000,
            HealthPoints = 4_000,
            BaseMaxHealthPoints = 5_000,
            Settings = character.Settings with { PotionHealthPointsPercent = 99, PotionManaPointsPercent = -1 },
            LastSettledAt = factory.Clock.UtcNow.AddSeconds(3),
            SavedWait = new SavedWait("interval", 5, null, null, null),
        });
        var stored = await StarWorld.StoredCharacterAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            var supply = await scope.ServiceProvider.GetRequiredService<IInventoryRepository>().AddAsync(stored.Id, TestItems.Entry(0, "test-supply", 3), CancellationToken);
            await scope.ServiceProvider.GetRequiredService<IEquipmentRepository>().SetSlotAsync(stored.Id, EquipmentSlot.Supply, supply, 3, CancellationToken);
        }

        var before = await StoredAsync(factory, client);
        var body = await SimulateAsync(client, 20, null, "test-guardian");

        Assert.Equal("Player", body.GetProperty("winner").GetString());
        Assert.False(body.GetProperty("escaped").GetBoolean());
        Assert.Contains(body.GetProperty("events").EnumerateArray(), battleEvent => battleEvent.GetProperty("type").GetString() == "potion");
        Assert.DoesNotContain(body.GetProperty("events").EnumerateArray(), battleEvent => battleEvent.GetProperty("type").GetString() is "reward" or "levelUp" or "mission" or "interval" or "rest");
        Assert.Equal(before, await StoredAsync(factory, client));
    }

    // 情境「Losing costs nothing」
    [Fact]
    public async Task LosingCostsNothing()
    {
        await using var factory = CreateFactory(Guardian(healthPoints: 1_000_000, physicalDamage: 1_000_000));
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);
        var before = await StoredAsync(factory, client);

        var body = await SimulateAsync(client, 20, null, "test-guardian");

        Assert.Equal("Monster", body.GetProperty("winner").GetString());
        Assert.Equal(0, body.GetProperty("snapshots")[body.GetProperty("events").GetArrayLength() - 1].GetProperty("player").GetProperty("healthPoints").GetInt32());
        Assert.Equal(before, await StoredAsync(factory, client));
    }

    // 狀態的每個欄位：被動欄的硬甲（常駐，物理護甲 +1%）
    [Fact]
    public async Task StatusesCarryTheSkillAndItsEffectText()
    {
        await using var factory = CreateFactory();
        var client = await StarWorld.CreateClientInTempleAsync(factory, factory.Clock.UtcNow);
        var character = await StarWorld.StoredCharacterAsync(factory, client);
        using (var scope = factory.Services.CreateScope())
        {
            await scope.ServiceProvider.GetRequiredService<ISkillBookRepository>().UpsertAsync(character.Id, new LearnedSkill("iron-skin", 1), CancellationToken);
            await scope.ServiceProvider.GetRequiredService<ISkillLoadoutRepository>().ReplaceAsync(character.Id, [new SkillSlot(4, "iron-skin")], CancellationToken);
        }

        var body = await SimulateAsync(client, 20, null, "test-guardian");

        Assert.All([body.GetProperty("entry"), .. body.GetProperty("snapshots").EnumerateArray()], snapshot =>
        {
            var status = Assert.Single(snapshot.GetProperty("player").GetProperty("statuses").EnumerateArray());
            Assert.Equal(["skillId", "skillName", "kind", "remainingRounds", "untilNextHit", "stacks", "effects", "added"], status.EnumerateObject().Select(property => property.Name));
            Assert.Equal(("iron-skin", "硬甲", "permanent"),
                (status.GetProperty("skillId").GetString(), status.GetProperty("skillName").GetString(), status.GetProperty("kind").GetString()));
            Assert.Equal((JsonValueKind.Null, JsonValueKind.Null, false, false),
                (status.GetProperty("remainingRounds").ValueKind, status.GetProperty("stacks").ValueKind, status.GetProperty("untilNextHit").GetBoolean(), status.GetProperty("added").GetBoolean()));
            Assert.Equal(["自己物理護甲 +1%"], status.GetProperty("effects").EnumerateArray().Select(effect => effect.GetString()));
        });
    }
}
