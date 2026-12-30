using EndlessBattle.Application.Balance;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Domain.World;
using EndlessBattle.Infrastructure.Content;
using EndlessBattle.Tests.Support;
using System.Text.Json;
using System.Text.Json.Nodes;

namespace EndlessBattle.Tests.Application;

public class BalanceReportServiceTests
{
    // 只驗配點、技能、單挑及敏感度時給固定經驗。冒險串接另以一職業、一地點驗證。
    private static readonly BalanceReportService Service = new(_ => 1_200);

    [Fact]
    public void Build_SameInputGivesTheSameReport()
    {
        var content = new ReportContent(TestGameContent.Instance);
        var real = new BalanceReportService();
        var first = real.Build(content, new BalanceReportOptions());
        var second = real.Build(content, new BalanceReportOptions());

        Assert.Single(first.Matchups);
        Assert.Equal((20261104, 8d, 100, 50), (first.Assumptions.Seed, first.Assumptions.SimulatedHours,
            first.Assumptions.DuelsPerMonster, first.Assumptions.SensitivityDuelsPerMonster));
        Assert.Equal(JsonSerializer.Serialize(first), JsonSerializer.Serialize(second));
    }

    // 規格 job-mastery-rewards 的 design「平衡報告不套等級獎勵」：等級獎勵改成力量 +5,000，報告數字不變
    [Fact]
    public void Build_IgnoresLevelBonuses()
    {
        using var directories = new AdminContentDirectories();
        var before = JsonSerializer.Serialize(Service.Build(JsonGameContent.Load(directories.Official), new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1)));
        Edit(directories, "jobs.json", root =>
        {
            foreach (var job in root["jobs"]!.AsArray())
            {
                job!["proficiencyLevelBonuses"] = new JsonArray(
                    [.. Enumerable.Range(1, 5).Select(level => new JsonObject { ["level"] = level, ["target"] = "Strength", ["kind"] = "Flat", ["value"] = 5000 })]);
            }
        });

        var content = JsonGameContent.Load(directories.Official);
        var after = JsonSerializer.Serialize(Service.Build(content, new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1)));

        Assert.Equal(before, after);
        AssertPlainExperienceUnchanged(content);
    }

    // 除了比較所有職業的單挑，也保留實際冒險，以獨立驗證過的平原戰士經驗為準。
    private static void AssertPlainExperienceUnchanged(JsonGameContent content)
    {
        var report = new BalanceReportService().Build(new ReportContent(content),
            new BalanceReportOptions(DuelsPerMonster: 1, SensitivityDuelsPerMonster: 1));
        Assert.Equal(66_878 / 8d, Assert.Single(report.Matchups).ExpPerHour);
    }

    // 戰士的被動技能「硬甲」改成整場（開場 40 回合＝回合上限）每次都讓怪物暈眩（常駐的暈眩必須有 openingRounds），測試平原的怪 HP 降到 5：怪物一下都打不到戰士，而且一定被打倒。
    // 怪物精神改成 0：異常狀態抵抗 0，暈眩不會被抵抗掉（原本精神 6 時有機率抵抗，要靠擲骰運氣才打不到）
    [Fact]
    public void Matchups_WinRateIsOneAndRoundsSurvivedIsAbsentAgainstAHarmlessMonster()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "skills.json", root =>
        {
            var ironSkin = root["skills"]!.AsArray().Single(skill => skill!["id"]!.GetValue<string>() == "iron-skin")!;
            foreach (var level in ironSkin["levels"]!.AsArray())
            {
                level!["effects"] = new JsonArray(new JsonObject { ["kind"] = "Stun", ["chance"] = 100, ["rounds"] = 0, ["openingRounds"] = WogBattle.MaxRounds });
            }
        });
        var plainMonsters = JsonGameContent.Load(directories.Official).EncountersOf(1).Select(encounter => encounter.Monster.Id).ToHashSet();
        Edit(directories, "monsters.json", root =>
        {
            foreach (var monster in root["monsters"]!.AsArray().Where(monster => plainMonsters.Contains(monster!["id"]!.GetValue<string>())))
            {
                monster!["healthPoints"] = 5;
                monster["spirit"] = 0;
            }
        });

        var report = Service.Build(JsonGameContent.Load(directories.Official), new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1));

        var plain = report.Matchups.Single(row => row.PlaceId == 1 && row.JobId == "warrior");
        Assert.Equal(1, plain.WinRate);
        Assert.True(plain.DamagePerSecond > 0);
        Assert.Null(plain.RoundsSurvived);
    }

    // 雪精在測試平原分區 1、2 各一列，改成指定的等級區間；回傳平原每個職業的單挑數字
    private static List<(double WinRate, double DamagePerSecond, double? RoundsSurvived)> PlainDuelsWithSpriteAt((int Minimum, int Maximum) first, (int Minimum, int Maximum) second)
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "encounters.json", root =>
        {
            var rows = root["encounters"]!.AsArray().Select(row => row!.AsObject()).Where(row => (string?)row["monsterId"] == "test-sprite").ToList();
            Assert.Equal([1, 2], rows.Select(row => (int)row["subPlace"]!));
            (rows[0]["minimumLevel"], rows[0]["maximumLevel"]) = (first.Minimum, first.Maximum);
            (rows[1]["minimumLevel"], rows[1]["maximumLevel"]) = (second.Minimum, second.Maximum);
        });

        var report = Service.Build(JsonGameContent.Load(directories.Official), new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1));
        return report.Matchups.Where(row => row.PlaceId == 1).Select(row => (row.WinRate, row.DamagePerSecond, row.RoundsSurvived)).ToList();
    }

    // 規格 monster-levels「Middle level」：等級 3～4 與 6～8 合併成 3～8，打 (3 + 8) ÷ 2 = 5 級；和只放 5 級時一樣，和 1 級時不同
    [Fact]
    public void Matchups_FightMonstersAtTheMiddleOfTheirRange()
    {
        var middle = PlainDuelsWithSpriteAt((3, 4), (6, 8));

        Assert.Equal(PlainDuelsWithSpriteAt((5, 5), (5, 5)), middle);
        Assert.NotEqual(PlainDuelsWithSpriteAt((1, 1), (1, 1)), middle);
    }

    // 規格 monster-levels「Global rows and other sub-places widen the range」：雪精的全域列 1～2 級、分區 2 的列 5～9 級，
    // 參考角色站分區 1 → 合成 1～9、打 5 級；不是冒險時分區 1 只合併全域列的 1～2（打 1 級）
    [Fact]
    public void Matchups_MergeGlobalRowsAndOtherSubPlacesIntoTheRange()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "encounters.json", root =>
        {
            var rows = root["encounters"]!.AsArray().Select(row => row!.AsObject()).Where(row => (string?)row["monsterId"] == "test-sprite").ToList();
            Assert.Equal([1, 2], rows.Select(row => (int)row["subPlace"]!));
            rows[0]["placeId"] = 0;
            rows[0].Remove("subPlace");
            (rows[0]["minimumLevel"], rows[0]["maximumLevel"]) = (1, 2);
            (rows[1]["minimumLevel"], rows[1]["maximumLevel"]) = (5, 9);
        });

        var report = Service.Build(JsonGameContent.Load(directories.Official), new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1));
        var widened = report.Matchups.Where(row => row.PlaceId == 1).Select(row => (row.WinRate, row.DamagePerSecond, row.RoundsSurvived)).ToList();

        Assert.Equal(PlainDuelsWithSpriteAt((5, 5), (5, 5)), widened);
        Assert.NotEqual(PlainDuelsWithSpriteAt((1, 1), (1, 1)), widened);
    }

    [Fact]
    public void DuelTotals_HandlesZeroAndKnownTotals()
    {
        var duels = new DuelTotals(10, 4, 12_000, 300, 2_000, 80, 500);
        Assert.Equal(0.4, duels.WinRate);
        Assert.Equal(40, duels.DamagePerSecond);
        Assert.Equal(20, duels.RoundsSurvived);

        var empty = new DuelTotals(0, 0, 0, 0, 0, 0, 500);
        Assert.Equal(0, empty.WinRate);
        Assert.Equal(0, empty.DamagePerSecond);
        Assert.Null(empty.RoundsSurvived);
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

    // 拿掉所有職業的技能與補正、HP 與 SP 的起始值和成長、傷害設定、戰鬥能力權重與暴擊傷害都設成一樣後，同一個地區各職業只剩能力值會影響單挑：能力值相同，單挑結果就相同
    [Fact]
    public void Matchups_EveryJobInAPlaceGetsTheSameBaseStatsAndStatTotal()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "job-skills.json", root => root["jobSkills"] = new JsonArray());
        Edit(directories, "jobs.json", root =>
        {
            foreach (var job in root["jobs"]!.AsArray())
            {
                job!["growth"]!["healthPoints"] = new JsonArray(40, 60);
                job["damage"] = JsonNode.Parse("""{"physicalWeights": {"strength": 1.2, "agility": 0.4}, "magicWeights": {}, "stability": 75, "normalAttack": "Physical"}""");
                job["combatWeights"] = JsonNode.Parse(
                    """{"hit": {"agility": 1}, "evasion": {"agility": 1}, "physicalCritical": {"agility": 1}, "magicCritical": {"spirit": 1}, "physicalCriticalResistance": {"agility": 1}, "magicCriticalResistance": {"spirit": 1}, "magicResistance": {"spirit": 1}, "statusResistance": {"spirit": 1}, "physicalArmor": {"strength": 0.2}, "magicArmor": {"spirit": 0.1}}""");
                job["criticalDamage"] = JsonNode.Parse("""{"physical": 150, "magic": 130}""");
                job["growth"]!["manaPoints"] = new JsonArray(2, 4);
                job.AsObject().Remove("bonuses");
                if (job["start"] is JsonObject start)
                {
                    start["healthPoints"] = 350;
                    start["manaPoints"] = 60;
                }
            }
        });

        var report = Service.Build(JsonGameContent.Load(directories.Official), new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1));

        Assert.All(report.Matchups.GroupBy(row => row.PlaceId), place =>
        {
            Assert.Single(place.Select(row => row.StatTotal).Distinct());
            Assert.Single(place.Select(row => (row.WinRate, row.DamagePerSecond, row.RoundsSurvived)).Distinct());
        });
    }

    // 規格 Scenario「Jobs differ on the same stat table」：每個職業每級成長固定 11 點，測試洞窟（推薦 6 級起）總點數 45 + 5 × 11 = 100，平均分配四項各 25；
    // 戰士權重 力量 1.2＋敏捷 0.4、術士 智力 1.3＋精神 0.3，都是 1.6 × 25 = 40
    [Fact]
    public void Matchups_JobsDifferOnTheSameStatTable()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "jobs.json", root =>
        {
            foreach (var job in root["jobs"]!.AsArray())
            {
                job!["growth"]!["strength"] = new JsonArray(3, 3);
                job["growth"]!["intelligence"] = new JsonArray(3, 3);
                job["growth"]!["agility"] = new JsonArray(3, 3);
                job["growth"]!["spirit"] = new JsonArray(2, 2);
            }
        });
        var content = JsonGameContent.Load(directories.Official);
        var cave = content.GetPlace(2);

        var warrior = content.GetJob("warrior");
        var sorcerer = content.GetJob("sorcerer");
        var warriorStats = DerivedStats.From(BalanceReportService.ReferenceCharacter(content, warrior, cave, BalanceStatProfile.Balanced), warrior, []);
        var sorcererStats = DerivedStats.From(BalanceReportService.ReferenceCharacter(content, sorcerer, cave, BalanceStatProfile.Balanced), sorcerer, []);

        Assert.Equal(40, warriorStats.PhysicalDamage?.Maximum);
        Assert.Null(warriorStats.MagicDamage);
        Assert.Equal(40, sorcererStats.MagicDamage?.Maximum);
        Assert.Null(sorcererStats.PhysicalDamage);
    }

    // 測試洞窟推薦 6 級起：建角能力總和 45（四項各 10、主能力 +5），加 5 級的成長期望值（每項 5 × (min + max) / 2 捨去），七個職業取平均、四捨五入
    [Fact]
    public void Matchups_StatTotalIsTheAverageExpectedTotalAtTheRecommendedMinimum()
    {
        var content = TestGameContent.Instance;
        var expected = content.AllJobs.Average(job =>
        {
            var growth = job.Growth;
            return 45 + new[] { growth.Strength, growth.Intelligence, growth.Agility, growth.Spirit }
                .Sum(range => 5 * (range.Minimum + range.Maximum) / 2);
        });

        var report = Service.Build(content, new BalanceReportOptions(DuelsPerMonster: 1, SensitivityDuelsPerMonster: 1));

        Assert.All(
            report.Matchups.Where(row => row.PlaceId == 2),
            row => Assert.Equal((int)Math.Round(expected, MidpointRounding.AwayFromZero), row.StatTotal));
        Assert.All(report.Matchups.Where(row => row.PlaceId == 1), row => Assert.Equal(45, row.StatTotal));
    }

    // 規格 Example「balanced profile」的算法套在四項能力上：100 平均分成 25；102 的餘數 2 依序補給前兩項
    [Fact]
    public void Matchups_BalancedProfileSpreadsTheTotalEvenly()
    {
        Assert.Equal(new BaseStats(25, 25, 25, 25), BalanceStatProfile.Balanced.Spread(100));
        Assert.Equal(new BaseStats(26, 26, 25, 25), BalanceStatProfile.Balanced.Spread(102));
    }

    // 規格 Example「profile weighted to one base stat」的算法套在四項能力上：力量 50，其餘 50 分給三項、餘數給前面
    [Fact]
    public void Matchups_WeightedProfileGivesHalfToThatStat()
    {
        Assert.Equal(new BaseStats(50, 17, 17, 16), new BalanceStatProfile(BaseStat.Strength).Spread(100));
    }

    // 規格 Example「maximum health points of the reference character」的算法，用測試內容造一個推薦 22 級起的地區：
    // 測試戰士 350 + 50 × 21 = 1400；測試劍士用初階祖先戰士的 350，+ 57.5 × 21 = 1557.5 捨去；SP 兩者都是 60 + 3 × 21 = 123
    [Fact]
    public void Matchups_ReferenceCharacterMaximumsFollowTheJob()
    {
        var content = TestGameContent.Instance;
        var first = content.AllPlaces[0];
        var place = first with { Recommended = first.Recommended with { Minimum = 22 } };

        var warrior = BalanceReportService.ReferenceCharacter(content, content.GetJob("warrior"), place, BalanceStatProfile.Balanced);
        var swordsman = BalanceReportService.ReferenceCharacter(content, content.GetJob("berserker"), place, BalanceStatProfile.Balanced);

        Assert.Equal((1400, 123), (warrior.BaseMaxHealthPoints, warrior.BaseMaxManaPoints));
        Assert.Equal((1557, 123), (swordsman.BaseMaxHealthPoints, swordsman.BaseMaxManaPoints));
        Assert.Equal(warrior.Base, swordsman.Base);
    }

    // 每個職業每級只長力量 1 點：等級 n 的能力總和是 45 +（n − 1），範例要的能力值用建議等級湊出來
    private static readonly JsonGameContent OnePointPerLevel = EditedTestContent.Load(("jobs.json", root =>
    {
        foreach (var job in root["jobs"]!.AsArray())
        {
            foreach (var stat in new[] { "strength", "intelligence", "agility", "spirit" })
            {
                var points = stat == "strength" ? 1 : 0;
                job!["growth"]![stat] = new JsonArray(points, points);
            }
        }
    }));

    private static PlaceDefinition PlaceRecommendedFrom(int level)
    {
        var first = OnePointPerLevel.AllPlaces[0];
        return first with { Recommended = first.Recommended with { Minimum = level } };
    }

    // 規格 Scenario「Reference characters carry the battle ratings」：參考角色不穿裝備，八個值照職業權重。
    // 建議等級 58 的地區能力總和 102：均衡分配時力量、智力 26，敏捷、精神 25；
    // 戰士的命中＝力量 0.3＋敏捷 0.7（力量 26 加職業補正 10% 是 28.6 → 8.58＋17.5 → 26），物理暴擊抵抗＝力量 1（28.6 → 29），
    // 魔法暴擊＝智力 1（26），其餘五項是敏捷或精神 1
    [Fact]
    public void ReferenceCharacter_HasRatingsOfTheStats()
    {
        var warrior = OnePointPerLevel.GetJob("warrior") with
        {
            CombatWeights = CombatWeights.Default with { Hit = new StatWeights(0.3, 0, 0.7, 0) },
            Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, 10)],
        };
        var place = PlaceRecommendedFrom(58);

        var reference = BalanceReportService.ReferenceCharacter(OnePointPerLevel, warrior, place, BalanceStatProfile.Balanced);

        Assert.Equal((26, 26, 25, 25), (reference.Base.Strength, reference.Base.Intelligence, reference.Base.Agility, reference.Base.Spirit));
        Assert.Equal(new BattleRatings(26, 25, 25, 26, 29, 25, 25, 25), DerivedStats.From(reference, warrior, []).Ratings);
    }

    // 規格 Example「reference character's armor and hit」：力量 25、敏捷 20，職業力量 +10%、物理護甲 +10%，
    // 命中權重力量 0.3＋敏捷 0.7、物理護甲權重力量 0.2 → 命中 22（28 × 0.3 + 20 × 0.7）、物理護甲 7（28 × 0.2 = 5.6 → 6，× 1.1）；
    // 單挑用的戰鬥者（CombatBridge → DerivedStats）也是這兩個數字
    [Fact]
    public void ReferenceCharacter_HasBaseArmorAndWeightedHit()
    {
        var content = TestGameContent.Instance;
        var job = content.GetJob("warrior") with
        {
            CombatWeights = CombatWeights.Default with { Hit = new StatWeights(0.3, 0, 0.7, 0), PhysicalArmor = new StatWeights(0.2, 0, 0, 0) },
            Bonuses =
            [
                new JobBonus(JobBonusTarget.Strength, JobBonusKind.Percent, 10),
                new JobBonus(JobBonusTarget.PhysicalArmor, JobBonusKind.Percent, 10),
            ],
        };
        var reference = BalanceReportService.ReferenceCharacter(content, job, content.AllPlaces[0], BalanceStatProfile.Balanced)
            with { Base = new BaseStats(25, 0, 20, 0) };

        var derived = DerivedStats.From(reference, job, []);
        var combatant = CombatBridge.ToCombatant(reference, job, []);

        Assert.Equal((28, 22, 7), (derived.Stats.Strength, derived.Ratings.Hit, derived.PhysicalArmor));
        Assert.Equal((22, 7), (combatant.Hit, combatant.PhysicalArmor));
    }

    // 規格 Scenario「A job bonus changes that job's entries only」：草稿裡戰士加力量 +10%，只有戰士的職業對照改變
    [Fact]
    public void Matchups_AJobBonusChangesThatJobsEntriesOnly()
    {
        using var directories = new AdminContentDirectories();
        var options = new BalanceReportOptions(DuelsPerMonster: 3, SensitivityDuelsPerMonster: 1);
        var before = Service.Build(JsonGameContent.Load(directories.Official), options);
        Edit(directories, "jobs.json", root =>
            root["jobs"]!.AsArray().Single(job => job!["id"]!.GetValue<string>() == "warrior")!["bonuses"] =
                JsonNode.Parse("""[{"target": "Strength", "kind": "Percent", "value": 10}]"""));

        var after = Service.Build(JsonGameContent.Load(directories.Official), options);

        var changed = before.Matchups.Zip(after.Matchups).Where(pair => pair.First != pair.Second).Select(pair => pair.First.JobId).Distinct();
        Assert.Equal(["warrior"], changed);
    }

    // 規格 Example「reference character with a stat bonus」：參考能力力量 25、力量 +10% → 27.5 → 28；
    // 建議等級 6 的地區能力總和 50，偏力量的分配給力量一半（25）
    [Fact]
    public void ReferenceCharacter_AppliesTheJobBonus()
    {
        var job = OnePointPerLevel.GetJob("warrior") with { Bonuses = [new(JobBonusTarget.Strength, JobBonusKind.Percent, 10)] };

        var reference = BalanceReportService.ReferenceCharacter(OnePointPerLevel, job, PlaceRecommendedFrom(6), new BalanceStatProfile(BaseStat.Strength));

        Assert.Equal(25, reference.Base.Strength);
        Assert.Equal(28, DerivedStats.From(reference, job, []).Stats.Strength);
    }

    // 規格 Scenario「Equipment content does not change the entries」：測試劍不設需求、攻擊加到 999
    [Fact]
    public void Matchups_IgnoreEquipmentContent()
    {
        using var directories = new AdminContentDirectories();
        Edit(directories, "items.json", root =>
        {
            var sword = root["items"]!.AsArray().Single(item => item!["id"]!.GetValue<string>() == "test-sword")!;
            sword["bonus"] = new JsonObject { ["physicalAttack"] = 999 };
            sword.AsObject().Remove("requires");
        });
        var options = new BalanceReportOptions(DuelsPerMonster: 2, SensitivityDuelsPerMonster: 1);

        var official = Service.Build(TestGameContent.Instance, options);
        var content = JsonGameContent.Load(directories.Official);
        var changed = Service.Build(content, options);

        Assert.Equal(JsonSerializer.Serialize(official.Matchups), JsonSerializer.Serialize(changed.Matchups));
        AssertPlainExperienceUnchanged(content);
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
            new CreateCharacterCommand("基準", Sex: 1, Birth: 1, job.Id),
            job,
            content.StartingPlaceId,
            content.StartingSubPlace,
            start);
        var stats = BalanceStatProfile.Balanced.Spread(Enum.GetValues<BaseStat>().Sum(created.Base.Of));
        var derived = DerivedStats.From(created with { Base = stats }, job, [], bonus);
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
            [],
            place,
            content.EncountersOf(place.Id),
            content.GetItem,
            [new EquippedSkill(burst, burst.MaxLevel, Slot: 1), new EquippedSkill(ironSkin, ironSkin.MaxLevel, Slot: SkillLoadout.ActiveSlots + 1)],
            start,
            start.AddHours(BalanceReportService.SimulatedHours),
            new SeededRandom(BalanceReportService.Seed),
            proficiency: 0,
            masterySkillName: null,
            bonus);

        var report = new BalanceReportService().Build(new ReportContent(content),
            new BalanceReportOptions(DuelsPerMonster: 1, SensitivityDuelsPerMonster: 1));

        var plain = Assert.Single(report.Matchups);
        Assert.Equal((1, "warrior"), (plain.PlaceId, plain.JobId));
        // 固定種子的結果（3,517 勝，測試雪精 14、測試寒狼 28 等混合），比對的不是兩個 0；monster-levels 金錢不再擲骰、亂數序列錯開、升級改成回滿、暴擊也擲傷害骰後各重新釘過
        Assert.Equal((66_878, 3_517), (run.Summary.Experience, run.Summary.Wins));
        Assert.Equal(run.Summary.Experience / BalanceReportService.SimulatedHours, plain.ExpPerHour);
    }

    [Fact]
    public void Matchups_CoversEligiblePairsOnceWithoutAdventure()
    {
        var source = TestGameContent.Instance;
        var content = new ReportContent(source)
        {
            AllJobs = [source.GetJob("warrior"), source.GetJob("berserker")],
            AllPlaces = [source.GetPlace(1), source.GetPlace(1) with { Id = ReportContent.EmptyPlaceId }, source.GetPlace(2)],
        };
        var calls = new List<(int Place, string Job)>();
        var reports = new BalanceReportService(adventure =>
        {
            calls.Add((adventure.Place.Id, adventure.Job.Id));
            return 1_200;
        });

        var report = reports.Build(content, new BalanceReportOptions(DuelsPerMonster: 1, SensitivityDuelsPerMonster: 1));

        (int, string)[] expected = [(1, "warrior"), (1, "berserker"), (2, "warrior"), (2, "berserker")];
        Assert.Equal(expected, calls);
        Assert.Equal(expected, report.Matchups.Select(row => (row.PlaceId, row.JobId)));
        Assert.All(report.Matchups, row => Assert.Equal(150, row.ExpPerHour));
    }

    [Fact]
    public void Matchups_EveryJobOfEveryTierHasOneEntryPerPlace()
    {
        var content = TestGameContent.Instance;

        var report = Service.Build(content, new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1));

        // TestContent：所有有怪物的地點與各階職業，順序是地點再職業（內容順序）
        var places = content.AllPlaces.Where(place => content.EncountersOf(place.Id).Count > 0).Select(place => place.Id);
        var jobs = content.AllJobs.Select(job => job.Id).ToList();
        Assert.Contains(content.AllJobs, job => job.Tier > 1);
        Assert.Equal(
            places.SelectMany(placeId => jobs.Select(jobId => (placeId, jobId))),
            report.Matchups.Select(row => (row.PlaceId, row.JobId)));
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
        var options = new BalanceReportOptions(DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1);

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
        var first = Service.Build(TestGameContent.Instance, new BalanceReportOptions(BalanceSkillLevel.First, DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1)).Matchups;
        var max = Service.Build(TestGameContent.Instance, new BalanceReportOptions(BalanceSkillLevel.Max, DuelsPerMonster: 5, SensitivityDuelsPerMonster: 1)).Matchups;

        Assert.NotEqual(DuelMetrics(first, "warrior"), DuelMetrics(max, "warrior"));
    }

    [Fact]
    public void Sensitivities_OneEntryPerJobAndBaseStat()
    {
        var content = TestGameContent.Instance;

        var report = Service.Build(content, new BalanceReportOptions(DuelsPerMonster: 2, SensitivityDuelsPerMonster: 2));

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
}
