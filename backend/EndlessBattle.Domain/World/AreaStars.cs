namespace EndlessBattle.Domain.World;

// 角色在一個大區的星數：Unlocked 解放到幾星、Selected 目前選幾星；
// LiberationProgress 是下一顆星的解放任務各擊殺目標的進度，依目標順序，比目標少的當 0
public sealed record AreaStars(string AreaId, int Unlocked, int Selected, IReadOnlyList<int> LiberationProgress)
{
    // 存著的原值；沒有紀錄時是 1 星、進度空。要寫回去的從這裡改，內容暫時減少星數才不會蓋掉解放過的
    public static AreaStars Stored(string areaId, IReadOnlyList<AreaStars> stored) =>
        stored.FirstOrDefault(stars => stars.AreaId == areaId) ?? new AreaStars(areaId, 1, 1, []);

    // 遊戲用的值：上限不超過大區的星數、目前不超過上限
    public static AreaStars Of(AreaDefinition area, IReadOnlyList<AreaStars> stored)
    {
        var stars = Stored(area.Id, stored);
        var unlocked = Math.Clamp(stars.Unlocked, 1, area.Stars.Count);
        return stars with { Unlocked = unlocked, Selected = Math.Clamp(stars.Selected, 1, unlocked) };
    }

    // 下一顆星的解放任務；全部解放時 null
    public LiberationMission? NextLiberation(AreaDefinition area) => Unlocked < area.Stars.Count ? area.Stars[Unlocked].Liberation : null;

    // 解放下一顆星：上限加一、下一份任務從零開始；目前選的星數不變
    public AreaStars LiberateNext() => this with { Unlocked = Unlocked + 1, LiberationProgress = [] };

    public int ProgressOf(int targetIndex) => targetIndex < LiberationProgress.Count ? LiberationProgress[targetIndex] : 0;

    // 能不能把這個大區改成 stars 星；可以時是空的。area 為 null 表示沒有這個大區
    public static IReadOnlyList<string> SelectionRefusals(AreaDefinition? area, IReadOnlyList<AreaStars> stored, int stars)
    {
        if (area is null)
        {
            return [ErrorCodes.AreaUnknown];
        }

        if (stars < 1 || stars > area.Stars.Count)
        {
            return [ErrorCodes.StarsOutOfRange];
        }

        return stars > Of(area, stored).Unlocked ? [ErrorCodes.StarsNotLiberated] : [];
    }
}
