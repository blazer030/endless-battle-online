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

    // 固定值的三個被動沿用 705f25f 的原值（新制戰鬥值＝能力 ×1，等價的就是原本的數字）：Lv 1 與最高級
    [Theory]
    [InlineData("skill-588", 1, "Caster:HitRating:150,Caster:EvasionRating:150")]
    [InlineData("skill-588", 10, "Caster:HitRating:2430,Caster:EvasionRating:2430")]
    [InlineData("skill-510", 1, "Opponent:HitRating:-200,Opponent:PhysicalCriticalRating:-200")]
    [InlineData("skill-510", 10, "Opponent:HitRating:-4900,Opponent:PhysicalCriticalRating:-4900")]
    [InlineData("skill-560", 1, "Opponent:MagicResistanceRating:-200")]
    [InlineData("skill-560", 10, "Opponent:MagicResistanceRating:-4900")]
    public void FlatPassives_KeepTheOriginalAmounts(string skillId, int level, string expected)
    {
        using var document = JsonDocument.Parse(File.ReadAllText(Path.Combine(BackendPaths.BackendDirectory, "content", "skills.json")));
        var skill = document.RootElement.GetProperty("skills").EnumerateArray().Single(entry => entry.GetProperty("id").GetString() == skillId);

        var effects = skill.GetProperty("levels").EnumerateArray().Single(entry => entry.GetProperty("level").GetInt32() == level)
            .GetProperty("effects").EnumerateArray()
            .Select(effect => $"{effect.GetProperty("target").GetString()}:{effect.GetProperty("stat").GetString()}:{effect.GetProperty("amount").GetInt32()}");

        Assert.Equal(expected, string.Join(",", effects));
    }
}
