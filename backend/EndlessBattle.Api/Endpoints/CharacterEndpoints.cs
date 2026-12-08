using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Items;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Api.Endpoints;

public static class CharacterEndpoints
{
    public static IEndpointRouteBuilder MapCharacterEndpoints(this IEndpointRouteBuilder app)
    {
        var characters = app.MapGroup("/api/characters").WithTags("Characters").RequireAuthorization();

        characters.MapPost("/", async (CreateCharacterRequest request, ClaimsPrincipal user, CharacterService service, IGameContent content, CancellationToken cancellationToken) =>
        {
            var character = await service.CreateAsync(user.GetAccountId(), ToCommand(request), cancellationToken);
            return TypedResults.Created("/api/characters/me", ToResponse(character, [], EquipmentBonus.Zero, content));
        });

        characters.MapGet("/me", async (ClaimsPrincipal user, CharacterService service, IGameContent content, CancellationToken cancellationToken) =>
        {
            var profile = await service.GetAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(ToResponse(profile.Character, profile.JobProficiency, profile.Equipment, content));
        });

        characters.MapGet("/me/stat-breakdown", async (ClaimsPrincipal user, CharacterService service, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.GetStatBreakdownAsync(user.GetAccountId(), cancellationToken))));

        characters.MapGet("/me/buffs", async (ClaimsPrincipal user, CharacterService service, CancellationToken cancellationToken) =>
        {
            var buffs = await service.ListBuffsAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(buffs.Select(ToResponse).ToList());
        });

        characters.MapPut("/me/settings", async (AdventureSettingsRequest request, ClaimsPrincipal user, CharacterService service, IGameContent content, CancellationToken cancellationToken) =>
        {
            if (request is not
                {
                    PotionHealthPointsPercent: { } potionHealthPoints, PotionManaPointsPercent: { } potionManaPoints, RestHealthPointsPercent: { } restHealthPoints, RestManaPointsPercent: { } restManaPoints,
                    EscapeHealthPointsPercent: { } escapeHealthPoints,
                })
            {
                throw RequestErrors.Invalid("設定資料不完整");
            }

            var settings = new AdventureSettings(potionHealthPoints, potionManaPoints, restHealthPoints, restManaPoints, escapeHealthPoints);
            var profile = await service.UpdateSettingsAsync(user.GetAccountId(), settings, cancellationToken);
            return TypedResults.Ok(ToResponse(profile.Character, profile.JobProficiency, profile.Equipment, content));
        });

        return app;
    }

    // 只檢查欄位是否齊全；數值範圍由 Domain 的 CharacterFactory 驗證
    private static CreateCharacterCommand ToCommand(CreateCharacterRequest request)
    {
        if (request.Name is null
            || request.Sex is not { } sex
            || request.Element is not { } element
            || request.Birth is not { } birth
            || request.JobId is null)
        {
            throw RequestErrors.Invalid("創角資料不完整");
        }

        return new CreateCharacterCommand(request.Name, sex, element, birth, request.JobId);
    }

    // Stats 是補正後的值（裸點＋有效裝備，再套職業補正與已達到的等級獎勵），BaseStats 是裸點；equipment 只含有效的裝備
    public static CharacterResponse ToResponse(
        Character character, IReadOnlyList<JobProficiency> jobProficiency, EquipmentBonus equipment, IGameContent content)
    {
        var bare = character.Base;
        var job = content.GetJob(character.JobId);
        var levelBonuses = ReachedLevelBonuses.Of(jobProficiency, content.GetJob);
        var derived = DerivedStats.From(character, job, levelBonuses, equipment);
        var vitals = CombatBridge.ToCombatant(character, job, levelBonuses, equipment);
        var place = content.GetPlace(character.PlaceId);
        return new CharacterResponse(
            character.Name,
            character.Level,
            character.Experience,
            character.NextLevelExperience,
            character.Money,
            vitals.HealthPoints,
            vitals.ManaPoints,
            character.Sex,
            character.Element,
            character.Birth,
            character.JobId,
            job.Name,
            new StatsResponse(
                derived.Stats.Strength, derived.Stats.Intelligence, derived.Stats.Agility, derived.Stats.Spirit,
                derived.PhysicalDamage?.Maximum ?? 0, derived.MagicDamage?.Maximum ?? 0, derived.PhysicalArmor, derived.MagicArmor,
                derived.Ratings.Hit, derived.Ratings.Evasion, derived.Ratings.PhysicalCritical, derived.Ratings.MagicCritical,
                derived.Ratings.PhysicalCriticalResistance, derived.Ratings.MagicCriticalResistance, derived.Ratings.MagicResistance,
                derived.Ratings.StatusResistance, derived.MaxHealthPoints, derived.MaxManaPoints, derived.PhysicalCriticalDamage, derived.MagicCriticalDamage),
            new BaseStatsResponse(bare.Strength, bare.Intelligence, bare.Agility, bare.Spirit),
            character.BaseMaxHealthPoints,
            character.BaseMaxManaPoints,
            place.Id,
            place.Name,
            character.SubPlace,
            place.SubPlaces.FirstOrDefault(subPlace => subPlace.Index == character.SubPlace)?.Name,
            content.GetArea(place.AreaId).Name,
            // 超過合計的舊存檔讀成合計（規格 job-proficiency-levels）
            jobProficiency.Select(row => new JobProficiencyResponse(
                row.JobId, ProficiencyLevel.Of(row.Proficiency, content.GetJob(row.JobId).ProficiencyLevelCosts).Points, row.SkillPoints)).ToList(),
            new AdventureSettingsResponse(
                character.Settings.PotionHealthPointsPercent,
                character.Settings.PotionManaPointsPercent,
                character.Settings.RestHealthPointsPercent,
                character.Settings.RestManaPointsPercent,
                character.Settings.EscapeHealthPointsPercent));
    }

    private static StatBreakdownResponse ToResponse(StatBreakdown breakdown) => new(
        breakdown.Values.Select(value => new StatBreakdownValueResponse(
            value.Target, value.Terms.Select(ToResponse).ToList(), value.Base, value.Equipment,
            value.JobFlat, value.ProficiencyFlat, value.Subtotal, value.JobPercent, value.ProficiencyPercent, value.Value, value.Floored)).ToList(),
        ToResponse(breakdown.PhysicalDamage),
        ToResponse(breakdown.MagicDamage));

    private static DamageBreakdownResponse? ToResponse(DamageBreakdown? damage) => damage is null
        ? null
        : new DamageBreakdownResponse(
            damage.Terms.Select(ToResponse).ToList(),
            damage.BaseDamage, damage.Multiplier, damage.EquipmentAttack, damage.Maximum, damage.Stability, damage.Minimum);

    private static DamageTermResponse ToResponse(DamageTerm term) => new(BaseStatCode.Of(term.Stat), term.Value, term.Weight, term.Product);

    public static BuffResponse ToResponse(BuffView buff) =>
        new(buff.Kind, buff.Multiplier, buff.StartsAt, buff.EndsAt, buff.ItemId, buff.ItemName);
}
