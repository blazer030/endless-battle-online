using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Domain.Items;

public sealed record StatBonus(
    int Strength,
    int Intelligence,
    int Agility,
    int Spirit,
    int Attack,
    int MagicAttack,
    int Defense,
    int MagicDefense,
    int MaxHealthPoints = 0,
    int ArmorPenetration = 0,
    int Hit = 0,
    int Evasion = 0,
    int PhysicalCritical = 0,
    int MagicCritical = 0,
    int PhysicalCriticalResistance = 0,
    int MagicCriticalResistance = 0,
    int MagicResistance = 0,
    int StatusResistance = 0)
{
    public static StatBonus Zero { get; } = new(0, 0, 0, 0, 0, 0, 0, 0);

    // 加在八個戰鬥值上的部分
    public BattleRatings Ratings => new(
        Hit, Evasion, PhysicalCritical, MagicCritical, PhysicalCriticalResistance, MagicCriticalResistance, MagicResistance, StatusResistance);

    // 只加四項能力
    public BaseStats AddTo(BaseStats stats) => new(
        Strength: stats.Strength + Strength,
        Intelligence: stats.Intelligence + Intelligence,
        Agility: stats.Agility + Agility,
        Spirit: stats.Spirit + Spirit);

    public static StatBonus operator +(StatBonus left, StatBonus right) => new(
        left.Strength + right.Strength,
        left.Intelligence + right.Intelligence,
        left.Agility + right.Agility,
        left.Spirit + right.Spirit,
        left.Attack + right.Attack,
        left.MagicAttack + right.MagicAttack,
        left.Defense + right.Defense,
        left.MagicDefense + right.MagicDefense,
        left.MaxHealthPoints + right.MaxHealthPoints,
        left.ArmorPenetration + right.ArmorPenetration,
        left.Hit + right.Hit,
        left.Evasion + right.Evasion,
        left.PhysicalCritical + right.PhysicalCritical,
        left.MagicCritical + right.MagicCritical,
        left.PhysicalCriticalResistance + right.PhysicalCriticalResistance,
        left.MagicCriticalResistance + right.MagicCriticalResistance,
        left.MagicResistance + right.MagicResistance,
        left.StatusResistance + right.StatusResistance);
}

// 裝備需求只比對這四項裸點
public sealed record EquipmentRequirement(int Strength, int Intelligence, int Agility, int Spirit)
{
    public static EquipmentRequirement None { get; } = new(0, 0, 0, 0);
}

// 精鍊成功時各能力在 [Min, Max] 擲骰累加；null 表示不加該能力
public sealed record RefineStoneSpec(
    int Level,
    int Kind,
    StatRange? Attack,
    StatRange? MagicAttack,
    StatRange? Defense,
    StatRange? MagicDefense,
    StatRange? Strength,
    StatRange? Intelligence,
    StatRange? Agility,
    StatRange? Spirit,
    StatRange? MaxHealthPoints = null,
    StatRange? ArmorPenetration = null,
    StatRange? Hit = null,
    StatRange? Evasion = null,
    StatRange? PhysicalCritical = null,
    StatRange? MagicCritical = null,
    StatRange? PhysicalCriticalResistance = null,
    StatRange? MagicCriticalResistance = null,
    StatRange? MagicResistance = null,
    StatRange? StatusResistance = null);

// 固定魔石取 Fixed；隨機魔石鑲嵌當下各能力在 [Min, Max] 擲骰。BoxClass 1～3 是魔石寶箱的等級，0 不會從寶箱出現
public sealed record StoneSpec(bool Random, StatBonus Fixed, StatBonus? Min, StatBonus? Max, int BoxClass = 0);

// 禁區鑰匙：進入 PlaceId 後可停留 Seconds 秒
public sealed record AreaKeySpec(int PlaceId, int Seconds);

// 武器附帶的技能：Rate 是發動率，取代技能的 Chance 條件；SkillName 在內容載入時填入
public sealed record WeaponSkillSpec(string SkillId, int Level, int Rate)
{
    public string SkillName { get; init; } = "";
}

public sealed record ItemDefinition(
    string Id,
    string Name,
    ItemCategory Category,
    ConsumableKind Consumable,
    StatBonus Bonus,
    int SupplyHealthPoints,
    int SupplyManaPoints,
    int Amount, // 消耗品的數值，意義依 ConsumableKind
    EquipmentRequirement Requires,
    string? JobId,
    int Holes,
    int RefineMax,
    long Price,
    int ShopLevel,
    bool ShopSellable,
    bool Bound,
    RefineStoneSpec? Refine,
    StoneSpec? Stone,
    AreaKeySpec? Key = null,
    ElixirSpec? Elixir = null)
{
    public WeaponSkillSpec? WeaponSkill { get; init; }

    // 寵物蛋孵得出哪個地點的怪（規格 region-eggs「Each place has one region egg」）；其他道具為 null
    public int? EggPlaceId { get; init; }

    public bool IsEquipment => Category is ItemCategory.Weapon or ItemCategory.Head or ItemCategory.Body
        or ItemCategory.Hand or ItemCategory.Foot or ItemCategory.Accessory;

    public bool Stackable => !IsEquipment;
}
