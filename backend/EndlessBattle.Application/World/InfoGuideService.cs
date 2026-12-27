using EndlessBattle.Application.Content;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Jobs;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Rest;
using EndlessBattle.Domain.World;

namespace EndlessBattle.Application.World;

// ProficiencyLevelTotals 是熟練度各級的累積點數；職業之間的需求不同時 null
public sealed record InfoGuideView(
    IReadOnlyList<AreaDefinition> Areas,
    int InnSeconds,
    IReadOnlyList<InfoInnRoomView> InnRooms,
    IReadOnlyList<MercenaryDefinition> Mercenaries,
    IReadOnlyList<long>? ProficiencyLevelTotals);

public sealed record InfoInnRoomView(InnRoom Room, long PricePerLevel);

// 資訊頁機制分頁裡會隨遊戲內容變的數字，不用登入
public sealed class InfoGuideService(IGameContent content)
{
    public InfoGuideView Get() => new(
        InfoWorld.PublicAreas(content),
        content.Inn.Seconds,
        [.. content.Inn.Rooms.Select(room => new InfoInnRoomView(room, Inn.Price(content.Inn, room, level: 1)))],
        content.AllMercenaries,
        ProficiencyLevelTotals());

    private List<long>? ProficiencyLevelTotals()
    {
        var costs = content.AllJobs[0].ProficiencyLevelCosts;
        return content.AllJobs.All(job => job.ProficiencyLevelCosts.SequenceEqual(costs))
            ? [.. costs.Select((_, index) => ProficiencyLevel.Total([.. costs.Take(index + 1)]))]
            : null;
    }
}
