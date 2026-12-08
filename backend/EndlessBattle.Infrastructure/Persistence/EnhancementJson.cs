using System.Text.Json;
using System.Text.Json.Serialization;
using EndlessBattle.Domain.Items;

namespace EndlessBattle.Infrastructure.Persistence;

// 精鍊加成與鑲嵌魔石存成 JSON 欄位；空值或全 0 存 NULL
// 儲存格式的鍵與 Domain 的命名脫鉤
internal static class EnhancementJson
{
    private static readonly JsonSerializerOptions Options = new(JsonSerializerDefaults.Web);

    public static string? SerializeBonus(StatBonus bonus) =>
        bonus == StatBonus.Zero ? null : JsonSerializer.Serialize(StoredStatBonus.From(bonus), Options);

    public static StatBonus DeserializeBonus(string? json) =>
        json is null ? StatBonus.Zero : JsonSerializer.Deserialize<StoredStatBonus>(json, Options)!.ToDomain();

    public static string? SerializeSockets(IReadOnlyList<SocketedStone> sockets) =>
        sockets.Count == 0 ? null : JsonSerializer.Serialize(sockets.Select(StoredSocket.From).ToList(), Options);

    public static IReadOnlyList<SocketedStone> DeserializeSockets(string? json) =>
        json is null ? [] : JsonSerializer.Deserialize<List<StoredSocket>>(json, Options)!.Select(socket => socket.ToDomain()).ToList();

    // 寫入只用新鍵；讀取也認得能力值七改四之前的鍵，照內容的換算規則併入：
    // 生命 ×25 併入 HP 上限、體質併入物理護甲、信仰併入魔法護甲、魅力（au）改叫精神
    private sealed record StoredStatBonus(
        [property: JsonPropertyName("str")] int Str,
        [property: JsonPropertyName("smart")] int Smart,
        [property: JsonPropertyName("agi")] int Agi,
        [property: JsonPropertyName("spirit")] int Spirit,
        [property: JsonPropertyName("at")] int At,
        [property: JsonPropertyName("mat")] int Mat,
        [property: JsonPropertyName("df")] int Df,
        [property: JsonPropertyName("mdf")] int Mdf,
        [property: JsonPropertyName("hpMax")] int HpMax)
    {
        private const int HealthPointsPerLife = 25;

        // 後來加的（穿甲與八個戰鬥值）：沒有的舊資料讀成 0；是 0 時不寫，既有資料的形狀不變
        [JsonPropertyName("armorPenetration"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int ArmorPenetration { get; init; }

        [JsonPropertyName("hit"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int Hit { get; init; }

        [JsonPropertyName("evasion"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int Evasion { get; init; }

        [JsonPropertyName("physicalCritical"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int PhysicalCritical { get; init; }

        [JsonPropertyName("magicCritical"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int MagicCritical { get; init; }

        [JsonPropertyName("physicalCriticalResistance"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int PhysicalCriticalResistance { get; init; }

        [JsonPropertyName("magicCriticalResistance"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int MagicCriticalResistance { get; init; }

        [JsonPropertyName("magicResistance"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int MagicResistance { get; init; }

        [JsonPropertyName("statusResistance"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public int StatusResistance { get; init; }

        [JsonPropertyName("life"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? EarlierLife { get; init; }

        [JsonPropertyName("vit"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? EarlierVitality { get; init; }

        [JsonPropertyName("au"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? EarlierCharisma { get; init; }

        [JsonPropertyName("be"), JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public int? EarlierFaith { get; init; }

        public static StoredStatBonus From(StatBonus bonus) => new(
            bonus.Strength, bonus.Intelligence, bonus.Agility, bonus.Spirit, bonus.Attack, bonus.MagicAttack, bonus.Defense, bonus.MagicDefense, bonus.MaxHealthPoints)
        {
            ArmorPenetration = bonus.ArmorPenetration,
            Hit = bonus.Hit,
            Evasion = bonus.Evasion,
            PhysicalCritical = bonus.PhysicalCritical,
            MagicCritical = bonus.MagicCritical,
            PhysicalCriticalResistance = bonus.PhysicalCriticalResistance,
            MagicCriticalResistance = bonus.MagicCriticalResistance,
            MagicResistance = bonus.MagicResistance,
            StatusResistance = bonus.StatusResistance,
        };

        public StatBonus ToDomain() => new(
            Str,
            Smart,
            Agi,
            Spirit + (EarlierCharisma ?? 0),
            At,
            Mat,
            Df + (EarlierVitality ?? 0),
            Mdf + (EarlierFaith ?? 0),
            HpMax + (EarlierLife ?? 0) * HealthPointsPerLife,
            ArmorPenetration,
            Hit, Evasion, PhysicalCritical, MagicCritical, PhysicalCriticalResistance, MagicCriticalResistance, MagicResistance, StatusResistance);
    }

    private sealed record StoredSocket(
        [property: JsonPropertyName("hole")] int Hole,
        [property: JsonPropertyName("stoneId")] string StoneId,
        [property: JsonPropertyName("rolled")] StoredStatBonus Rolled)
    {
        public static StoredSocket From(SocketedStone socket) => new(socket.Hole, socket.StoneId, StoredStatBonus.From(socket.Rolled));

        public SocketedStone ToDomain() => new(Hole, StoneId, Rolled.ToDomain());
    }
}
