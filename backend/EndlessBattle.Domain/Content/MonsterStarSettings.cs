using EndlessBattle.Domain.World;

namespace EndlessBattle.Domain.Content;

// 怪物在大區第 Star 顆星的設定；Drops 整份取代怪物原本的掉落，可以是空的
public sealed record MonsterStarSettings(int Star, IReadOnlyList<DropEntry> Drops)
{
    // 哪一筆的星數寫錯、怎麼錯；內容載入與後台存檔前的檢查共用。不看大區實際有幾顆星
    public static (int Index, string Message)? FindStarProblem(IReadOnlyList<int> stars)
    {
        for (var index = 0; index < stars.Count; index++)
        {
            if (stars[index] is < 1 or > AreaStar.MaximumStars)
            {
                return (index, $"star 必須是 1～{AreaStar.MaximumStars}：{stars[index]}");
            }

            if (stars.Take(index).Contains(stars[index]))
            {
                return (index, $"star 重複：{stars[index]}");
            }
        }

        return null;
    }
}
