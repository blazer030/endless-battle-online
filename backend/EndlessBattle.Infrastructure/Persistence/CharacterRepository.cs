using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Domain;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using Microsoft.EntityFrameworkCore;
using CharacterRow = EndlessBattle.Infrastructure.Persistence.Models.Character;

namespace EndlessBattle.Infrastructure.Persistence;

// 在 scaffold 產生的資料列（CharacterRow）與 Domain 的 Character 之間轉換
public sealed class CharacterRepository(EndlessBattleDbContext context) : ICharacterRepository
{
    public async Task<Character?> FindByAccountAsync(long accountId, CancellationToken cancellationToken)
    {
        var row = await context.Characters.AsNoTracking()
            .SingleOrDefaultAsync(character => character.AccountId == accountId, cancellationToken);
        return row is null ? null : ToDomain(row);
    }

    public async Task<IReadOnlyList<Character>> ListAdventuringAsync(DateTimeOffset settledAt, CancellationToken cancellationToken)
    {
        var rows = await context.Characters.AsNoTracking()
            .Where(character => !character.AwaitingFirstEntry && character.LastSettledAt <= settledAt.UtcDateTime)
            .OrderBy(character => character.Id)
            .ToListAsync(cancellationToken);
        return rows.Select(ToDomain).ToList();
    }

    public async Task<Character> AddAsync(Character character, CancellationToken cancellationToken)
    {
        var row = new CharacterRow
        {
            AccountId = character.AccountId,
            Name = character.Name,
            Version = character.Version,
            CreatedAt = character.LastSettledAt.UtcDateTime,
        };
        CopyState(character, row);
        context.Characters.Add(row);
        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException exception) when (MySqlErrors.IsDuplicateKey(exception))
        {
            throw MySqlErrors.IsDuplicateKey(exception, "uk_characters_account_id")
                ? new ConflictException("此帳號已有角色", [ErrorCodes.AccountHasCharacter], exception)
                : MySqlErrors.IsDuplicateKey(exception, "uk_characters_name")
                    ? new ConflictException("角色名稱已被使用", [ErrorCodes.CharacterNameTaken], exception)
                    : new ConflictException("角色資料重複", [ErrorCodes.ConcurrentUpdate], exception);
        }

        return ToDomain(row);
    }

    public async Task<Character> UpdateAsync(Character character, CancellationToken cancellationToken)
    {
        var row = await context.Characters.SingleOrDefaultAsync(existing => existing.Id == character.Id, cancellationToken)
            ?? throw new NotFoundException("找不到角色", ErrorCodes.CharacterNotFound);

        // 以呼叫端拿到的版本作為比對基準：UPDATE ... WHERE version = character.Version
        context.Entry(row).Property(existing => existing.Version).OriginalValue = character.Version;
        var lastSeenAt = row.LastSeenAt;
        CopyState(character, row);
        row.LastSeenAt = lastSeenAt > row.LastSeenAt ? lastSeenAt : row.LastSeenAt;
        row.Version = character.Version + 1;
        try
        {
            await context.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateConcurrencyException exception)
        {
            throw new ConflictException("角色資料已被其他請求更新，請重新整理", [ErrorCodes.ConcurrentUpdate], exception);
        }

        return ToDomain(row);
    }

    public Task StoreLastSeenAsync(long characterId, DateTimeOffset lastSeenAt, CancellationToken cancellationToken) =>
        context.Characters
            .Where(character => character.Id == characterId && character.LastSeenAt < lastSeenAt.UtcDateTime)
            .ExecuteUpdateAsync(update => update.SetProperty(character => character.LastSeenAt, lastSeenAt.UtcDateTime), cancellationToken);

    public Task StoreLastSeenByAccountAsync(
        long accountId, DateTimeOffset lastSeenAt, DateTimeOffset earliest, DateTimeOffset latest, CancellationToken cancellationToken) =>
        context.Characters
            .Where(character => character.AccountId == accountId && character.LastSeenAt >= earliest.UtcDateTime && character.LastSeenAt <= latest.UtcDateTime)
            .ExecuteUpdateAsync(update => update.SetProperty(character => character.LastSeenAt, lastSeenAt.UtcDateTime), cancellationToken);

    // 新增與更新共用；scaffold 的欄位帶有資料庫預設值，值為 0 時 EF 會在 INSERT 略過該欄位改用預設值
    private static void CopyState(Character character, CharacterRow row)
    {
        row.Level = character.Level;
        row.Exp = character.Experience;
        row.NextExp = character.NextLevelExperience;
        row.Money = character.Money;
        row.Sex = (sbyte)character.Sex;
        row.Birth = (sbyte)character.Birth;
        row.JobId = character.JobId;
        row.BaseStr = character.Base.Strength;
        row.BaseSmart = character.Base.Intelligence;
        row.BaseAgi = character.Base.Agility;
        row.BaseSpirit = character.Base.Spirit;
        row.Hp = character.HealthPoints;
        row.Sp = character.ManaPoints;
        row.MaxHp = character.BaseMaxHealthPoints;
        row.MaxSp = character.BaseMaxManaPoints;
        row.CurrentPlaceId = character.PlaceId;
        row.CurrentSubPlace = (sbyte?)character.SubPlace;
        row.LastSettledAt = character.LastSettledAt.UtcDateTime;
        row.LastSeenAt = character.LastSeenAt.UtcDateTime;
        row.BagExpansions = BagExpansionsJson.Serialize(character.BagExpansions);
        var settings = character.Settings;
        row.PotionHpPercent = (sbyte)settings.PotionHealthPointsPercent;
        row.PotionSpPercent = (sbyte)settings.PotionManaPointsPercent;
        row.HealthPotionItemId = settings.HealthPotionItemId;
        row.ManaPotionItemId = settings.ManaPotionItemId;
        row.RestHpPercent = (sbyte)settings.RestHealthPointsPercent;
        row.RestSpPercent = (sbyte)settings.RestManaPointsPercent;
        row.EscapeHpPercent = (sbyte)settings.EscapeHealthPointsPercent;
        var wait = character.SavedWait;
        row.AdventureWaitKind = wait.Kind;
        row.AdventureWaitSeconds = wait.WaitSeconds;
        row.AdventureWaitRestCost = wait.RestCost;
        row.AdventureWaitExperiencePenalty = wait.ExperiencePenalty;
        row.AdventureWaitDefeated = wait.Defeated;
        row.AwaitingFirstEntry = character.AwaitingFirstEntry;
        var growth = character.RoundGrowth;
        row.GrowthStrength = growth.Stats.Strength;
        row.GrowthIntelligence = growth.Stats.Intelligence;
        row.GrowthAgility = growth.Stats.Agility;
        row.GrowthSpirit = growth.Stats.Spirit;
        row.GrowthMaxHp = growth.MaxHealthPoints;
        row.GrowthMaxSp = growth.MaxManaPoints;
        row.RebirthCount = character.RebirthCount;
    }

    private static Character ToDomain(CharacterRow row) => new(
        Id: row.Id,
        AccountId: row.AccountId,
        Name: row.Name,
        Level: row.Level,
        Experience: row.Exp,
        NextLevelExperience: row.NextExp,
        Money: row.Money,
        Sex: row.Sex,
        Birth: row.Birth,
        JobId: row.JobId,
        Base: new BaseStats(row.BaseStr, row.BaseSmart, row.BaseAgi, row.BaseSpirit),
        HealthPoints: row.Hp,
        ManaPoints: row.Sp,
        BaseMaxHealthPoints: row.MaxHp,
        BaseMaxManaPoints: row.MaxSp,
        PlaceId: row.CurrentPlaceId,
        SubPlace: row.CurrentSubPlace,
        LastSettledAt: ToUtc(row.LastSettledAt),
        LastSeenAt: ToUtc(row.LastSeenAt),
        BagExpansions: BagExpansionsJson.Deserialize(row.BagExpansions),
        Version: row.Version)
    {
        // attack_preference 欄位保留但不再讀寫：攻擊方式由職業決定
        Settings = new AdventureSettings(
            row.PotionHpPercent,
            row.PotionSpPercent,
            row.RestHpPercent,
            row.RestSpPercent,
            row.EscapeHpPercent)
        {
            HealthPotionItemId = row.HealthPotionItemId,
            ManaPotionItemId = row.ManaPotionItemId,
        },
        SavedWait = new SavedWait(
            row.AdventureWaitKind,
            row.AdventureWaitSeconds,
            row.AdventureWaitRestCost,
            row.AdventureWaitExperiencePenalty,
            row.AdventureWaitDefeated),
        AwaitingFirstEntry = row.AwaitingFirstEntry,
        RoundGrowth = new RoundGrowth(
            new BaseStats(row.GrowthStrength, row.GrowthIntelligence, row.GrowthAgility, row.GrowthSpirit),
            row.GrowthMaxHp,
            row.GrowthMaxSp),
        RebirthCount = row.RebirthCount,
    };

    private static DateTimeOffset ToUtc(DateTime value) => new(DateTime.SpecifyKind(value, DateTimeKind.Utc));
}
