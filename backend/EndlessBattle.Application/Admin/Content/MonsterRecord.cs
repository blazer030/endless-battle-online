using System.Text.Json.Serialization;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Application.Admin.Content;

public sealed record MonsterRecord : IContentRecord
{
    public required string Id { get; init; }

    public required string Name { get; init; }

    // 數值都是 Lv 1 的樣子；在哪裡、幾級遇到寫在遭遇清單
    public required int HitPoints { get; init; }

    public required int SkillPoints { get; init; }

    // 兩份傷害是上限
    public required int PhysicalDamage { get; init; }

    public required int MagicDamage { get; init; }

    public required int PhysicalArmor { get; init; }

    public required int MagicArmor { get; init; }

    // 穩定度、穿甲與八個戰鬥值是可選的：內容沒寫時是 null，戰鬥用預設值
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

    public required int Strength { get; init; }

    public required int Intelligence { get; init; }

    public required int Agility { get; init; }

    public required int Spirit { get; init; }

    public required ContentElement Element { get; init; }

    public required int EncounterRate { get; init; }

    // 打倒的基礎經驗，不可為負
    public required int Experience { get; init; }

    // 打贏的基本金錢（Lv 1 的值），不可為負
    public required int Money { get; init; }

    public required IReadOnlyList<MonsterDropRecord> Drops { get; init; }

    public required IReadOnlyList<MonsterSkillRecord> Skills { get; init; }

    public required string? ExclusiveMissionId { get; init; }

    public required bool IsNpc { get; init; }

    public required string? NpcMessage { get; init; }

    // 內容寫的稀有度與可否孵化，沒寫時是 null；遊戲用的是下面兩個有效值
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public MonsterRarity? Rarity { get; init; }

    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
    public bool? Hatchable { get; init; }

    public MonsterRarity EffectiveRarity => MonsterDefinition.RarityOf(Rarity, EncounterRate);

    public bool EffectiveHatchable => MonsterDefinition.CanHatch(ExclusiveMissionId, Hatchable);

    [JsonIgnore]
    public string RecordId => Id;
}

public sealed record MonsterDropRecord
{
    public required string ItemId { get; init; }

    // 越大越難掉
    public required int DropRarity { get; init; }

    // 遇到時的怪物等級在這個範圍才會掉；null 那一端不限
    public required int? MinimumMonsterLevel { get; init; }

    public required int? MaximumMonsterLevel { get; init; }
}

public sealed record MonsterSkillRecord
{
    public required string SkillId { get; init; }

    public required int Level { get; init; }

    public required int ActivationRate { get; init; }
}

// 唯讀：只給怪物的「限定任務」選單用，任務本身不開放編輯
public sealed record MissionSummaryRecord : IContentRecord
{
    public required string Id { get; init; }

    public required string Title { get; init; }

    public required bool Daily { get; init; }

    [JsonIgnore]
    public string RecordId => Id;
}
