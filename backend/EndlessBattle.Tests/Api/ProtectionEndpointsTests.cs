using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;

namespace EndlessBattle.Tests.Api;

public class ProtectionEndpointsTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;
    private const string PetLock = "/api/pets/lock";
    private const string ItemLock = "/api/inventory/lock";

    private async Task<(HttpClient Client, long Owner)> PlayerAsync(EndlessBattleApiFactory factory)
    {
        var client = await factory.CreateAuthenticatedClientAsync();
        (await client.CreateCharacterAsync(ApiClientExtensions.ValidCharacterBody(TestNames.Unique("保護")))).EnsureSuccessStatusCode();
        var account = await client.GetFromJsonAsync<JsonElement>("/api/accounts/me", CancellationToken);
        await using var context = database.CreateDbContext();
        var character = await new CharacterRepository(context).FindByAccountAsync(account.GetProperty("accountId").GetInt64(), CancellationToken);
        return (client, character!.Id);
    }

    private static async Task<JsonElement> PostAsync(HttpClient client, string url, object body)
    {
        var response = await client.PostAsJsonAsync(url, body, CancellationToken);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        return await response.Content.ReadFromJsonAsync<JsonElement>(CancellationToken);
    }

    private static async Task RefusedAsync(HttpClient client, string url, object body, string reason)
    {
        var response = await client.PostAsJsonAsync(url, body, CancellationToken);
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal([reason], await response.ReadReasonsAsync());
    }

    private static JsonElement BagItem(JsonElement inventory, long id) => inventory.GetProperty("bag").EnumerateArray()
        .SelectMany(category => category.GetProperty("items").EnumerateArray()).Single(item => item.GetProperty("inventoryId").GetInt64() == id);

    [Fact]
    public async Task SetLock_RequiresOwnerAndExplicitState()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, owner) = await PlayerAsync(factory);
        var (other, _) = await PlayerAsync(factory);
        using var guest = factory.CreateClient();
        await using var context = database.CreateDbContext();
        var inventory = new InventoryRepository(context, TestGameContent.Instance);
        var inventoryId = await inventory.AddAsync(owner, TestItems.Entry(0, "test-sword"), CancellationToken);
        var potion = await inventory.AddAsync(owner, TestItems.Entry(0, "test-supply", 2), CancellationToken);
        var pets = new PetRepository(context);
        var petId = await pets.AddAsync(owner, TestPets.Create(), CancellationToken);
        var petRequest = new { petId, locked = true };
        var itemRequest = new { inventoryId, locked = true };

        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PostAsJsonAsync(PetLock, petRequest, CancellationToken)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await guest.PostAsJsonAsync(ItemLock, itemRequest, CancellationToken)).StatusCode);
        await PostAsync(client, PetLock, petRequest);
        var updated = await PostAsync(client, ItemLock, itemRequest);
        Assert.False(BagItem(updated, potion).GetProperty("locked").GetBoolean());
        await RefusedAsync(client, PetLock, new { petId }, "REQUEST_INVALID");
        await RefusedAsync(client, PetLock, new { locked = false }, "REQUEST_INVALID");
        await RefusedAsync(client, PetLock, new { petId, locked = "false" }, "REQUEST_INVALID");
        await RefusedAsync(client, ItemLock, new { inventoryId, locked = (bool?)null }, "REQUEST_INVALID");
        await RefusedAsync(client, ItemLock, new { locked = false }, "REQUEST_INVALID");
        await RefusedAsync(client, ItemLock, new { inventoryId, locked = 0 }, "REQUEST_INVALID");
        await RefusedAsync(other, PetLock, new { petId, locked = false }, "PET_UNKNOWN");
        await RefusedAsync(other, ItemLock, new { inventoryId, locked = false }, "ITEM_NOT_FOUND");
        await RefusedAsync(client, ItemLock, new { inventoryId = potion, locked = true }, "NOT_EQUIPMENT");
        Assert.True(Assert.Single(await pets.ListAsync(owner, CancellationToken)).Locked);
        Assert.Equal([true, false], (await inventory.ListAsync(owner, CancellationToken)).Select(entry => entry.Locked));
    }

    [Fact]
    public async Task SetLock_FollowsTheWornSwordAndExplicitlyUnlocks()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, owner) = await PlayerAsync(factory);
        await using var context = database.CreateDbContext();
        var inventory = new InventoryRepository(context, TestGameContent.Instance);
        var first = await inventory.AddAsync(owner, TestItems.Entry(0, "test-sword"), CancellationToken);
        var second = await inventory.AddAsync(owner, TestItems.Entry(0, "test-sword"), CancellationToken);
        await PostAsync(client, "/api/inventory/equip", new { inventoryId = first });
        for (var attempt = 0; attempt < 2; attempt++)
        {
            var result = await PostAsync(client, ItemLock, new { inventoryId = first, locked = true });
            Assert.True(result.GetProperty("equipment")[0].GetProperty("item").GetProperty("locked").GetBoolean());
            Assert.False(BagItem(result, second).GetProperty("locked").GetBoolean());
        }

        var swapped = await PostAsync(client, "/api/inventory/equip", new { inventoryId = second });
        Assert.True(BagItem(swapped, first).GetProperty("locked").GetBoolean());
        Assert.False(swapped.GetProperty("equipment")[0].GetProperty("item").GetProperty("locked").GetBoolean());
        await RefusedAsync(client, "/api/shop/sell", new { inventoryId = first, quantity = 1 }, "EQUIPMENT_LOCKED");
        var unlocked = await PostAsync(client, ItemLock, new { inventoryId = first, locked = false });
        Assert.False(BagItem(unlocked, first).GetProperty("locked").GetBoolean());
    }

    [Fact]
    public async Task SetLock_ProtectsTheMaterialAndKeepsTheRecipientUsable()
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, owner) = await PlayerAsync(factory);
        await using var context = database.CreateDbContext();
        var pets = new PetRepository(context);
        var petId = await pets.AddAsync(owner, TestPets.Create(), CancellationToken);
        var material = await pets.AddAsync(owner, TestPets.Create(carried: false), CancellationToken);
        var favorite = await pets.AddAsync(owner, TestPets.Create(carried: false), CancellationToken);
        await PostAsync(client, PetLock, new { petId, locked = true });
        await PostAsync(client, PetLock, new { petId = favorite, locked = true });
        await RefusedAsync(client, "/api/pets/absorb", new { petId, absorbedPetIds = new[] { material, favorite } }, "PET_LOCKED");
        await PostAsync(client, "/api/pets/rename", new { petId, name = "新名字" });
        factory.Clock.Advance(TimeSpan.FromMinutes(1));
        var fed = await PostAsync(client, "/api/pets/feed", new { petId, foodId = "fruit-wild-small" });
        Assert.True(fed.GetProperty("pets").GetProperty("pets")[0].GetProperty("locked").GetBoolean());
        await PostAsync(client, "/api/pets/store", new { petId });
        var saved = await client.GetFromJsonAsync<JsonElement>("/api/pets", CancellationToken);
        var all = saved.GetProperty("pets").EnumerateArray().ToList();
        Assert.Equal([true, false, true], all.Select(row => row.GetProperty("locked").GetBoolean()));
        Assert.Equal("新名字", all[0].GetProperty("name").GetString());
        Assert.Equal(1, all[0].GetProperty("intimacy").GetInt32());
        Assert.False(all[0].GetProperty("carried").GetBoolean());
        Assert.Equal(0, all[0].GetProperty("experience").GetInt32());
        var unlocked = await PostAsync(client, PetLock, new { petId, locked = false });
        Assert.Equal([false, false, true], unlocked.GetProperty("pets").EnumerateArray().Select(row => row.GetProperty("locked").GetBoolean()));
    }

    // 兩個請求都讀完同一版本，先讓其中一個提交，才放行另一個。
    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task ConcurrentLockAndSale_OnlyOneCommits(bool lockFirst)
    {
        await using var factory = new EndlessBattleApiFactory(database);
        var (client, owner) = await PlayerAsync(factory);
        await using var context = database.CreateDbContext();
        var inventory = new InventoryRepository(context, TestGameContent.Instance);
        var inventoryId = await inventory.AddAsync(owner, TestItems.Entry(0, "test-sword"), CancellationToken);
        var waiting = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var resume = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        await using var paused = factory.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
            services.AddScoped<ICharacterRepository>(provider => new PausedWrite(
                new CharacterRepository(provider.GetRequiredService<EndlessBattleDbContext>()), waiting, resume.Task))));
        using var slow = paused.CreateClient();
        slow.DefaultRequestHeaders.Authorization = client.DefaultRequestHeaders.Authorization;
        Task<HttpResponseMessage> SendAsync(HttpClient sender, bool protect) => protect
            ? sender.PostAsJsonAsync(ItemLock, new { inventoryId, locked = true }, CancellationToken)
            : sender.PostAsJsonAsync("/api/shop/sell", new { inventoryId, quantity = 1 }, CancellationToken);
        var loser = SendAsync(slow, !lockFirst);
        try
        {
            await waiting.Task.WaitAsync(TimeSpan.FromSeconds(20), CancellationToken);
            (await SendAsync(client, lockFirst)).EnsureSuccessStatusCode();
        }
        finally
        {
            resume.TrySetResult();
        }

        var refused = await loser;
        Assert.Equal(HttpStatusCode.Conflict, refused.StatusCode);
        Assert.Equal(["CONCURRENT_UPDATE"], await refused.ReadReasonsAsync());
        var rows = await inventory.ListAsync(owner, CancellationToken);
        if (lockFirst)
        {
            Assert.True(Assert.Single(rows).Locked);
        }
        else
        {
            Assert.Empty(rows);
        }
        var profile = await client.GetFromJsonAsync<JsonElement>("/api/characters/me", CancellationToken);
        Assert.Equal(lockFirst ? 2000 : 2100, profile.GetProperty("money").GetInt64());
    }

    private sealed class PausedWrite(ICharacterRepository inner, TaskCompletionSource waiting, Task resume) : ICharacterRepository
    {
        public Task<Character?> FindByAccountAsync(long accountId, CancellationToken cancellationToken) =>
            inner.FindByAccountAsync(accountId, cancellationToken);

        public Task<Character> AddAsync(Character character, CancellationToken cancellationToken) =>
            inner.AddAsync(character, cancellationToken);

        public async Task<Character> UpdateAsync(Character character, CancellationToken cancellationToken)
        {
            waiting.TrySetResult();
            await resume.WaitAsync(cancellationToken);
            return await inner.UpdateAsync(character, cancellationToken);
        }

        public Task<IReadOnlyList<Character>> ListAdventuringAsync(DateTimeOffset settledAt, CancellationToken cancellationToken) =>
            inner.ListAdventuringAsync(settledAt, cancellationToken);

        public Task StoreLastSeenAsync(long characterId, DateTimeOffset lastSeenAt, CancellationToken cancellationToken) =>
            inner.StoreLastSeenAsync(characterId, lastSeenAt, cancellationToken);

        public Task StoreLastSeenByAccountAsync(
            long accountId, DateTimeOffset lastSeenAt, DateTimeOffset earliest, DateTimeOffset latest, CancellationToken cancellationToken) =>
            inner.StoreLastSeenByAccountAsync(accountId, lastSeenAt, earliest, latest, cancellationToken);
    }
}
