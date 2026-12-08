using System.Text.Json;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Content;

// 規格 combat-stat-weights「Skills change battle ratings, not base stats」：正式技能沒有改四項能力的 StatChange（直接看內容檔）
public class OfficialSkillTests
{
    private static readonly string[] BaseStats = ["Strength", "Intelligence", "Agility", "Spirit"];

    [Fact]
    public void OfficialSkills_HaveNoStatChangeOnABaseStat()
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "skills.json")));

        var offending = document.RootElement.GetProperty("skills").EnumerateArray()
            .SelectMany(skill => skill.GetProperty("levels").EnumerateArray()
                .SelectMany(level => level.GetProperty("effects").EnumerateArray())
                .Where(effect => effect.GetProperty("kind").GetString() == "StatChange" && BaseStats.Contains(effect.GetProperty("stat").GetString()))
                .Select(_ => skill.GetProperty("id").GetString()))
            .Distinct()
            .ToList();

        Assert.Empty(offending);
    }
}
