using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Domain.Jobs;

// 規格 combat-stat-weights「Jobs define combat weights」
public class CombatWeightsTests
{
    private static readonly StatWeights Agility = new(0, 0, 1, 0);
    private static readonly StatWeights Spirit = new(0, 0, 0, 1);

    // 規格「A complete set of weights loads」的那一組
    private static Dictionary<string, StatWeights> Complete() => new()
    {
        ["hit"] = new(0.3, 0, 0.7, 0),
        ["evasion"] = Agility,
        ["physicalCritical"] = Agility,
        ["magicCritical"] = Spirit,
        ["physicalCriticalResistance"] = Agility,
        ["magicCriticalResistance"] = Spirit,
        ["magicResistance"] = Spirit,
        ["statusResistance"] = Spirit,
        ["physicalArmor"] = new(0.2, 0, 0, 0),
        ["magicArmor"] = new(0, 0, 0, 0.1),
    };

    [Fact]
    public void FindProblem_ACompleteSetPasses() => Assert.Null(CombatWeights.FindProblem(Complete()));

    [Fact]
    public void From_ReadsEveryKey()
    {
        var weights = CombatWeights.From(Complete());

        Assert.Equal(new StatWeights(0.3, 0, 0.7, 0), weights.Hit);
        Assert.Equal(new StatWeights(0.2, 0, 0, 0), weights.PhysicalArmor);
        Assert.Equal(new StatWeights(0, 0, 0, 0.1), weights.MagicArmor);
    }

    // Example「weights that are rejected」：錯誤指出是哪個鍵
    public static TheoryData<string, string, StatWeights?, string> Rejected => new()
    {
        { "evasion is missing", "evasion", null, "evasion" },
        { "an extra key armor", "armor", new StatWeights(0, 0, 1, 0), "armor" },
        { "hit has no weight above 0", "hit", new StatWeights(0, 0, 0, 0), "hit" },
        { "hit above 5", "hit", new StatWeights(0, 0, 5.5, 0), "hit" },
        { "hit below 0", "hit", new StatWeights(0, 0, -0.1, 0), "hit" },
        { "hit with three decimals", "hit", new StatWeights(0, 0, 0.123, 0), "hit" },
        { "physical armor on spirit", "physicalArmor", new StatWeights(0, 0, 0, 0.2), "physicalArmor" },
        { "magic armor on strength", "magicArmor", new StatWeights(0.2, 0, 0, 0), "magicArmor" },
        { "magic armor empty", "magicArmor", new StatWeights(0, 0, 0, 0), "magicArmor" },
    };

    [Theory]
    [MemberData(nameof(Rejected))]
    public void FindProblem_RejectsTheRow(string row, string key, StatWeights? value, string expectedKey)
    {
        var weights = Complete();
        if (value is null)
        {
            weights.Remove(key);
        }
        else
        {
            weights[key] = value;
        }

        var problem = CombatWeights.FindProblem(weights);

        Assert.True(problem is not null, row);
        Assert.Equal(expectedKey, problem.Key);
    }

    // 後台存檔要指到欄位：權重本身不合時指出是哪個能力（能力代碼）；整個鍵的問題（缺、多、全是 0）沒有能力
    public static TheoryData<string, StatWeights, string?> RejectedStat => new()
    {
        { "hit", new StatWeights(0, 0, 5.5, 0), "agility" },
        { "hit", new StatWeights(-0.1, 0, 1, 0), "strength" },
        { "hit", new StatWeights(0, 0.123, 1, 0), "intelligence" },
        { "physicalArmor", new StatWeights(0.2, 0, 0, 0.2), "spirit" },
        { "magicArmor", new StatWeights(0, 0, 0.3, 0.1), "agility" },
        { "magicArmor", new StatWeights(0, 0, 0, 0), null },
    };

    [Theory]
    [MemberData(nameof(RejectedStat))]
    public void FindProblem_NamesTheStat(string key, StatWeights value, string? expectedStat)
    {
        var weights = Complete();
        weights[key] = value;

        var problem = CombatWeights.FindProblem(weights);

        Assert.NotNull(problem);
        Assert.Equal((key, expectedStat), (problem.Key, problem.Stat));
    }
}
