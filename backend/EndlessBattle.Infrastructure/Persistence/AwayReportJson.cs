using System.Text.Json;
using System.Text.Json.Serialization;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.Progression;

namespace EndlessBattle.Infrastructure.Persistence;

// character_away_reports.gains 的形狀。鍵名寫死在這裡，Domain 改名不影響已存的報告；
// 沒有的欄位用預設值（之後加的欄位，舊報告讀得回來），代號一定要有。讀不懂丟 JsonException
internal static class AwayReportJson
{
    private static readonly JsonSerializerOptions Options = new() { RespectNullableAnnotations = true, Converters = { new JsonStringEnumConverter() } };

    public static string Serialize(AwayReport report) => JsonSerializer.Serialize(GainsJson.Of(report), Options);

    public static AwayReport Deserialize(DateTimeOffset startedAt, int levelBefore, string gains) =>
        (JsonSerializer.Deserialize<GainsJson>(gains, Options) ?? throw new JsonException("離開期間報告的收穫是空的")).ToDomain(startedAt, levelBefore);

    private sealed record GainsJson
    {
        [JsonPropertyName("summary")] public SummaryJson Summary { get; init; } = new();
        [JsonPropertyName("items")] public IReadOnlyList<ItemJson> Items { get; init; } = [];
        [JsonPropertyName("discardedItems")] public int DiscardedItems { get; init; }
        [JsonPropertyName("capped")] public bool Capped { get; init; }
        [JsonPropertyName("missionIds")] public IReadOnlyList<string> MissionIds { get; init; } = [];
        [JsonPropertyName("levelUps")] public LevelUpsJson? LevelUps { get; init; }
        [JsonPropertyName("mercenary")] public MercenaryJson? Mercenary { get; init; }

        public static GainsJson Of(AwayReport report) => new()
        {
            Summary = SummaryJson.Of(report.Summary),
            Items = report.Items.Select(item => new ItemJson { ItemId = item.ItemId, Quantity = item.Quantity }).ToList(),
            DiscardedItems = report.DiscardedItems,
            Capped = report.Capped,
            MissionIds = report.MissionIds,
            LevelUps = report.LevelUps is { } levelUps ? LevelUpsJson.Of(levelUps) : null,
            Mercenary = report.Mercenary is { } mercenary ? MercenaryJson.Of(mercenary) : null,
        };

        public AwayReport ToDomain(DateTimeOffset startedAt, int levelBefore) => new(
            startedAt,
            levelBefore,
            Summary.ToDomain(),
            Items.Select(item => new AwayItem(item.ItemId, item.Quantity)).ToList(),
            DiscardedItems,
            MissionIds,
            LevelUps?.ToDomain(),
            Mercenary?.ToDomain())
        {
            Capped = Capped,
        };
    }

    private sealed record ItemJson
    {
        [JsonPropertyName("itemId")] public required string ItemId { get; init; }
        [JsonPropertyName("quantity")] public int Quantity { get; init; }
    }

    private sealed record SummaryJson
    {
        [JsonPropertyName("fights")] public int Fights { get; init; }
        [JsonPropertyName("wins")] public int Wins { get; init; }
        [JsonPropertyName("losses")] public int Losses { get; init; }
        [JsonPropertyName("timeouts")] public int Timeouts { get; init; }
        [JsonPropertyName("experience")] public long Experience { get; init; }
        [JsonPropertyName("money")] public long Money { get; init; }
        [JsonPropertyName("proficiency")] public long Proficiency { get; init; }
        [JsonPropertyName("levelsGained")] public int LevelsGained { get; init; }
        [JsonPropertyName("skillsCast")] public int SkillsCast { get; init; }
        [JsonPropertyName("drops")] public int Drops { get; init; }
        [JsonPropertyName("potionsUsed")] public int PotionsUsed { get; init; }
        [JsonPropertyName("missionKills")] public int MissionKills { get; init; }
        [JsonPropertyName("escapes")] public int Escapes { get; init; }
        [JsonPropertyName("rests")] public int Rests { get; init; }
        [JsonPropertyName("restCost")] public long RestCost { get; init; }
        [JsonPropertyName("restPenalties")] public int RestPenalties { get; init; }

        public static SummaryJson Of(AdvanceSummary summary) => new()
        {
            Fights = summary.Fights,
            Wins = summary.Wins,
            Losses = summary.Losses,
            Timeouts = summary.Timeouts,
            Experience = summary.Experience,
            Money = summary.Money,
            Proficiency = summary.Proficiency,
            LevelsGained = summary.LevelsGained,
            SkillsCast = summary.SkillsCast,
            Drops = summary.Drops,
            PotionsUsed = summary.PotionsUsed,
            MissionKills = summary.MissionKills,
            Escapes = summary.Escapes,
            Rests = summary.Rests,
            RestCost = summary.RestCost,
            RestPenalties = summary.RestPenalties,
        };

        public AdvanceSummary ToDomain() => new(
            Fights, Wins, Losses, Timeouts, Experience, Money, Proficiency, LevelsGained, SkillsCast,
            Drops, PotionsUsed, MissionKills, Escapes, Rests, RestCost, RestPenalties);
    }

    private sealed record LevelUpsJson
    {
        [JsonPropertyName("levelBefore")] public int LevelBefore { get; init; }
        [JsonPropertyName("levelAfter")] public int LevelAfter { get; init; }
        [JsonPropertyName("growth")] public GrowthJson Growth { get; init; } = new();
        [JsonPropertyName("maxHealthPointsGrowth")] public int MaxHealthPointsGrowth { get; init; }
        [JsonPropertyName("maxManaPointsGrowth")] public int MaxManaPointsGrowth { get; init; }
        [JsonPropertyName("jobId")] public required string JobId { get; init; }
        [JsonPropertyName("proficiencyBefore")] public long ProficiencyBefore { get; init; }
        [JsonPropertyName("proficiency")] public long Proficiency { get; init; }

        public static LevelUpsJson Of(LevelUpTotals totals) => new()
        {
            LevelBefore = totals.LevelBefore,
            LevelAfter = totals.LevelAfter,
            Growth = new GrowthJson
            {
                Strength = totals.Growth.Strength,
                Intelligence = totals.Growth.Intelligence,
                Agility = totals.Growth.Agility,
                Spirit = totals.Growth.Spirit,
            },
            MaxHealthPointsGrowth = totals.MaxHealthPointsGrowth,
            MaxManaPointsGrowth = totals.MaxManaPointsGrowth,
            JobId = totals.JobId,
            ProficiencyBefore = totals.ProficiencyBefore,
            Proficiency = totals.Proficiency,
        };

        public LevelUpTotals ToDomain() => new(
            LevelBefore, LevelAfter, new BaseStats(Growth.Strength, Growth.Intelligence, Growth.Agility, Growth.Spirit),
            MaxHealthPointsGrowth, MaxManaPointsGrowth, JobId, ProficiencyBefore, Proficiency);
    }

    private sealed record GrowthJson
    {
        [JsonPropertyName("strength")] public int Strength { get; init; }
        [JsonPropertyName("intelligence")] public int Intelligence { get; init; }
        [JsonPropertyName("agility")] public int Agility { get; init; }
        [JsonPropertyName("spirit")] public int Spirit { get; init; }
    }

    private sealed record MercenaryJson
    {
        [JsonPropertyName("mercenaryId")] public required string MercenaryId { get; init; }
        [JsonPropertyName("name")] public required string Name { get; init; }
        [JsonPropertyName("fights")] public int Fights { get; init; }
        [JsonPropertyName("wins")] public int Wins { get; init; }
        [JsonPropertyName("experience")] public long Experience { get; init; }
        [JsonPropertyName("money")] public long Money { get; init; }
        [JsonPropertyName("levelsGained")] public int LevelsGained { get; init; }
        [JsonPropertyName("remaining")] public int Remaining { get; init; }
        [JsonPropertyName("dismissed")] public bool Dismissed { get; init; }
        [JsonPropertyName("recent")] public IReadOnlyList<FightJson> Recent { get; init; } = [];

        public static MercenaryJson Of(MercenaryReport report) => new()
        {
            MercenaryId = report.MercenaryId,
            Name = report.Name,
            Fights = report.Fights,
            Wins = report.Wins,
            Experience = report.Experience,
            Money = report.Money,
            LevelsGained = report.LevelsGained,
            Remaining = report.Remaining,
            Dismissed = report.Dismissed,
            Recent = report.Recent.Select(FightJson.Of).ToList(),
        };

        public MercenaryReport ToDomain() => new(
            MercenaryId, Name, Fights, Wins, Experience, Money, LevelsGained, Remaining, Dismissed, Recent.Select(fight => fight.ToDomain()).ToList());
    }

    private sealed record FightJson
    {
        [JsonPropertyName("at")] public required DateTimeOffset At { get; init; }
        [JsonPropertyName("monsterId")] public required string MonsterId { get; init; }
        [JsonPropertyName("result")] public required MercenaryFightResult Result { get; init; }
        [JsonPropertyName("experience")] public long Experience { get; init; }
        [JsonPropertyName("money")] public long Money { get; init; }
        [JsonPropertyName("drops")] public IReadOnlyList<string> Drops { get; init; } = [];

        public static FightJson Of(MercenaryFight fight) => new()
        {
            At = fight.At,
            MonsterId = fight.MonsterId,
            Result = fight.Result,
            Experience = fight.Experience,
            Money = fight.Money,
            Drops = fight.Drops,
        };

        public MercenaryFight ToDomain() => new(At, MonsterId, Result, Experience, Money, Drops);
    }
}
