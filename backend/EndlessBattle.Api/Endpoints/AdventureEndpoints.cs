using System.Security.Claims;
using EndlessBattle.Api.Auth;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Content;
using EndlessBattle.Application.Missions;
using EndlessBattle.Application.World;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Api.Endpoints;

public static class AdventureEndpoints
{
    public static IEndpointRouteBuilder MapAdventureEndpoints(this IEndpointRouteBuilder app)
    {
        var adventure = app.MapGroup("/api/adventure").WithTags("Adventure").RequireAuthorization();

        adventure.MapPost("/advance", async (
            ClaimsPrincipal user, AdventureService service, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content,
            CancellationToken cancellationToken) =>
        {
            var result = await service.AdvanceAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(ToResponse(
                result,
                await areaStars.ReadAsync(result.Character, cancellationToken),
                await activeMissions.ReadAsync(result.Character, cancellationToken),
                content));
        });

        // 進冒險頁、回到前景時打：只結算沒在看的時間、不開遭遇，一次最多補一段，另外回離開期間報告
        adventure.MapPost("/offline", async (
            ClaimsPrincipal user, AdventureService service, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content,
            CancellationToken cancellationToken) =>
        {
            var result = await service.EnterAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(ToOfflineResponse(
                result,
                await areaStars.ReadAsync(result.Character, cancellationToken),
                await activeMissions.ReadAsync(result.Character, cancellationToken),
                content));
        });

        // 打開遊戲、離開很久回來時打：同 offline，但不會替還沒進過冒險頁的角色開始冒險
        adventure.MapPost("/catch-up", async (
            ClaimsPrincipal user, AdventureService service, CurrentAreaStarsReader areaStars, ActiveMissionsReader activeMissions, IGameContent content,
            CancellationToken cancellationToken) =>
        {
            var result = await service.CatchUpAsync(user.GetAccountId(), cancellationToken);
            return TypedResults.Ok(ToOfflineResponse(
                result,
                await areaStars.ReadAsync(result.Character, cancellationToken),
                await activeMissions.ReadAsync(result.Character, cancellationToken),
                content));
        });

        // 冒險設定可以選的藥水：只讀，不結算
        adventure.MapGet("/potions", async (ClaimsPrincipal user, PotionListService service, CancellationToken cancellationToken) =>
            TypedResults.Ok(AdventurePotionsResponse.From(await service.ListAsync(user.GetAccountId(), cancellationToken))));

        // 模擬戰鬥（debug 用）：和指定的怪物打一場，什麼都不存
        adventure.MapPost("/simulations", async (
            ClaimsPrincipal user, BattleSimulationRequest request, BattleSimulationService service, CancellationToken cancellationToken) =>
            TypedResults.Ok(BattleSimulationResponse.From(
                await service.SimulateAsync(user.GetAccountId(), request.PlaceId, request.SubPlace, request.MonsterId, cancellationToken))));

        return app;
    }

    // 結算加上離開期間報告：進冒險頁與使用先結算的道具共用
    internal static AdventureOfflineResponse ToOfflineResponse(
        AdvanceResult result, CurrentAreaStars areaStars, MissionBoardView missions, IGameContent content)
    {
        var advance = ToResponse(result, areaStars, missions, content);
        return new AdventureOfflineResponse(
            advance.Events,
            advance.Summary,
            advance.EventsCoverAll,
            advance.Character,
            advance.Mercenary,
            advance.WaitSecondsLeft,
            advance.WaitEvent,
            OfflineReportResponse.From(result.Offline, result.CaughtUp),
            advance.LevelUp,
            advance.AreaStars,
            advance.ActiveMissions);
    }

    private static AdvanceResponse ToResponse(
        AdvanceResult result, CurrentAreaStars areaStars, MissionBoardView missions, IGameContent content) => new(
        result.Events.Select(BattleEventResponse.From).ToList(),
        AdvanceSummaryResponse.From(result.Summary),
        result.EventsCoverAll,
        CharacterEndpoints.ToResponse(result.Character, result.JobProficiency, result.Equipment, content),
        result.Mercenary is null ? null : ToResponse(result.Mercenary, content),
        result.WaitSecondsLeft,
        result.WaitEvent is null ? null : BattleEventResponse.From(result.WaitEvent),
        LevelUpReportResponse.From(result.LevelUp),
        CurrentAreaStarsResponse.From(areaStars),
        MissionEndpoints.ToActiveResponse(missions, content));

    // 內容檔移除的怪物以 id 代替名字
    private static MercenaryReportResponse ToResponse(MercenaryReport report, IGameContent content) => new(
        report.Name,
        report.Fights,
        report.Wins,
        report.Experience,
        report.Money,
        report.LevelsGained,
        report.Remaining,
        report.Dismissed,
        report.Recent.Select(fight => new MercenaryFightResponse(
            fight.At,
            fight.MonsterId,
            content.AllMonsters.FirstOrDefault(monster => monster.Id == fight.MonsterId)?.Name ?? fight.MonsterId,
            fight.Result == MercenaryFightResult.Won,
            fight.Experience,
            fight.Money)).ToList());
}
