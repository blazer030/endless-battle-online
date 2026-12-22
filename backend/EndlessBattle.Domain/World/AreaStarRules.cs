using EndlessBattle.Domain.Missions;

namespace EndlessBattle.Domain.World;

// 大區星數與解放任務的內容規則；內容載入與後台存檔前的檢查共用
public static class AreaStarRules
{
    public const int MaximumLevelBonus = 200;

    public const int MaximumExperienceMultiplier = 100;

    // 只看星數本身：幾顆、加級與倍率的範圍、第一顆的值、每顆星的解放任務寫得對不對
    public static AreaStarProblem? FindProblem(IReadOnlyList<AreaStar> stars)
    {
        if (stars.Count is < 1 or > AreaStar.MaximumStars)
        {
            return new(null, "", $"必須有 1～{AreaStar.MaximumStars} 顆星");
        }

        for (var index = 0; index < stars.Count; index++)
        {
            if (FindProblem(stars[index], index, minimumLevelBonus: index == 0 ? 0 : stars[index - 1].LevelBonus) is { } problem)
            {
                return problem;
            }
        }

        return null;
    }

    // 解放任務指到的東西要存在，而且用前一星就打得到，否則這顆星永遠解放不了。
    // isMissionMonster 回 null 表示沒有這隻怪物
    public static AreaStarProblem? FindTargetProblem(
        AreaDefinition area, IReadOnlyList<EncounterRow> encounters, Func<string?, bool?> isMissionMonster, Func<string?, bool> itemExists)
    {
        for (var index = 1; index < area.Stars.Count; index++)
        {
            var mission = area.Stars[index].Liberation!;
            for (var kill = 0; kill < mission.Kills.Count; kill++)
            {
                if (KillTargetMessage(area, encounters, mission.Kills[kill], index, isMissionMonster) is { } message)
                {
                    return new(index, $"liberation.kills[{kill}].monsterId", message);
                }
            }

            for (var delivery = 0; delivery < mission.Deliver.Count; delivery++)
            {
                if (!itemExists(mission.Deliver[delivery].ItemId))
                {
                    return new(index, $"liberation.deliver[{delivery}].itemId", $"的繳交道具引用了不存在的道具：{mission.Deliver[delivery].ItemId}");
                }
            }
        }

        return null;
    }

    private static AreaStarProblem? FindProblem(AreaStar star, int index, int minimumLevelBonus)
    {
        if (star.LevelBonus < minimumLevelBonus || star.LevelBonus > MaximumLevelBonus)
        {
            return new(index, "levelBonus", $"的 levelBonus 必須在 {minimumLevelBonus}～{MaximumLevelBonus}，不能比前一星低");
        }

        if (star.ExperienceMultiplier is not (> 0 and <= MaximumExperienceMultiplier))
        {
            return new(index, "experienceMultiplier", $"的 experienceMultiplier 必須大於 0、最多 {MaximumExperienceMultiplier}");
        }

        if (index > 0)
        {
            return star.Liberation is null
                ? new(index, "liberation", "必須寫 liberation")
                : FindMissionProblem(star.Liberation) is var (field, message) ? new(index, $"liberation{field}", message) : null;
        }

        if (star.Liberation is not null)
        {
            return new(index, "liberation", "一開始就有，不能寫 liberation");
        }

        return star == AreaStar.First ? null : new(index, "levelBonus", "的 levelBonus 必須是 0、experienceMultiplier 必須是 1");
    }

    private static (string Field, string Message)? FindMissionProblem(LiberationMission mission)
    {
        if (string.IsNullOrWhiteSpace(mission.Title))
        {
            return (".title", "的 liberation 必須有 title");
        }

        if (mission.Kills.Count == 0 && mission.Deliver.Count == 0)
        {
            return (".kills", "的 liberation 必須有 kills 或 deliver");
        }

        for (var index = 0; index < mission.Kills.Count; index++)
        {
            var kill = mission.Kills[index];
            if (kill.Count < 1)
            {
                return ($".kills[{index}].count", $"的擊殺目標 {kill.MonsterId} 的 count 必須至少 1");
            }

            if (kill.MinimumMonsterLevel is < 1)
            {
                return ($".kills[{index}].minimumMonsterLevel", $"的擊殺目標 {kill.MonsterId} 的 minimumMonsterLevel 必須至少 1");
            }

            if (mission.Kills.Take(index).Any(before => before.MonsterId == kill.MonsterId))
            {
                return ($".kills[{index}].monsterId", $"的擊殺目標 {kill.MonsterId} 重複");
            }
        }

        for (var index = 0; index < mission.Deliver.Count; index++)
        {
            var delivery = mission.Deliver[index];
            if (delivery.Quantity < 1)
            {
                return ($".deliver[{index}].quantity", $"的繳交道具 {delivery.ItemId} 的 quantity 必須至少 1");
            }

            if (mission.Deliver.Take(index).Any(before => before.ItemId == delivery.ItemId))
            {
                return ($".deliver[{index}].itemId", $"的繳交道具 {delivery.ItemId} 重複");
            }
        }

        return null;
    }

    private static string? KillTargetMessage(
        AreaDefinition area, IReadOnlyList<EncounterRow> encounters, LiberationKill kill, int previousStars, Func<string?, bool?> isMissionMonster)
    {
        if (isMissionMonster(kill.MonsterId) is not { } mission)
        {
            return $"的擊殺目標引用了不存在的怪物：{kill.MonsterId}";
        }

        if (mission)
        {
            return $"的擊殺目標不能是任務怪：{kill.MonsterId}";
        }

        var level = kill.MinimumMonsterLevel is { } minimum ? $"Lv {minimum} 以上的" : "";
        return LiberationPlace.Find(area, encounters, kill, previousStars) is null
            ? $"的擊殺目標在這個大區 {previousStars} 星時遇不到：{level}{kill.MonsterId}"
            : null;
    }
}

// StarIndex 是第幾顆星（從 0 起），null 表示整份星數；Field 是那顆星裡的欄位。Message 接在「第 N 星」後面
public sealed record AreaStarProblem(int? StarIndex, string Field, string Message)
{
    public string Description => StarIndex is { } index ? $"第 {index + 1} 星{Message}" : Message;
}
