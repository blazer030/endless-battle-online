using EndlessBattle.Domain.Pets;
using EndlessBattle.Infrastructure.Persistence;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

public class PetRepositoryTests(MySqlDatabaseFixture database)
{
    private static CancellationToken CancellationToken => TestContext.Current.CancellationToken;

    private async Task<long> CreateCharacterAsync()
    {
        var now = DateTimeOffset.UtcNow;
        await using var context = database.CreateDbContext();
        var accountId = await new AccountRepository(context).AddAsync(ApiClientExtensions.NewUsername(), "hash", now, CancellationToken);
        var character = await new CharacterRepository(context).AddAsync(
            TestCharacters.Default(accountId, TestNames.Unique("寵物"), 1, 1, now), CancellationToken);
        return character.Id;
    }

    // 寵物的等級與打贏場數存進資料庫、讀得回來（設計「資料表：加等級與打贏場數」）
    [Fact]
    public async Task Level_and_wins_round_trip()
    {
        var characterId = await CreateCharacterAsync();
        var now = new DateTimeOffset(2026, 12, 14, 0, 0, 0, TimeSpan.Zero);
        var pet = new Pet(0, "monster-1", "小白", PetPersonality.Cold, Satiety: 80, Intimacy: 30, Carried: false, now, now)
        {
            Level = 7,
            IntimacyWins = 12,
        };

        long id;
        await using (var context = database.CreateDbContext())
        {
            id = await new PetRepository(context).AddAsync(characterId, pet, CancellationToken);
        }

        await using (var context = database.CreateDbContext())
        {
            var saved = Assert.Single(await new PetRepository(context).ListAsync(characterId, CancellationToken));
            Assert.Equal((id, 7, 12), (saved.Id, saved.Level, saved.IntimacyWins));
        }
    }

    // 寵物的經驗與四項果實點數存進資料庫、讀得回來（design「資料表加欄位，不動現有資料以外的東西」）
    [Fact]
    public async Task Saves_and_loads_growth_values()
    {
        var characterId = await CreateCharacterAsync();
        var now = new DateTimeOffset(2026, 12, 21, 0, 0, 0, TimeSpan.Zero);
        var pet = new Pet(0, "monster-1", "小風", PetPersonality.Aggressive, Satiety: 50, Intimacy: 60, Carried: false, now, now)
        {
            Level = 8,
            Experience = 300,
            FruitPoints = new PetBonusPoints(PhysicalDamage: 12, MagicDamage: 40, HealthPoints: 99, Entry: 100),
        };

        await using (var context = database.CreateDbContext())
        {
            await new PetRepository(context).AddAsync(characterId, pet, CancellationToken);
        }

        await using (var context = database.CreateDbContext())
        {
            var saved = Assert.Single(await new PetRepository(context).ListAsync(characterId, CancellationToken));
            Assert.Equal((300, new PetBonusPoints(12, 40, 99, 100)), (saved.Experience, saved.FruitPoints));
        }
    }
}
