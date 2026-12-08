using System.Text.Json.Serialization;
using EndlessBattle.Application.Admin.Content;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Infrastructure.Content;

// items.json ↔ ItemRecord；數值為 0 的能力不寫，沒有的巢狀物件不寫
public sealed class ItemCodec : IContentCodec<ItemRecord>
{
    private const string ItemsFile = "items.json";

    public IReadOnlyList<string> FileNames { get; } = [ItemsFile];

    public IReadOnlyList<ItemRecord> Read(IReadOnlyDictionary<string, string> files) =>
        ContentFileJson.ReadArray<ItemEntry>(files[ItemsFile], ItemsFile, "items").Select(ToRecord).ToList();

    public IReadOnlyDictionary<string, string> Write(IReadOnlyList<ItemRecord> records, IReadOnlyDictionary<string, string> files) =>
        new Dictionary<string, string> { [ItemsFile] = ContentFileJson.WriteArray("items", records.Select(ToEntry)) };

    private static ItemRecord ToRecord(ItemEntry entry) => new()
    {
        Id = entry.Id,
        Name = entry.Name,
        Category = entry.Category,
        ConsumableKind = entry.Consumable,
        Bonus = ToStats(entry.Bonus),
        SupplyHitPoints = entry.SupplyHealthPoints,
        SupplySkillPoints = entry.SupplyManaPoints,
        Amount = entry.Amount,
        Requires = entry.Requires is { } requires
            ? new ItemRequirementRecord
            {
                Strength = requires.Strength ?? 0,
                Intelligence = requires.Intelligence ?? 0,
                Agility = requires.Agility ?? 0,
                Spirit = requires.Spirit ?? 0,
            }
            : null,
        Element = entry.Element is { } element ? ContentFileJson.ToElement(element, $"道具 {entry.Id}") : null,
        Holes = entry.Holes,
        RefineMax = entry.RefineMax,
        Price = entry.Price,
        ShopLevel = entry.ShopLevel,
        ShopSellable = entry.ShopSellable,
        Bound = entry.Bound == true,
        Refine = entry.Refine is { } refine
            ? new ItemRefineRecord
            {
                Level = refine.Level,
                Kind = refine.Kind,
                PhysicalAttack = ToRange(refine.PhysicalAttack, entry.Id),
                MagicAttack = ToRange(refine.MagicAttack, entry.Id),
                PhysicalArmor = ToRange(refine.PhysicalArmor, entry.Id),
                MagicArmor = ToRange(refine.MagicArmor, entry.Id),
                ArmorPenetration = ToRange(refine.ArmorPenetration, entry.Id),
                Strength = ToRange(refine.Strength, entry.Id),
                Intelligence = ToRange(refine.Intelligence, entry.Id),
                Agility = ToRange(refine.Agility, entry.Id),
                Spirit = ToRange(refine.Spirit, entry.Id),
                MaxHealthPoints = ToRange(refine.MaxHealthPoints, entry.Id),
                Hit = ToRange(refine.Hit, entry.Id),
                Evasion = ToRange(refine.Evasion, entry.Id),
                PhysicalCritical = ToRange(refine.PhysicalCritical, entry.Id),
                MagicCritical = ToRange(refine.MagicCritical, entry.Id),
                PhysicalCriticalResistance = ToRange(refine.PhysicalCriticalResistance, entry.Id),
                MagicCriticalResistance = ToRange(refine.MagicCriticalResistance, entry.Id),
                MagicResistance = ToRange(refine.MagicResistance, entry.Id),
                StatusResistance = ToRange(refine.StatusResistance, entry.Id),
            }
            : null,
        Stone = entry.Stone is { } stone
            ? new ItemStoneRecord
            {
                Random = stone.Random,
                Fixed = ToStats(stone.Fixed),
                Minimum = ToStats(stone.Min),
                Maximum = ToStats(stone.Max),
                BoxClass = stone.BoxClass,
            }
            : null,
        Key = entry.Key,
        Elixir = entry.Elixir is { } elixir
            ? new ItemElixirRecord { Kind = ToElixirKind(elixir.Kind, entry.Id), Multiplier = elixir.Multiplier, Seconds = elixir.Seconds }
            : null,
        WeaponSkill = entry.WeaponSkill is { } skill
            ? new ItemWeaponSkillRecord { SkillId = skill.SkillId, Level = skill.Level, ActivationRate = skill.Rate }
            : null,
    };

    private static ItemEntry ToEntry(ItemRecord record) => new()
    {
        Id = record.Id,
        Name = record.Name,
        Category = record.Category,
        Consumable = record.ConsumableKind,
        Bonus = ToStatsEntry(record.Bonus),
        SupplyHealthPoints = record.SupplyHitPoints,
        SupplyManaPoints = record.SupplySkillPoints,
        Amount = record.Amount,
        Requires = record.Requires is { } requires
            ? new RequirementEntry
            {
                Strength = OmitZero(requires.Strength),
                Intelligence = OmitZero(requires.Intelligence),
                Agility = OmitZero(requires.Agility),
                Spirit = OmitZero(requires.Spirit),
            }
            : null,
        Element = record.Element is { } element ? (int)element : null,
        Holes = record.Holes,
        RefineMax = record.RefineMax,
        Price = record.Price,
        ShopLevel = record.ShopLevel,
        ShopSellable = record.ShopSellable,
        Bound = record.Bound ? true : null,
        Refine = record.Refine is { } refine
            ? new RefineEntry
            {
                Level = refine.Level,
                Kind = refine.Kind,
                PhysicalAttack = FromRange(refine.PhysicalAttack),
                MagicAttack = FromRange(refine.MagicAttack),
                PhysicalArmor = FromRange(refine.PhysicalArmor),
                MagicArmor = FromRange(refine.MagicArmor),
                ArmorPenetration = FromRange(refine.ArmorPenetration),
                Strength = FromRange(refine.Strength),
                Intelligence = FromRange(refine.Intelligence),
                Agility = FromRange(refine.Agility),
                Spirit = FromRange(refine.Spirit),
                MaxHealthPoints = FromRange(refine.MaxHealthPoints),
                Hit = FromRange(refine.Hit),
                Evasion = FromRange(refine.Evasion),
                PhysicalCritical = FromRange(refine.PhysicalCritical),
                MagicCritical = FromRange(refine.MagicCritical),
                PhysicalCriticalResistance = FromRange(refine.PhysicalCriticalResistance),
                MagicCriticalResistance = FromRange(refine.MagicCriticalResistance),
                MagicResistance = FromRange(refine.MagicResistance),
                StatusResistance = FromRange(refine.StatusResistance),
            }
            : null,
        Stone = record.Stone is { } stone
            ? new StoneEntry
            {
                Random = stone.Random,
                Fixed = ToStatsEntry(stone.Fixed),
                Min = ToStatsEntry(stone.Minimum),
                Max = ToStatsEntry(stone.Maximum),
                BoxClass = stone.BoxClass,
            }
            : null,
        Key = record.Key,
        Elixir = record.Elixir is { } elixir
            ? new ElixirEntry { Kind = ElixirKindsInFile[elixir.Kind], Multiplier = elixir.Multiplier, Seconds = elixir.Seconds }
            : null,
        WeaponSkill = record.WeaponSkill is { } skill
            ? new WeaponSkillEntry { SkillId = skill.SkillId, Level = skill.Level, Rate = skill.ActivationRate }
            : null,
    };

    private static int? OmitZero(int value) => value == 0 ? null : value;

    private static ContentRange? ToRange(int[]? range, string itemId) =>
        range is null ? null : ContentFileJson.ToRange(range, $"道具 {itemId} 的精鍊");

    private static int[]? FromRange(ContentRange? range) => range is null ? null : ContentFileJson.FromRange(range);

    private static ItemStatsRecord? ToStats(StatsEntry? stats) => stats is null
        ? null
        : new ItemStatsRecord
        {
            Strength = stats.Strength ?? 0,
            Intelligence = stats.Intelligence ?? 0,
            Agility = stats.Agility ?? 0,
            Spirit = stats.Spirit ?? 0,
            PhysicalAttack = stats.PhysicalAttack ?? 0,
            MagicAttack = stats.MagicAttack ?? 0,
            PhysicalArmor = stats.PhysicalArmor ?? 0,
            MagicArmor = stats.MagicArmor ?? 0,
            MaxHealthPoints = stats.MaxHealthPoints ?? 0,
            ArmorPenetration = stats.ArmorPenetration ?? 0,
            Hit = stats.Hit ?? 0,
            Evasion = stats.Evasion ?? 0,
            PhysicalCritical = stats.PhysicalCritical ?? 0,
            MagicCritical = stats.MagicCritical ?? 0,
            PhysicalCriticalResistance = stats.PhysicalCriticalResistance ?? 0,
            MagicCriticalResistance = stats.MagicCriticalResistance ?? 0,
            MagicResistance = stats.MagicResistance ?? 0,
            StatusResistance = stats.StatusResistance ?? 0,
        };

    private static StatsEntry? ToStatsEntry(ItemStatsRecord? stats) => stats is null
        ? null
        : new StatsEntry
        {
            Strength = OmitZero(stats.Strength),
            Intelligence = OmitZero(stats.Intelligence),
            Agility = OmitZero(stats.Agility),
            Spirit = OmitZero(stats.Spirit),
            PhysicalAttack = OmitZero(stats.PhysicalAttack),
            MagicAttack = OmitZero(stats.MagicAttack),
            PhysicalArmor = OmitZero(stats.PhysicalArmor),
            MagicArmor = OmitZero(stats.MagicArmor),
            MaxHealthPoints = OmitZero(stats.MaxHealthPoints),
            ArmorPenetration = OmitZero(stats.ArmorPenetration),
            Hit = OmitZero(stats.Hit),
            Evasion = OmitZero(stats.Evasion),
            PhysicalCritical = OmitZero(stats.PhysicalCritical),
            MagicCritical = OmitZero(stats.MagicCritical),
            PhysicalCriticalResistance = OmitZero(stats.PhysicalCriticalResistance),
            MagicCriticalResistance = OmitZero(stats.MagicCriticalResistance),
            MagicResistance = OmitZero(stats.MagicResistance),
            StatusResistance = OmitZero(stats.StatusResistance),
        };

    // 屬性的宣告順序就是檔案的欄位順序
    // 內容檔能寫的密藥種類，與後台紀錄同名
    private static readonly Dictionary<ContentElixirKind, string> ElixirKindsInFile = new()
    {
        [ContentElixirKind.Experience] = "Experience",
        [ContentElixirKind.JobExperience] = "JobExperience",
        [ContentElixirKind.Attack] = "Attack",
        [ContentElixirKind.Magic] = "Magic",
        [ContentElixirKind.Defense] = "Defense",
        [ContentElixirKind.MagicDefense] = "MagicDefense",
    };

    private static ContentElixirKind ToElixirKind(string kind, string itemId) =>
        ElixirKindsInFile.FirstOrDefault(pair => pair.Value == kind) is { Value: not null } pair
            ? pair.Key
            : throw new GameContentException($"道具 {itemId} 的 elixir.kind 無法辨識：{kind}");

    private sealed record ElixirEntry
    {
        public required string Kind { get; init; }

        public required double Multiplier { get; init; }

        public required int Seconds { get; init; }
    }

    private sealed record ItemEntry
    {
        public required string Id { get; init; }

        public required string Name { get; init; }

        public required ItemCategory Category { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public ConsumableKind? Consumable { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public StatsEntry? Bonus { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? SupplyHealthPoints { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? SupplyManaPoints { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Amount { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public RequirementEntry? Requires { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Element { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Holes { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? RefineMax { get; init; }

        public required long Price { get; init; }

        public required int ShopLevel { get; init; }

        public required bool ShopSellable { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public bool? Bound { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public RefineEntry? Refine { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public StoneEntry? Stone { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public ItemKeyRecord? Key { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public ElixirEntry? Elixir { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public WeaponSkillEntry? WeaponSkill { get; init; }
    }

    private sealed record StatsEntry
    {
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Strength { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Intelligence { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Agility { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Spirit { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? PhysicalAttack { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? MagicAttack { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? PhysicalArmor { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? MagicArmor { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? MaxHealthPoints { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? ArmorPenetration { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Hit { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Evasion { get; init; }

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
    }

    private sealed record RequirementEntry
    {
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Strength { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Intelligence { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Agility { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? Spirit { get; init; }
    }

    // 欄位順序與內容檔相同：先四項能力，再攻防
    private sealed record RefineEntry
    {
        public required int Level { get; init; }

        public required int Kind { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? Strength { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? Intelligence { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? Agility { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? Spirit { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? PhysicalAttack { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? MagicAttack { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? PhysicalArmor { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? MagicArmor { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? MaxHealthPoints { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? ArmorPenetration { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? Hit { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? Evasion { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? PhysicalCritical { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? MagicCritical { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? PhysicalCriticalResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? MagicCriticalResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? MagicResistance { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int[]? StatusResistance { get; init; }
    }

    private sealed record StoneEntry
    {
        public required bool Random { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public StatsEntry? Fixed { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public StatsEntry? Min { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public StatsEntry? Max { get; init; }

        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? BoxClass { get; init; }
    }

    private sealed record WeaponSkillEntry
    {
        public required string SkillId { get; init; }

        public required int Level { get; init; }

        public required int Rate { get; init; }
    }
}
