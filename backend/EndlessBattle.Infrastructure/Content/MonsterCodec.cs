using System.Text.Json.Serialization;
using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Infrastructure.Content;

// monsters.json 與 monster-skills.json ↔ MonsterRecord；關聯表寫回時依怪物順序重新產生
public sealed class MonsterCodec : IContentCodec<MonsterRecord>
{
    private const string MonstersFile = "monsters.json";
    private const string SkillsFile = "monster-skills.json";

    public IReadOnlyList<string> FileNames { get; } = [MonstersFile, SkillsFile];

    public IReadOnlyList<MonsterRecord> Read(IReadOnlyDictionary<string, string> files)
    {
        var monsters = ContentFileJson.ReadArray<MonsterEntry>(files[MonstersFile], MonstersFile, "monsters");
        var rows = ContentFileJson.ReadArray<MonsterSkillEntry>(files[SkillsFile], SkillsFile, "monsterSkills");
        var orphan = rows.FirstOrDefault(row => monsters.All(monster => monster.Id != row.MonsterId));
        if (orphan is not null)
        {
            throw new GameContentException($"{SkillsFile} 引用了不存在的怪物：{orphan.MonsterId}");
        }

        var skillsByMonster = rows.ToLookup(row => row.MonsterId);
        return monsters.Select(monster => ToRecord(monster, skillsByMonster[monster.Id])).ToList();
    }

    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<MonsterRecord> records, IReadOnlyDictionary<string, string> files) =>
        new Dictionary<string, string>
        {
            [MonstersFile] = ContentFileJson.WriteArray("monsters", records.Select(ToEntry)),
            [SkillsFile] = ContentFileJson.WriteArray(
                "monsterSkills",
                records.SelectMany(record => record.Skills.Select(skill => new MonsterSkillEntry
                {
                    MonsterId = record.Id,
                    SkillId = skill.SkillId,
                    Level = skill.Level,
                    Rate = skill.ActivationRate,
                }))),
        };

    private static MonsterRecord ToRecord(MonsterEntry entry, IEnumerable<MonsterSkillEntry> skills) => new()
    {
        Id = entry.Id,
        Name = entry.Name,
        HitPoints = entry.HealthPoints,
        SkillPoints = entry.ManaPoints,
        PhysicalDamage = entry.PhysicalDamage,
        MagicDamage = entry.MagicDamage,
        PhysicalArmor = entry.PhysicalArmor,
        MagicArmor = entry.MagicArmor,
        Hit = entry.Hit,
        Evasion = entry.Evasion,
        Stability = entry.Stability,
        ArmorPenetration = entry.ArmorPenetration,
        PhysicalCritical = entry.PhysicalCritical,
        MagicCritical = entry.MagicCritical,
        PhysicalCriticalResistance = entry.PhysicalCriticalResistance,
        MagicCriticalResistance = entry.MagicCriticalResistance,
        MagicResistance = entry.MagicResistance,
        StatusResistance = entry.StatusResistance,
        Strength = entry.Strength,
        Intelligence = entry.Intelligence,
        Agility = entry.Agility,
        Spirit = entry.Spirit,
        Element = ContentFileJson.ToElement(entry.Element, $"怪物 {entry.Id}"),
        EncounterRate = entry.EncounterRate,
        Experience = entry.Experience,
        Money = entry.Money,
        Drops = entry.Drops.Select(DropFileEntry.ToRecord).ToList(),
        Stars = entry.Stars?.Select(star => new MonsterStarRecord { Star = star.Star, Drops = star.Drops.Select(DropFileEntry.ToRecord).ToList() }).ToList() ?? [],
        Skills = skills.Select(skill => new MonsterSkillRecord { SkillId = skill.SkillId, Level = skill.Level, ActivationRate = skill.Rate }).ToList(),
        ExclusiveMissionId = entry.MissionId,
        IsNpc = entry.Npc == true,
        NpcMessage = entry.NpcMessage,
        Rarity = ContentFileJson.ToRarity(entry.Rarity, entry.Id),
        Hatchable = entry.Hatchable,
    };

    private static MonsterEntry ToEntry(MonsterRecord record) => new()
    {
        Id = record.Id,
        Name = record.Name,
        HealthPoints = Plain(record.HitPoints),
        ManaPoints = Plain(record.SkillPoints),
        PhysicalDamage = Plain(record.PhysicalDamage),
        MagicDamage = Plain(record.MagicDamage),
        PhysicalArmor = Plain(record.PhysicalArmor),
        MagicArmor = Plain(record.MagicArmor),
        Hit = Plain(record.Hit),
        Evasion = Plain(record.Evasion),
        Stability = record.Stability,
        ArmorPenetration = record.ArmorPenetration,
        PhysicalCritical = Plain(record.PhysicalCritical),
        MagicCritical = Plain(record.MagicCritical),
        PhysicalCriticalResistance = Plain(record.PhysicalCriticalResistance),
        MagicCriticalResistance = Plain(record.MagicCriticalResistance),
        MagicResistance = Plain(record.MagicResistance),
        StatusResistance = Plain(record.StatusResistance),
        Agility = Plain(record.Agility),
        Spirit = Plain(record.Spirit),
        Element = (int)record.Element,
        EncounterRate = record.EncounterRate,
        Experience = Plain(record.Experience),
        Money = Plain(record.Money),
        Drops = record.Drops.Select(DropFileEntry.From).ToList(),
        Stars = record.Stars.Count == 0
            ? null
            : record.Stars.OrderBy(star => star.Star).Select(star => new MonsterStarEntry { Star = star.Star, Drops = star.Drops.Select(DropFileEntry.From).ToList() }).ToList(),
        Strength = Plain(record.Strength),
        Intelligence = Plain(record.Intelligence),
        MissionId = record.ExclusiveMissionId,
        Npc = record.IsNpc ? true : null,
        NpcMessage = record.NpcMessage,
        Rarity = record.Rarity?.ToString(),
        Hatchable = record.Hatchable,
    };

    private static decimal Plain(decimal value) => ContentFileJson.Plain(value);

    private static decimal? Plain(decimal? value) => value is { } given ? Plain(given) : null;

    // 屬性的宣告順序就是檔案的欄位順序
    private sealed record MonsterEntry
    {
        public required string Id { get; init; }

        public required string Name { get; init; }

        public required decimal HealthPoints { get; init; }

        public required decimal ManaPoints { get; init; }

        public required decimal PhysicalDamage { get; init; }

        public required decimal MagicDamage { get; init; }

        public required decimal PhysicalArmor { get; init; }

        public required decimal MagicArmor { get; init; }

        public required decimal Agility { get; init; }

        public required decimal Spirit { get; init; }

        public required int Element { get; init; }

        public required int EncounterRate { get; init; }

        public required decimal Experience { get; init; }

        public required decimal Money { get; init; }

        public required IReadOnlyList<DropFileEntry> Drops { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public IReadOnlyList<MonsterStarEntry>? Stars { get; init; }

        public required decimal Strength { get; init; }

        public required decimal Intelligence { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public decimal? Hit { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public decimal? Evasion { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Stability { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? ArmorPenetration { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public decimal? PhysicalCritical { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public decimal? MagicCritical { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public decimal? PhysicalCriticalResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public decimal? MagicCriticalResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public decimal? MagicResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public decimal? StatusResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? MissionId { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public bool? Npc { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? NpcMessage { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? Rarity { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public bool? Hatchable { get; init; }
    }

    private sealed record MonsterStarEntry
    {
        public required int Star { get; init; }

        public required IReadOnlyList<DropFileEntry> Drops { get; init; }
    }

    private sealed record MonsterSkillEntry
    {
        public required string MonsterId { get; init; }

        public required string SkillId { get; init; }

        public required int Level { get; init; }

        public required int Rate { get; init; }
    }
}
