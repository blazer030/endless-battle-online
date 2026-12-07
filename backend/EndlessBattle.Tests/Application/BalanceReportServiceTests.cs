using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Balance;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Application;

public class BalanceReportServiceTests
{
    private static readonly BalanceReportService Service = new();

    // TestContent 再加兩把高階劍：L2 需要力量 30、L3 需要力量 400
    private static JsonGameContent ContentWithHeavySwords(AdminContentDirectories directories)
    {
        var path = Path.Combine(directories.Official, "items.json");
        var root = JsonNode.Parse(File.ReadAllText(path))!.AsObject();
        var items = root["items"]!.AsArray();
        var template = items.Single(item => item!["id"]!.GetValue<string>() == "test-sword")!;
        foreach (var (id, shopLevel, strength) in new[] { ("report-heavy-sword", 2, 30), ("report-giant-sword", 3, 400) })
        {
            var sword = template.DeepClone().AsObject();
            sword["id"] = id;
            sword["shopLevel"] = shopLevel;
            sword["requires"] = new JsonObject { ["str"] = strength };
            items.Add(sword);
        }

        File.WriteAllText(path, ContentFileFormatter.Format(root));
        return JsonGameContent.Load(directories.Official);
    }

    [Fact]
    public void WearLevels_LowestLevelWhoseExpectedStrengthMeetsEachShopLevel()
    {
        using var directories = new AdminContentDirectories();

        var report = Service.Build(ContentWithHeavySwords(directories), new BalanceReportOptions());

        // 創角力量 4 + 10 = 14；戰士每級期望 2.5：Lv8 為 14 + ⌊7 × 2.5⌋ = 31 ≥ 30，Lv7 只有 29
        // 盜賊每級 1.5：Lv12 為 14 + ⌊11 × 1.5⌋ = 30；術士每級 0.5：Lv33 為 14 + 16 = 30
        Assert.Equal([1, 2, 3], report.ShopLevels);
        Assert.Equal([1, 8, null], StrengthLevels(report, "warrior"));
        Assert.Equal([1, 12, null], StrengthLevels(report, "thief"));
        Assert.Equal([1, 33, null], StrengthLevels(report, "sorcerer"));
    }

    [Fact]
    public void WearLevels_StatWithoutRequirementsHasNoRequiredValue()
    {
        var report = Service.Build(TestGameContent.Instance, new BalanceReportOptions());

        var agility = report.WearLevels.Single(row => row.JobId == "warrior" && row.Stat == "agility");
        Assert.All(agility.Cells, cell => Assert.Null(cell.Required));
    }

    [Fact]
    public void Adventures_ReferenceCharacterStartsAtThePlacesRecommendedMinimum()
    {
        var report = Service.Build(TestGameContent.Instance, new BalanceReportOptions());

        Assert.Equal(16, report.Adventures.Count);
        var cave = report.Adventures.Single(row => row.PlaceId == 2 && row.JobId == "warrior");
        Assert.Equal(6, cave.Level);
        Assert.Equal([1, 1], cave.EquipmentShopLevels);
        Assert.True(cave.WithoutSkills.Fights > 0);
    }

    [Fact]
    public void Build_SameInputGivesTheSameReport()
    {
        var first = JsonSerializer.Serialize(Service.Build(TestGameContent.Instance, new BalanceReportOptions()));
        var second = JsonSerializer.Serialize(Service.Build(TestGameContent.Instance, new BalanceReportOptions()));

        Assert.Equal(first, second);
    }

    [Fact]
    public void Adventures_OnlyTheWithSkillsResultsFollowASkillChange()
    {
        using var directories = new AdminContentDirectories();
        var path = Path.Combine(directories.Official, "skills.json");
        var root = JsonNode.Parse(File.ReadAllText(path))!.AsObject();
        var burst = root["skills"]!.AsArray().Single(skill => skill!["id"]!.GetValue<string>() == "burst")!;
        foreach (var level in burst["levels"]!.AsArray())
        {
            level!["conditions"]![0]!["percent"] = 100;
        }

        File.WriteAllText(path, ContentFileFormatter.Format(root));

        var official = Warrior(Service.Build(TestGameContent.Instance, new BalanceReportOptions()));
        var changed = Warrior(Service.Build(JsonGameContent.Load(directories.Official), new BalanceReportOptions()));

        Assert.Equal(official.Select(row => JsonSerializer.Serialize(row.WithoutSkills)), changed.Select(row => JsonSerializer.Serialize(row.WithoutSkills)));
        Assert.NotEqual(official.Select(row => JsonSerializer.Serialize(row.WithSkills)), changed.Select(row => JsonSerializer.Serialize(row.WithSkills)));
    }

    [Fact]
    public void Adventures_SkillLevelOptionChangesTheWithSkillsResults()
    {
        var first = Warrior(Service.Build(TestGameContent.Instance, new BalanceReportOptions(BalanceSkillLevel.First)));
        var max = Warrior(Service.Build(TestGameContent.Instance, new BalanceReportOptions(BalanceSkillLevel.Max)));

        Assert.NotEqual(first.Select(row => JsonSerializer.Serialize(row.WithSkills)), max.Select(row => JsonSerializer.Serialize(row.WithSkills)));
        Assert.Equal(first.Select(row => JsonSerializer.Serialize(row.WithoutSkills)), max.Select(row => JsonSerializer.Serialize(row.WithoutSkills)));
    }

    [Fact]
    public void Adventures_JobWithoutSkillsHasTheSameResultsWithAndWithoutSkills()
    {
        var report = Service.Build(TestGameContent.Instance, new BalanceReportOptions());

        Assert.All(
            report.Adventures.Where(row => row.JobId == "sorcerer"),
            row => Assert.Equal(JsonSerializer.Serialize(row.WithoutSkills), JsonSerializer.Serialize(row.WithSkills)));
    }

    // 戰士的被動技能「硬甲」改成每次都讓怪物暈眩，測試平原的怪 HP 降到 5：怪物一下都打不到戰士，而且一定被打倒
    [Fact]
    public void Matchups_WinRateIsOneAndRoundsSurvivedIsAbsentAgainstAHarmlessMonster()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "skills.json", root =>
        {
            var ironSkin = root["skills"]!.AsArray().Single(skill => skill!["id"]!.GetValue<string>() == "iron-skin")!;
            foreach (var level in ironSkin["levels"]!.AsArray())
            {
                level!["effects"] = new JsonArray(new JsonObject { ["kind"] = "Stun", ["chance"] = 100, ["rounds"] = 0 });
            }
        });
        Edit(directories, "monsters.json", root =>
        {
            foreach (var monster in root["monsters"]!.AsArray().Where(monster => monster!["placeId"]!.GetValue<int>() == 1))
            {
                monster!["hp"] = 5;
            }
        });

        var report = Service.Build(JsonGameContent.Load(directories.Official), new BalanceReportOptions(DuelsPerMonster: 5));

        var plain = report.Matchups.Single(row => row.PlaceId == 1 && row.JobId == "warrior");
        Assert.Equal(1, plain.WinRate);
        Assert.True(plain.DamagePerSecond > 0);
        Assert.Null(plain.RoundsSurvived);
    }

    // 規格 Example「damage per second」
    [Fact]
    public void Matchups_DamagePerSecondIsTotalDamageOverTotalBattleSeconds()
    {
        var duels = new DuelTotals(Duels: 10, Wins: 10, DamageDealt: 12_000, Seconds: 300, HealthPointsLost: 0, Rounds: 50, MaxHealthPoints: 500);

        Assert.Equal(40, duels.DamagePerSecond);
    }

    // 規格 Example「rounds survived」
    [Fact]
    public void Matchups_RoundsSurvivedIsMaxHealthOverAverageLossPerRound()
    {
        var duels = new DuelTotals(Duels: 10, Wins: 4, DamageDealt: 3_000, Seconds: 400, HealthPointsLost: 2_000, Rounds: 80, MaxHealthPoints: 500);

        Assert.Equal(20, duels.RoundsSurvived);
    }

    [Fact]
    public void Matchups_ReferenceCharacterStartsAtThePlacesRecommendedMinimum()
    {
        var report = Service.Build(TestGameContent.Instance, new BalanceReportOptions(DuelsPerMonster: 5));

        // 4 個有怪物的地區 × 7 個職業
        Assert.Equal(28, report.Matchups.Count);
        var cave = report.Matchups.Single(row => row.PlaceId == 2 && row.JobId == "warrior");
        Assert.Equal(6, cave.Level);
        Assert.Equal([1, 1], cave.EquipmentShopLevels);
    }

    [Fact]
    public void Matchups_ExpPerHourMatchesTheAdventureSimulationWithSkills()
    {
        var report = Service.Build(TestGameContent.Instance, new BalanceReportOptions(DuelsPerMonster: 5));

        // 舊的冒險結果只有初階職業
        var adventureJobs = report.Adventures.Select(row => row.JobId).ToHashSet();
        Assert.Equal(
            report.Adventures.Select(row => (row.PlaceId, row.JobId, row.WithSkills.ExpPerHour)),
            report.Matchups.Where(row => adventureJobs.Contains(row.JobId)).Select(row => (row.PlaceId, row.JobId, row.ExpPerHour)));
    }

    [Fact]
    public void Matchups_EveryJobOfEveryTierHasOneEntryPerPlace()
    {
        var content = TestGameContent.Instance;

        var report = Service.Build(content, new BalanceReportOptions(DuelsPerMonster: 5));

        // TestContent：4 個有怪物的地區；初階 4 個、進階 3 個職業；順序是地區再職業（內容順序）
        var places = content.AllPlaces.Where(place => content.MonstersOf(place.Id).Count > 0).Select(place => place.Id);
        var jobs = content.AllJobs.Select(job => job.Id).ToList();
        Assert.Contains(content.AllJobs, job => job.Tier > 1);
        Assert.Equal(
            places.SelectMany(placeId => jobs.Select(jobId => (placeId, jobId))),
            report.Matchups.Select(row => (row.PlaceId, row.JobId)));
        Assert.Equal(16, report.WearLevels.Count);
    }

    // 規格 Skills in the report「Skill change shows in the report」
    [Fact]
    public void Matchups_FollowASkillChangeOnlyForJobsWithThatSkill()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "skills.json", root =>
        {
            var burst = root["skills"]!.AsArray().Single(skill => skill!["id"]!.GetValue<string>() == "burst")!;
            foreach (var level in burst["levels"]!.AsArray())
            {
                level!["conditions"]![0]!["percent"] = 100;
            }
        });
        var options = new BalanceReportOptions(DuelsPerMonster: 5);

        var official = Service.Build(TestGameContent.Instance, options).Matchups;
        var changed = Service.Build(JsonGameContent.Load(directories.Official), options).Matchups;

        Assert.NotEqual(DuelMetrics(official, "warrior"), DuelMetrics(changed, "warrior"));
        foreach (var jobId in official.Select(row => row.JobId).Distinct().Where(jobId => jobId != "warrior"))
        {
            Assert.Equal(Serialized(official, jobId), Serialized(changed, jobId));
        }
    }

    // 規格 Skills in the report「Skill level option changes the results」
    [Fact]
    public void Matchups_SkillLevelOptionChangesTheResults()
    {
        var first = Service.Build(TestGameContent.Instance, new BalanceReportOptions(BalanceSkillLevel.First, DuelsPerMonster: 5)).Matchups;
        var max = Service.Build(TestGameContent.Instance, new BalanceReportOptions(BalanceSkillLevel.Max, DuelsPerMonster: 5)).Matchups;

        Assert.NotEqual(DuelMetrics(first, "warrior"), DuelMetrics(max, "warrior"));
    }

    [Fact]
    public void Sensitivities_OneEntryPerJobAndBaseStat()
    {
        var content = TestGameContent.Instance;

        var report = Service.Build(content, new BalanceReportOptions(DuelsPerMonster: 2));

        var stats = Enum.GetValues<BaseStat>().Select(BaseStatCode.Of).ToList();
        Assert.Equal(content.AllJobs.Count * Enum.GetValues<BaseStat>().Length, report.Sensitivities.Count);
        Assert.Equal(
            content.AllJobs.SelectMany(job => stats.Select(stat => (job.Id, stat))),
            report.Sensitivities.Select(row => (row.JobId, row.Stat)));
        Assert.Equal(0.1, report.Assumptions.StatIncrease);
    }

    // 敏感度的場數可以比職業對照少（執行時間）；職業對照不受影響
    [Fact]
    public void Sensitivities_UseTheirOwnDuelCount()
    {
        var same = Service.Build(TestGameContent.Instance, new BalanceReportOptions(DuelsPerMonster: 3, SensitivityDuelsPerMonster: 3));
        var fewer = Service.Build(TestGameContent.Instance, new BalanceReportOptions(DuelsPerMonster: 3, SensitivityDuelsPerMonster: 1));

        Assert.Equal(1, fewer.Assumptions.SensitivityDuelsPerMonster);
        Assert.Equal(JsonSerializer.Serialize(same.Matchups), JsonSerializer.Serialize(fewer.Matchups));
        Assert.NotEqual(JsonSerializer.Serialize(same.Sensitivities), JsonSerializer.Serialize(fewer.Sensitivities));
    }

    // 規格 Example「relative change averaged over places」：A 地 100 → 110、B 地 50 → 60
    [Fact]
    public void Sensitivities_DamageChangeIsTheAverageRelativeChangeOverPlaces()
    {
        static DuelTotals DealingPerSecond(int damage) =>
            new(Duels: 1, Wins: 1, DamageDealt: damage, Seconds: 1, HealthPointsLost: 0, Rounds: 1, MaxHealthPoints: 100);

        var change = StatSensitivity.Change([(DealingPerSecond(100), DealingPerSecond(110)), (DealingPerSecond(50), DealingPerSecond(60))]);

        Assert.Equal(0.15, change.DamagePerSecond!.Value, precision: 10);
    }

    // 術士沒有技能、TestContent 的怪都用物理攻擊：信仰只影響魔防與 SP 上限，單挑結果完全不變
    [Fact]
    public void Sensitivities_StatTheRulesDoNotUseReportsZeroChange()
    {
        var report = Service.Build(TestGameContent.Instance, new BalanceReportOptions(DuelsPerMonster: 5));

        var faith = report.Sensitivities.Single(row => row.JobId == "sorcerer" && row.Stat == BaseStatCode.Of(BaseStat.Faith));
        Assert.Equal(0, faith.DamagePerSecondChange);
        Assert.True(faith.RoundsSurvivedChange is null or 0);
        Assert.Equal(0, faith.WinRateChange);
        // 對照：戰士加力量，每秒傷害會變多
        Assert.True(report.Sensitivities.Single(row => row.JobId == "warrior" && row.Stat == BaseStatCode.Of(BaseStat.Strength)).DamagePerSecondChange > 0);
    }

    // 只看單挑的三個數字，每小時經驗另有測試
    private static IReadOnlyList<(double, double, double?)> DuelMetrics(IReadOnlyList<MatchupRow> rows, string jobId) =>
        rows.Where(row => row.JobId == jobId).Select(row => (row.WinRate, row.DamagePerSecond, row.RoundsSurvived)).ToList();

    private static IReadOnlyList<string> Serialized(IReadOnlyList<MatchupRow> rows, string jobId) =>
        rows.Where(row => row.JobId == jobId).Select(row => JsonSerializer.Serialize(row)).ToList();

    private static void Edit(AdminContentDirectories directories, string file, Action<JsonObject> change)
    {
        var path = Path.Combine(directories.Official, file);
        var root = JsonNode.Parse(File.ReadAllText(path))!.AsObject();
        change(root);
        File.WriteAllText(path, ContentFileFormatter.Format(root));
    }

    private static IReadOnlyList<AdventureRow> Warrior(BalanceReport report) => report.Adventures.Where(row => row.JobId == "warrior").ToList();

    private static IReadOnlyList<int?> StrengthLevels(BalanceReport report, string jobId) =>
        report.WearLevels.Single(row => row.JobId == jobId && row.Stat == "strength").Cells.Select(cell => cell.Level).ToList();
}
