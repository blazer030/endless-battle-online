using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Items;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;
using Microsoft.EntityFrameworkCore;

namespace EndlessBattle.Tests.Infrastructure;

public class CharacterRepositoryTests(MySqlDatabaseFixture database)
{
    [Fact]
    public async Task UpdateAsync_RejectsStaleVersion()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = DateTimeOffset.UtcNow;
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        await new CharacterRepository(setupContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("樂觀"), 1, 1, now), cancellationToken);

        await using var contextA = database.CreateDbContext();
        await using var contextB = database.CreateDbContext();
        var repositoryA = new CharacterRepository(contextA);
        var repositoryB = new CharacterRepository(contextB);
        var snapshotA = (await repositoryA.FindByAccountAsync(accountId, cancellationToken))!;
        var snapshotB = (await repositoryB.FindByAccountAsync(accountId, cancellationToken))!;

        var updated = await repositoryA.UpdateAsync(snapshotA with { Money = 10 }, cancellationToken);
        Assert.Equal(1, updated.Version);
        Assert.Equal(10, updated.Money);

        var conflict = await Assert.ThrowsAsync<ConflictException>(() => repositoryB.UpdateAsync(snapshotB with { Money = 20 }, cancellationToken));
        Assert.IsType<DbUpdateConcurrencyException>(conflict.InnerException);
        Assert.Equal(["CONCURRENT_UPDATE"], conflict.Reasons);
    }

    // 帳號名稱與「一個帳號一個角色」撞唯一鍵：409，原本的資料庫錯誤留在 InnerException
    [Fact]
    public async Task AddAsync_DuplicateConflictsKeepDatabaseError()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = DateTimeOffset.UtcNow;
        var username = ApiClientExtensions.NewUsername();
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(username, "hash", now, cancellationToken);
        await new CharacterRepository(context).AddAsync(TestCharacters.Default(accountId, TestNames.Unique("重複"), 1, 1, now), cancellationToken);

        await using var accountContext = database.CreateDbContext();
        var account = await Assert.ThrowsAsync<ConflictException>(
            () => new AccountRepository(accountContext).AddAsync(username, "hash", now, cancellationToken));
        await using var characterContext = database.CreateDbContext();
        var character = await Assert.ThrowsAsync<ConflictException>(() => new CharacterRepository(characterContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("重複"), 1, 1, now), cancellationToken));

        Assert.IsType<DbUpdateException>(account.InnerException, exactMatch: false);
        Assert.IsType<DbUpdateException>(character.InnerException, exactMatch: false);
    }

    // 建角撞唯一鍵時依撞到哪一個鍵給原因：帳號已有角色、角色名稱已被使用
    [Fact]
    public async Task AddAsync_ConflictNamesWhichKeyWasTaken()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = DateTimeOffset.UtcNow;
        var name = TestNames.Unique("原因");
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var otherAccountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        await new CharacterRepository(context).AddAsync(TestCharacters.Default(accountId, name, 1, 1, now), cancellationToken);

        await using var secondContext = database.CreateDbContext();
        var secondCharacter = await Assert.ThrowsAsync<ConflictException>(() => new CharacterRepository(secondContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("原因"), 1, 1, now), cancellationToken));
        await using var nameContext = database.CreateDbContext();
        var takenName = await Assert.ThrowsAsync<ConflictException>(() => new CharacterRepository(nameContext).AddAsync(
            TestCharacters.Default(otherAccountId, name, 1, 1, now), cancellationToken));

        Assert.Equal(["ACCOUNT_HAS_CHARACTER"], secondCharacter.Reasons);
        Assert.Equal(["CHARACTER_NAME_TAKEN"], takenName.Reasons);
    }

    // 每個欄位都用和資料庫預設值不同的值，漏對應的欄位才會被抓到
    [Fact]
    public async Task AddAsync_RoundTripsAllColumns()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero).AddTicks(1234560);
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var character = new Character(
            Id: 0,
            AccountId: accountId,
            Name: TestNames.Unique("往返"),
            Level: 2,
            Experience: 345,
            NextLevelExperience: 2184,
            Money: 2000,
            Sex: 2,
            Birth: 4,
            JobId: "sorcerer",
            Base: new BaseStats(Strength: 14, Intelligence: 15, Agility: 18, Spirit: 19),
            HealthPoints: 37,
            ManaPoints: 19,
            BaseMaxHealthPoints: 412,
            BaseMaxManaPoints: 97,
            PlaceId: 16,
            SubPlace: 3,
            LastSettledAt: now,
            LastSeenAt: now.AddMinutes(-7),
            BagExpansions: BagExpansions.None,
            Version: 0);

        var added = await new CharacterRepository(setupContext).AddAsync(character, cancellationToken);

        await using var readContext = database.CreateDbContext();
        var stored = await new CharacterRepository(readContext).FindByAccountAsync(accountId, cancellationToken);
        Assert.Equal(character with { Id = added.Id }, stored);
    }

    // 基礎 HP、SP 上限存在角色身上，存入再讀出不變
    [Fact]
    public async Task Character_RoundTripsBaseMaximums()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = DateTimeOffset.UtcNow;
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var repository = new CharacterRepository(context);
        var added = await repository.AddAsync(TestCharacters.Default(accountId, TestNames.Unique("上限"), 1, 1, now), cancellationToken);

        await repository.UpdateAsync(added with { BaseMaxHealthPoints = 2800, BaseMaxManaPoints = 207 }, cancellationToken);

        await using var readContext = database.CreateDbContext();
        var stored = await new CharacterRepository(readContext).FindByAccountAsync(accountId, cancellationToken);
        Assert.Equal((2800, 207), (stored!.BaseMaxHealthPoints, stored.BaseMaxManaPoints));
    }

    // 每類擴充格數存成 JSON，只存大於 0 的分類，讀回來相同
    [Fact]
    public async Task UpdateAsync_StoresBagExpansions()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = DateTimeOffset.UtcNow;
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var repository = new CharacterRepository(context);
        var added = await repository.AddAsync(TestCharacters.Default(accountId, TestNames.Unique("擴充"), 1, 1, now), cancellationToken);
        var expansions = BagExpansions.None.Add(ItemCategory.Medal, 10).Add(ItemCategory.Weapon, 5);

        await repository.UpdateAsync(added with { BagExpansions = expansions }, cancellationToken);

        await using var readContext = database.CreateDbContext();
        var stored = await new CharacterRepository(readContext).FindByAccountAsync(accountId, cancellationToken);
        Assert.Equal(expansions, stored!.BagExpansions);
        var row = await readContext.Characters.SingleAsync(character => character.Id == added.Id, cancellationToken);
        Assert.Equal("{\"Medal\": 10, \"Weapon\": 5}", row.BagExpansions);
    }

    [Fact]
    public async Task UpdateAsync_RoundTripsAllColumns()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero);
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var added = await new CharacterRepository(setupContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("更新"), 1, 1, now), cancellationToken);
        var changed = added with
        {
            Level = 3,
            Experience = 77,
            NextLevelExperience = 3500,
            Money = 1500,
            Sex = 2,
            Birth = 3,
            JobId = "sorcerer",
            Base = new BaseStats(Strength: 21, Intelligence: 22, Agility: 25, Spirit: 26),
            HealthPoints = 12,
            ManaPoints = 8,
            PlaceId = 7,
            SubPlace = 4,
            LastSettledAt = now.AddMinutes(5),
        };

        await using var updateContext = database.CreateDbContext();
        await new CharacterRepository(updateContext).UpdateAsync(changed, cancellationToken);

        await using var readContext = database.CreateDbContext();
        var stored = await new CharacterRepository(readContext).FindByAccountAsync(accountId, cancellationToken);
        Assert.Equal(changed with { Version = 1 }, stored);
    }

    // 補給、休息的百分比欄位有資料庫預設值（15、20、15、15）：新增時值為 0 也要照實寫入，不能被當成「沒給值」改用預設
    [Fact]
    public async Task Add_ZeroSettingsAreStored()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero);
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var zeros = new AdventureSettings(0, 0, 0, 0, 0);

        await new CharacterRepository(setupContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("零值"), 1, 1, now) with { Settings = zeros }, cancellationToken);

        await using var readContext = database.CreateDbContext();
        Assert.Equal(zeros, (await new CharacterRepository(readContext).FindByAccountAsync(accountId, cancellationToken))!.Settings);
    }

    // 新增帶非預設值；更新含 0 與 -1 兩個邊界、兩種藥水都換過
    [Fact]
    public async Task Settings_RoundTrip()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero);
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var initial = new AdventureSettings(30, 50, -1, 20, 10) { HealthPotionItemId = "test-supply" };
        var added = await new CharacterRepository(setupContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("設定"), 1, 1, now) with { Settings = initial }, cancellationToken);
        Assert.Equal(initial, (await ReadAsync(accountId))!.Settings);

        var magic = new AdventureSettings(0, 0, 100, -1, 100) { ManaPotionItemId = "test-supply" };
        await using (var context = database.CreateDbContext())
        {
            added = await new CharacterRepository(context).UpdateAsync(added with { Settings = magic }, cancellationToken);
        }

        Assert.Equal(magic, (await ReadAsync(accountId))!.Settings);

        async Task<Character?> ReadAsync(long account)
        {
            await using var readContext = database.CreateDbContext();
            return await new CharacterRepository(readContext).FindByAccountAsync(account, cancellationToken);
        }
    }

    // 本輪成長六項與轉生次數：新增與更新後讀回來都相同
    [Fact]
    public async Task RoundGrowthAndRebirthCount_RoundTrip()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero);
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var growth = new RoundGrowth(new BaseStats(448, 90, 179, 178), 8950, 537);
        var added = await new CharacterRepository(setupContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("轉生"), 1, 1, now) with { RoundGrowth = growth, RebirthCount = 2 }, cancellationToken);
        Assert.Equal((growth, 2), Read(await ReadAsync()));

        var updatedGrowth = new RoundGrowth(new BaseStats(1, 2, 3, 4), 5, 6);
        await using (var context = database.CreateDbContext())
        {
            await new CharacterRepository(context).UpdateAsync(added with { RoundGrowth = updatedGrowth, RebirthCount = 3 }, cancellationToken);
        }

        Assert.Equal((updatedGrowth, 3), Read(await ReadAsync()));

        static (RoundGrowth, int) Read(Character? character) => (character!.RoundGrowth, character.RebirthCount);

        async Task<Character?> ReadAsync()
        {
            await using var readContext = database.CreateDbContext();
            return await new CharacterRepository(readContext).FindByAccountAsync(accountId, cancellationToken);
        }
    }

    // 只更新最後一次玩家請求的時刻：其他欄位與版本都不動，同時在改角色的請求不會因此衝突
    [Fact]
    public async Task StoreLastSeenAsync_ChangesOnlyThatMoment()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero).AddTicks(1234560);
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var repository = new CharacterRepository(context);
        var added = await repository.AddAsync(TestCharacters.Default(accountId, TestNames.Unique("最後"), 1, 1, now), cancellationToken);

        await repository.StoreLastSeenAsync(added.Id, now.AddSeconds(90), cancellationToken);

        Assert.Equal(added with { LastSeenAt = now.AddSeconds(90) }, await repository.FindByAccountAsync(accountId, cancellationToken));

        // 較早的時刻晚到：不往回推
        await repository.StoreLastSeenAsync(added.Id, now.AddSeconds(30), cancellationToken);

        Assert.Equal(now.AddSeconds(90), (await repository.FindByAccountAsync(accountId, cancellationToken))!.LastSeenAt);
    }

    // 規格 adventure-catch-up：排程的結算不改最後一次玩家請求的時刻——模擬期間玩家回來了，存檔不會把它改回舊的
    [Fact]
    public async Task UpdateAsync_KeepsALaterLastSeenMoment()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        await using var context = database.CreateDbContext();
        var repository = new CharacterRepository(context);
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero);
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var read = await repository.AddAsync(TestCharacters.Default(accountId, TestNames.Unique("最後"), 1, 1, now), cancellationToken);
        context.ChangeTracker.Clear();
        await repository.StoreLastSeenAsync(read.Id, now.AddSeconds(90), cancellationToken);

        await repository.UpdateAsync(read with { Money = 5 }, cancellationToken);

        var stored = (await repository.FindByAccountAsync(accountId, cancellationToken))!;
        Assert.Equal((5L, now.AddSeconds(90)), (stored.Money, stored.LastSeenAt));
    }

    // 等著第一次進場：建角時存 true、開始後存 false，都要能讀回來
    [Fact]
    public async Task AwaitingFirstEntry_RoundTrip()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero);
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var added = await new CharacterRepository(setupContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("首入"), 1, 1, now) with { AwaitingFirstEntry = true }, cancellationToken);
        Assert.True((await ReadAsync())!.AwaitingFirstEntry);

        await using (var context = database.CreateDbContext())
        {
            await new CharacterRepository(context).UpdateAsync(added.StartAdventure(now.AddSeconds(60)), cancellationToken);
        }

        var started = (await ReadAsync())!;
        Assert.Equal((false, now.AddSeconds(60)), (started.AwaitingFirstEntry, started.LastSettledAt));

        async Task<Character?> ReadAsync()
        {
            await using var readContext = database.CreateDbContext();
            return await new CharacterRepository(readContext).FindByAccountAsync(accountId, cancellationToken);
        }
    }

    // 存下來的等待：住宿（含費用、付不起、倒下）、間隔、空都要能存回去
    [Fact]
    public async Task SavedWait_RoundTrip()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero);
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var character = await new CharacterRepository(setupContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("等待"), 1, 1, now), cancellationToken);
        Assert.Equal(SavedWait.None, (await ReadAsync())!.SavedWait);

        // 扣經驗與倒下給不同值，兩欄對調也看得出來
        var penalised = new SavedWait("rest", 10, 35, true, false);
        await UpdateAsync(penalised);
        Assert.Equal(penalised, (await ReadAsync())!.SavedWait);

        var defeated = new SavedWait("rest", 20, 0, false, true);
        await UpdateAsync(defeated);
        Assert.Equal(defeated, (await ReadAsync())!.SavedWait);

        var interval = new SavedWait("interval", 4.5, null, null, null);
        await UpdateAsync(interval);
        Assert.Equal(interval, (await ReadAsync())!.SavedWait);

        await UpdateAsync(SavedWait.None);
        Assert.Equal(SavedWait.None, (await ReadAsync())!.SavedWait);

        async Task UpdateAsync(SavedWait wait)
        {
            await using var context = database.CreateDbContext();
            character = await new CharacterRepository(context).UpdateAsync(character with { SavedWait = wait }, cancellationToken);
        }

        async Task<Character?> ReadAsync()
        {
            await using var readContext = database.CreateDbContext();
            return await new CharacterRepository(readContext).FindByAccountAsync(accountId, cancellationToken);
        }
    }

    // 沒有子地區的地區（20 黑曜神廟）存 NULL；移動到有子地區的地區後再寫回數值
    [Fact]
    public async Task Repository_RoundTripsPlace()
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var now = new DateTimeOffset(2026, 3, 4, 5, 6, 7, TimeSpan.Zero);
        await using var setupContext = database.CreateDbContext();
        var accountId = await new AccountRepository(setupContext).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, cancellationToken);
        var added = await new CharacterRepository(setupContext).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("地區"), placeId: 20, subPlace: null, now), cancellationToken);

        await using var firstRead = database.CreateDbContext();
        var stored = (await new CharacterRepository(firstRead).FindByAccountAsync(accountId, cancellationToken))!;
        Assert.Equal((20, (int?)null), (stored.PlaceId, stored.SubPlace));

        await using var updateContext = database.CreateDbContext();
        await new CharacterRepository(updateContext).UpdateAsync(added with { PlaceId = 3, SubPlace = 2 }, cancellationToken);

        await using var secondRead = database.CreateDbContext();
        var moved = (await new CharacterRepository(secondRead).FindByAccountAsync(accountId, cancellationToken))!;
        Assert.Equal((3, (int?)2), (moved.PlaceId, moved.SubPlace));
    }
}
