using System.Text.Json;
using System.Text.Json.Nodes;
using EndlessBattle.Application.Balance;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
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
    public void Build_SameInputGivesTheSameReport()
    {
        var first = JsonSerializer.Serialize(Service.Build(TestGameContent.Instance, new BalanceReportOptions()));
        var second = JsonSerializer.Serialize(Service.Build(TestGameContent.Instance, new BalanceReportOptions()));

        Assert.Equal(first, second);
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

    // 拿掉所有職業的技能後，同一個地區各職業只剩能力值會影響單挑：能力值相同，單挑結果就相同
    [Fact]
    public void Matchups_EveryJobInAPlaceGetsTheSameBaseStatsAndStatTotal()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "job-skills.json", root => root["jobSkills"] = new JsonArray());
        // 技能獎勵要是該職業能學的技能，跟著拿掉這個獎勵
        Edit(directories, "missions.json", root =>
            root["missions"]!.AsArray().Single(mission => mission!["id"]!.GetValue<string>() == "test-skill-reward")!["rewards"]!.AsObject().Remove("skill"));

        var report = Service.Build(JsonGameContent.Load(directories.Official), new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1));

        Assert.All(report.Matchups.GroupBy(row => row.PlaceId), place =>
        {
            Assert.Single(place.Select(row => row.StatTotal).Distinct());
            Assert.Single(place.Select(row => (row.WinRate, row.DamagePerSecond, row.RoundsSurvived)).Distinct());
        });
    }

    // 測試洞窟推薦 6 級起：每個職業建角能力總和 80，加 5 級的成長期望值（每項 5 × (min + max) / 2 捨去），七個職業取平均、四捨五入
    [Fact]
    public void Matchups_StatTotalIsTheAverageExpectedTotalAtTheRecommendedMinimum()
    {
        var content = TestGameContent.Instance;
        var expected = content.AllJobs.Average(job =>
        {
            var growth = job.Growth;
            return 80 + new[] { growth.Strength, growth.Intelligence, growth.Life, growth.Vitality, growth.Agility, growth.Charisma, growth.Faith }
                .Sum(range => 5 * (range.Minimum + range.Maximum) / 2);
        });

        var report = Service.Build(content, new BalanceReportOptions(DuelsPerMonster: 1, SensitivityDuelsPerMonster: 1));

        Assert.All(
            report.Matchups.Where(row => row.PlaceId == 2),
            row => Assert.Equal((int)Math.Round(expected, MidpointRounding.AwayFromZero), row.StatTotal));
        Assert.All(report.Matchups.Where(row => row.PlaceId == 1), row => Assert.Equal(80, row.StatTotal));
    }

    // 規格 Example「balanced profile」
    [Fact]
    public void Matchups_BalancedProfileSpreadsTheTotalEvenly()
    {
        Assert.Equal(new BaseStats(15, 15, 14, 14, 14, 14, 14), BalanceStatProfile.Balanced.Spread(100));
    }

    // 規格 Example「profile weighted to one base stat」
    [Fact]
    public void Matchups_WeightedProfileGivesHalfToThatStat()
    {
        Assert.Equal(new BaseStats(50, 9, 9, 8, 8, 8, 8), new BalanceStatProfile(BaseStat.Strength).Spread(100));
    }

    // 規格 Scenario「Equipment content does not change the entries」：測試劍不設需求、攻擊加到 999
    [Fact]
    public void Matchups_IgnoreEquipmentContent()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "items.json", root =>
        {
            var sword = root["items"]!.AsArray().Single(item => item!["id"]!.GetValue<string>() == "test-sword")!;
            sword["bonus"] = new JsonObject { ["at"] = 999 };
            sword.AsObject().Remove("requires");
        });
        var options = new BalanceReportOptions(DuelsPerMonster: 2, SensitivityDuelsPerMonster: 1);

        var official = Service.Build(TestGameContent.Instance, options);
        var changed = Service.Build(JsonGameContent.Load(directories.Official), options);

        Assert.Equal(JsonSerializer.Serialize(official.Matchups), JsonSerializer.Serialize(changed.Matchups));
    }

    [Fact]
    public void Assumptions_ListBalancedFirstThenEveryBaseStat()
    {
        var balanced = Service.Build(TestGameContent.Instance, new BalanceReportOptions(DuelsPerMonster: 1, SensitivityDuelsPerMonster: 1));
        var strength = Service.Build(
            TestGameContent.Instance,
            new BalanceReportOptions(DuelsPerMonster: 1, SensitivityDuelsPerMonster: 1, StatProfile: new BalanceStatProfile(BaseStat.Strength)));

        Assert.Equal(["balanced", .. Enum.GetValues<BaseStat>().Select(BaseStatCode.Of)], balanced.Assumptions.StatProfiles);
        Assert.Equal("balanced", balanced.Assumptions.StatProfile);
        Assert.Equal("strength", strength.Assumptions.StatProfile);
    }

    // 偏力量時參考角色的能力值不同，單挑結果跟著變
    [Fact]
    public void Matchups_FollowTheRequestedStatProfile()
    {
        var balanced = Service.Build(TestGameContent.Instance, new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1));
        var strength = Service.Build(
            TestGameContent.Instance,
            new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1, StatProfile: new BalanceStatProfile(BaseStat.Strength)));

        Assert.NotEqual(DuelMetrics(balanced.Matchups, "warrior"), DuelMetrics(strength.Matchups, "warrior"));
        Assert.Equal(balanced.Matchups.Select(row => row.StatTotal), strength.Matchups.Select(row => row.StatTotal));
    }

    // 測試平原推薦 1 級起：總點數就是建角的能力總和、平均分配，不穿裝備、帶最高級的技能，從 0 元冒險 8 小時
    [Fact]
    public void Matchups_ExpPerHourMatchesTheAdventureSimulationWithSkills()
    {
        var content = TestGameContent.Instance;
        var job = content.AllJobs.Single(candidate => candidate.Id == "warrior");
        var place = content.AllPlaces.Single(candidate => candidate.Id == 1);
        var start = new DateTimeOffset(2026, 11, 4, 0, 0, 0, TimeSpan.Zero);
        var bonus = EquipmentBonus.Zero;
        var created = CharacterFactory.Create(
            accountId: 1,
            new CreateCharacterCommand("基準", Sex: 1, Element: 1, Birth: 1, job.Id, BalanceReportService.Allocation),
            job,
            content.StartingPlaceId,
            content.StartingSubPlace,
            start);
        var stats = BalanceStatProfile.Balanced.Spread(Enum.GetValues<BaseStat>().Sum(created.Base.Of));
        var derived = DerivedStats.From(stats, bonus);
        var character = created with
        {
            Base = stats,
            Money = 0,
            PlaceId = place.Id,
            SubPlace = place.SubPlaces[0].Index,
            HealthPoints = derived.MaxHealthPoints,
            ManaPoints = derived.MaxManaPoints,
        };
        var skills = content.SkillsOf(job.Id);
        var burst = skills.Single(skill => skill.Id == "burst");
        var ironSkin = skills.Single(skill => skill.Id == "iron-skin");
        var run = AdventureSimulator.Run(
            character,
            job,
            place,
            content.MonstersOf(place.Id),
            content.GetItem,
            [new EquippedSkill(burst, burst.MaxLevel, Slot: 1), new EquippedSkill(ironSkin, ironSkin.MaxLevel, Slot: SkillLoadout.ActiveSlots + 1)],
            start,
            start.AddHours(BalanceReportService.SimulatedHours),
            new SeededRandom(BalanceReportService.Seed),
            bonus);

        var report = Service.Build(content, new BalanceReportOptions(DuelsPerMonster: 1, SensitivityDuelsPerMonster: 1));

        var plain = report.Matchups.Single(row => row.PlaceId == 1 && row.JobId == "warrior");
        Assert.True(run.Summary.Experience > 0);
        Assert.Equal(run.Summary.Experience / BalanceReportService.SimulatedHours, plain.ExpPerHour);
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

    // 規格 Scenario「Sensitivity does not follow the requested profile」
    [Fact]
    public void Sensitivities_DoNotFollowTheRequestedStatProfile()
    {
        var balanced = Service.Build(TestGameContent.Instance, new BalanceReportOptions(DuelsPerMonster: 2, SensitivityDuelsPerMonster: 2));
        var strength = Service.Build(
            TestGameContent.Instance,
            new BalanceReportOptions(DuelsPerMonster: 2, SensitivityDuelsPerMonster: 2, StatProfile: new BalanceStatProfile(BaseStat.Strength)));

        Assert.Equal(JsonSerializer.Serialize(balanced.Sensitivities), JsonSerializer.Serialize(strength.Sensitivities));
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

    private static IReadOnlyList<int?> StrengthLevels(BalanceReport report, string jobId) =>
        report.WearLevels.Single(row => row.JobId == jobId && row.Stat == "strength").Cells.Select(cell => cell.Level).ToList();
}
