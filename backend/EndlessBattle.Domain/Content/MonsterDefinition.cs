using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Domain.Content;

// 欄位對應 WOG 怪物資料：Element 0 為無屬性、1～6 對應六屬性；Meet 為遇敵率（0～100）
// 會隨等級放大的數值用 decimal，內容可以寫一位小數；放大後（MonsterLevel.AtLevel）一律是整數
// 數值都是 Lv 1 的樣子，遇到時照遭遇列擲出的等級放大（MonsterLevel.AtLevel）；在哪裡遇到由遭遇清單決定
// MissionId 非 null 為任務怪（WOG m_mission）：只在該任務進行中才會遇到
// Strength、Intelligence 給預設權重（物理暴擊抵抗、魔法暴擊）與技能的「能力比對手高」條件比較；自訂怪物沒寫時為 0
public sealed record MonsterDefinition(
    string Id,
    string Name,
    decimal HealthPoints,
    decimal ManaPoints,
    decimal Attack,
    decimal MagicAttack,
    decimal Defense,
    decimal MagicDefense,
    decimal Agility,
    decimal Spirit,
    int Element,
    int Meet,
    IReadOnlyList<DropEntry>? Drops = null,
    string? MissionId = null,
    decimal Strength = 0,
    decimal Intelligence = 0)
{
    public IReadOnlyList<DropEntry> Drops { get; init; } = Drops ?? [];

    // 照星數各有一份的設定；沒有設定的星數照原本的
    public IReadOnlyList<MonsterStarSettings> Stars { get; init; } = [];

    // 大區選第 star 顆星時這隻怪的掉落；要讀怪物的掉落一律走這裡
    public IReadOnlyList<DropEntry> DropsAtStar(int star) => Stars.FirstOrDefault(settings => settings.Star == star)?.Drops ?? Drops;

    // 打倒的基礎經驗（內容的固定值，不看角色等級、不擲骰）
    public required decimal Experience { get; init; }

    // 打贏的基本金錢（Lv 1 的值，遇到時乘等級倍率）
    public decimal Money { get; init; }

    // NPC（WOG m_npc）：遇到時不戰鬥，只推進任務；HP、敏捷可以是 0。NpcMessage 是遭遇時顯示的原版訊息，可以沒有
    public bool Npc { get; init; }

    public string? NpcMessage { get; init; }

    // 戰鬥用的可選欄位：沒寫的戰鬥值由四項能力乘預設權重（CombatWeights.Default）算，穩定度 70，穿甲 0
    public decimal? Hit { get; init; }

    public decimal? Evasion { get; init; }

    public decimal? PhysicalCritical { get; init; }

    public decimal? MagicCritical { get; init; }

    public decimal? PhysicalCriticalResistance { get; init; }

    public decimal? MagicCriticalResistance { get; init; }

    public decimal? MagicResistance { get; init; }

    public decimal? StatusResistance { get; init; }

    public int? Stability { get; init; }

    public int? ArmorPenetration { get; init; }

    // 會隨等級放大的數值最多寫到小數一位；內容載入與後台存檔前的檢查共用
    public static bool HasAllowedDecimals(decimal value) => decimal.Round(value, 1) == value;

    // 內容寫的稀有度與可否孵化，沒寫時為 null（規格 region-eggs「Monsters carry a rarity and a hatchable flag」）
    public MonsterRarity? StatedRarity { get; init; }

    public bool? StatedHatchable { get; init; }

    public MonsterRarity Rarity => RarityOf(StatedRarity, Meet);

    public bool Hatchable => CanHatch(MissionId, StatedHatchable);

    // 沒寫稀有度時：遇敵率 0 是 Common、其他 Uncommon
    public static MonsterRarity RarityOf(MonsterRarity? stated, int encounterRate) =>
        stated ?? (encounterRate == 0 ? MonsterRarity.Common : MonsterRarity.Uncommon);

    // 任務怪一律孵不出來；其他沒寫時可孵
    public static bool CanHatch(string? missionId, bool? stated) => missionId is null && (stated ?? true);

    // 技能與發動率來自 monster-skills.json，載入時解析好；沒有技能時為空
    public IReadOnlyList<EquippedSkill> Skills { get; init; } = [];
}

// Topr 對應 WOG 的掉落分母基數：實際分母為 ⌊Topr × 0.9⌋，越大越難掉。
// 遇到時的怪物等級（含星數加級）不在 MinimumMonsterLevel～MaximumMonsterLevel 內時跳過這一筆；null 的那一端不限
public sealed record DropEntry(string ItemId, int Topr, int? MinimumMonsterLevel = null, int? MaximumMonsterLevel = null)
{
    public bool DropsAt(int monsterLevel) => monsterLevel >= (MinimumMonsterLevel ?? monsterLevel) && monsterLevel <= (MaximumMonsterLevel ?? monsterLevel);

    // 怪物等級在 minimumLevel～maximumLevel 時，有沒有一級會掉
    public bool DropsWithin(int minimumLevel, int maximumLevel) => maximumLevel >= (MinimumMonsterLevel ?? maximumLevel) && minimumLevel <= (MaximumMonsterLevel ?? minimumLevel);

    // 等級範圍寫錯時是哪個欄位、怎麼錯；內容載入與後台存檔前的檢查共用
    public (string Field, string Message)? FindLevelProblem() => this switch
    {
        { MinimumMonsterLevel: < 1 } => ("minimumMonsterLevel", "minimumMonsterLevel 必須至少 1"),
        { MaximumMonsterLevel: < 1 } => ("maximumMonsterLevel", "maximumMonsterLevel 必須至少 1"),
        _ when MinimumMonsterLevel > MaximumMonsterLevel => ("minimumMonsterLevel", "minimumMonsterLevel 不能大於 maximumMonsterLevel"),
        _ => null,
    };
}
