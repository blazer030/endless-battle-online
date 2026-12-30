using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Errors;
using EndlessBattle.Application.Characters;
using EndlessBattle.Application.Common;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Missions;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Missions;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Api.Endpoints;

public static class MissionEndpoints
{
    // 全域怪物（placeId 0）沒有對應的地區
    private const string AnyPlaceName = "各地";

    public static IEndpointRouteBuilder MapMissionEndpoints(this IEndpointRouteBuilder app)
    {
        var missions = app.MapGroup("/api/missions").WithTags("Missions").RequireAuthorization();

        missions.MapGet("/", async (ClaimsPrincipal user, MissionService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.GetBoardAsync(user.GetAccountId(), cancellationToken), content)));

        missions.MapPost("/accept", async (
            MissionRequest request, ClaimsPrincipal user, MissionService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.AcceptAsync(user.GetAccountId(), RequireMissionId(request), cancellationToken), content)));

        missions.MapPost("/abandon", async (
            MissionRequest request, ClaimsPrincipal user, MissionService service, IGameContent content, CancellationToken cancellationToken) =>
            TypedResults.Ok(ToResponse(await service.AbandonAsync(user.GetAccountId(), RequireMissionId(request), cancellationToken), content)));

        missions.MapPost("/complete", async (
            MissionRequest request, ClaimsPrincipal user, MissionService service, CharacterService characters, IGameContent content,
            CancellationToken cancellationToken) =>
        {
            var completion = await service.CompleteAsync(user.GetAccountId(), RequireMissionId(request), cancellationToken);
            var profile = await characters.GetAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(new MissionCompleteResponse(
                ToResponse(completion.Board, content),
                CharacterEndpoints.ToResponse(profile.Character, profile.JobProficiency, profile.Equipment, content),
                completion.CompletionMessage,
                completion.Experience,
                completion.Money,
                completion.Items.Select(item => ToResponse(item, content)).ToList(),
                completion.Skill is { } skill ? ToResponse(skill, content) : null,
                completion.SkillGranted,
                completion.LevelsGained,
                completion.Pet is { } pet ? ToResponse(pet, content) : null,
                LevelUpReportResponse.From(completion.LevelUp)));
        });

        return app;
    }

    private static string RequireMissionId(MissionRequest request) =>
        string.IsNullOrWhiteSpace(request.MissionId) ? throw RequestErrors.Invalid("缺少任務 id") : request.MissionId;

    public static MissionBoardResponse ToResponse(MissionBoardView board, IGameContent content)
    {
        List<MissionResponse> Map(IReadOnlyList<MissionEntry> entries) =>
            entries.Select(entry => ToResponse(entry, board, content)).ToList();
        return new MissionBoardResponse(
            Map(board.Available), Map(board.Active), Map(board.Completed), MissionRules.MaxActive, board.NextDailyReset, board.FirstDailyLevel);
    }

    // 只有手邊的委託，給冒險的結算回應
    internal static IReadOnlyList<ActiveMissionResponse> ToActiveResponse(MissionBoardView board, IGameContent content) =>
        board.Active.Select(entry =>
        {
            var full = ToResponse(entry, board, content);
            return new ActiveMissionResponse(
                full.Id,
                full.Title,
                full.Daily,
                full.Kills.Select(kill => new ActiveMissionKillResponse(kill.MonsterId, kill.MonsterName, kill.Count, kill.Progress)).ToList(),
                full.Deliver.Select(item => new ActiveMissionDeliverResponse(item.ItemId, item.Name, item.Quantity, item.Owned)).ToList(),
                full.DeliverPet is { } pet ? new MissionPetResponse(pet.MonsterId, pet.Name, pet.Carried, pet.Locked) : null,
                full.RequiredSkill is { } skill ? new ActiveMissionRequiredSkillResponse(skill.SkillId, skill.Name, skill.Level, skill.Met) : null,
                full.Ready,
                full.ExpiresAt);
        }).ToList();

    private static MissionResponse ToResponse(MissionEntry entry, MissionBoardView board, IGameContent content)
    {
        var owned = board.Owned;
        var carriedPetMonsterId = board.CarriedPetMonsterId;
        var mission = entry.Definition;
        var objective = entry.Objective;
        var requirements = mission.Requirements;
        var reward = objective.Reward;
        return new MissionResponse(
            mission.Id,
            mission.Giver,
            mission.Title,
            mission.Description,
            mission.Level,
            mission.PlaceId,
            mission.PlaceId is { } placeId ? content.GetPlace(placeId).Name : null,
            mission.Daily,
            objective.Kills.Select((kill, index) => ToResponse(kill, mission.PlaceId, entry.Record?.ProgressOf(index) ?? 0, content)).ToList(),
            objective.Deliver
                .Select(item =>
                {
                    var definition = content.GetItem(item.ItemId);
                    return new MissionDeliverResponse(item.ItemId, definition.Name, item.Quantity, owned.GetValueOrDefault(item.ItemId), definition.Category,
                        ItemSourcesResponse.From(board.Sources.GetValueOrDefault(item.ItemId, ItemSources.None)));
                })
                .ToList(),
            new MissionRequirementsResponse(
                requirements.JobId,
                requirements.Sex,
                requirements.Birth,
                requirements.PrerequisiteId,
                requirements.PrerequisiteId is { } prerequisiteId ? content.GetMission(prerequisiteId).Title : null,
                requirements.JobId is { } jobId ? content.GetJob(jobId).Name : null,
                OptionName(CharacterOptions.Sexes, requirements.Sex),
                OptionName(CharacterOptions.Births, requirements.Birth)),
            new MissionRewardResponse(
                objective.Experience,
                reward.Money,
                reward.Items.Select(item => ToResponse(item, content)).ToList(),
                reward.Skill is { } skill ? ToResponse(skill, content) : null,
                reward.Pet is { } pet ? ToResponse(pet, content) : null),
            entry.Ready,
            entry.ExpiresAt,
            objective.DeliverPet is { } species
                ? new MissionDeliverPetResponse(
                    species,
                    content.GetMonster(species).Name,
                    species == carriedPetMonsterId,
                    species == carriedPetMonsterId && board.CarriedPetLocked,
                    board.EggPlaces.GetValueOrDefault(species, []).Select(place => new EggPlaceResponse(place.Id, place.Name)).ToList())
                : null,
            mission.RequiredSkill is { } required
                ? new MissionRequiredSkillResponse(
                    required.SkillId,
                    content.GetSkill(required.SkillId).Name,
                    required.Level,
                    MissionRules.HasRequiredSkill(mission, board.Learned),
                    board.Learned.FirstOrDefault(known => known.SkillId == required.SkillId)?.Level)
                : null,
            entry.Record?.State == MissionState.Completed && mission.CompletionMessage != "" ? mission.CompletionMessage : null);
    }

    private static MissionRewardItemResponse ToResponse(ItemQuantity item, IGameContent content)
    {
        var definition = content.GetItem(item.ItemId);
        return new(item.ItemId, definition.Name, item.Quantity, definition.Category);
    }

    private static string? OptionName(IReadOnlyList<CharacterOption> options, int? id) =>
        id is { } value ? options.FirstOrDefault(option => option.Id == value)?.Name : null;

    private static MissionRewardSkillResponse ToResponse(SkillReward skill, IGameContent content) =>
        new(skill.SkillId, content.GetSkill(skill.SkillId).Name, skill.Level);

    private static MissionRewardPetResponse ToResponse(PetReward pet, IGameContent content) =>
        new(pet.MonsterId, content.GetMonster(pet.MonsterId).Name, pet.Level);

    private static MissionKillResponse ToResponse(KillTarget kill, int? missionPlaceId, int progress, IGameContent content)
    {
        var monster = content.GetMonster(kill.MonsterId);
        var placeId = KillPlace.Of(content.AllEncounters, monster.Id, missionPlaceId);
        var placeName = placeId == MonsterPool.GlobalPlaceId ? AnyPlaceName : content.GetPlace(placeId).Name;
        return new MissionKillResponse(monster.Id, monster.Name, placeId, placeName, kill.Count, progress);
    }
}
