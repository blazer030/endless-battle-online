using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

public class MissionTableTests
{
    private static readonly JsonGameContent Content =
        JsonGameContent.Load(Path.Combine(BackendPaths.BackendDirectory, "content"));

    // 規格 bag-capacity「Mission reward」：原本給背包擴充券的兩個任務和其他任務一起移出，沒有任務給舊背包
    [Fact]
    public void MissionTable_NoMissionRewardsAnEarlierBag()
    {
        string[] earlierBags = ["item-455", "item-456", "item-533", "item-542", "item-1332"];

        Assert.DoesNotContain(Content.AllMissions, mission => mission.Id is "mission-138" or "mission-208");
        Assert.DoesNotContain(
            Content.AllMissions.SelectMany(mission => mission.DailyRewards.Append(mission.Rewards)).SelectMany(reward => reward.Items),
            item => earlierBags.Contains(item.ItemId));
    }
}
