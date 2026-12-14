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
        Drops = entry.Drops.Select(drop => new MonsterDropRecord { ItemId = drop.ItemId, DropRarity = drop.DropRarity }).ToList(),
        Skills = skills.Select(skill => new MonsterSkillRecord { SkillId = skill.SkillId, Level = skill.Level, ActivationRate = skill.Rate }).ToList(),
        ExclusiveMissionId = entry.MissionId,
        IsNpc = entry.Npc == true,
        NpcMessage = entry.NpcMessage,
        Rarity = entry.Rarity switch
        {
            null => null,
            var value when Enum.TryParse<MonsterRarity>(value, ignoreCase: true, out var rarity) && Enum.IsDefined(rarity) => rarity,
            var value => throw new GameContentException($"怪物 {entry.Id} 的 rarity 無法辨識：{value}"),
        },
        Hatchable = entry.Hatchable,
    };

    private static MonsterEntry ToEntry(MonsterRecord record) => new()
    {
        Id = record.Id,
        Name = record.Name,
        HealthPoints = record.HitPoints,
        ManaPoints = record.SkillPoints,
        PhysicalDamage = record.PhysicalDamage,
        MagicDamage = record.MagicDamage,
        PhysicalArmor = record.PhysicalArmor,
        MagicArmor = record.MagicArmor,
        Hit = record.Hit,
        Evasion = record.Evasion,
        Stability = record.Stability,
        ArmorPenetration = record.ArmorPenetration,
        PhysicalCritical = record.PhysicalCritical,
        MagicCritical = record.MagicCritical,
        PhysicalCriticalResistance = record.PhysicalCriticalResistance,
        MagicCriticalResistance = record.MagicCriticalResistance,
        MagicResistance = record.MagicResistance,
        StatusResistance = record.StatusResistance,
        Agility = record.Agility,
        Spirit = record.Spirit,
        Element = (int)record.Element,
        EncounterRate = record.EncounterRate,
        Experience = record.Experience,
        Money = record.Money,
        Drops = record.Drops.Select(drop => new MonsterDropEntry { ItemId = drop.ItemId, DropRarity = drop.DropRarity }).ToList(),
        Strength = record.Strength,
        Intelligence = record.Intelligence,
        MissionId = record.ExclusiveMissionId,
        Npc = record.IsNpc ? true : null,
        NpcMessage = record.NpcMessage,
        Rarity = record.Rarity?.ToString(),
        Hatchable = record.Hatchable,
    };

    // 屬性的宣告順序就是檔案的欄位順序
    private sealed record MonsterEntry
    {
        public required string Id { get; init; }

        public required string Name { get; init; }

        public required int HealthPoints { get; init; }

        public required int ManaPoints { get; init; }

        public required int PhysicalDamage { get; init; }

        public required int MagicDamage { get; init; }

        public required int PhysicalArmor { get; init; }

        public required int MagicArmor { get; init; }

        public required int Agility { get; init; }

        public required int Spirit { get; init; }

        public required int Element { get; init; }

        public required int EncounterRate { get; init; }

        public required int Experience { get; init; }

        public required int Money { get; init; }

        public required IReadOnlyList<MonsterDropEntry> Drops { get; init; }

        public required int Strength { get; init; }

        public required int Intelligence { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Hit { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Evasion { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Stability { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? ArmorPenetration { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? PhysicalCritical { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? MagicCritical { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? PhysicalCriticalResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? MagicCriticalResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? MagicResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? StatusResistance { get; init; }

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

    private sealed record MonsterDropEntry
    {
        public required string ItemId { get; init; }

        public required int DropRarity { get; init; }
    }

    private sealed record MonsterSkillEntry
    {
        public required string MonsterId { get; init; }

        public required string SkillId { get; init; }

        public required int Level { get; init; }

        public required int Rate { get; init; }
    }
}
