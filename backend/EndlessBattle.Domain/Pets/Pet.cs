namespace EndlessBattle.Domain.Pets;

public enum PetPersonality
{
    Aggressive = 1,
    Cold = 2,
    Ironwall = 3,
    Desperate = 4,
}

// HungerSince 是餵食與飢餓共用的計時起點
public sealed record Pet(
    long Id,
    string MonsterId,
    string Name,
    PetPersonality Personality,
    int Satiety,
    int Intimacy,
    bool Carried,
    DateTimeOffset BornAt,
    DateTimeOffset HungerSince)
{
    // 拿到時決定、之後不變（1～200）；能力由物種、等級、親密度現算（PetAbilities）
    public int Level { get; init; } = 1;

    public bool Locked { get; init; }

    // 帶著打贏的冒險戰鬥場數，滿 50 場親密度加 1、歸零（0～49）
    public int IntimacyWins { get; init; }

    // 往下一級累積的經驗（只靠餵其他寵物得到）
    public int Experience { get; init; }

    // 四項果實累計的點數（各 0～100，一點 0.1%）
    public PetBonusPoints FruitPoints { get; init; } = PetBonusPoints.None;
}

// 寵物的四項加成（規格 pet-growth「Fruits accumulate four bonuses」）
public enum PetBonus
{
    PhysicalDamage,
    MagicDamage,
    HealthPoints,
    Entry,
}

// 寵物四項加成的點數，一點 0.1%：物理傷害、魔法傷害、最大 HP、登場率
public sealed record PetBonusPoints(int PhysicalDamage, int MagicDamage, int HealthPoints, int Entry)
{
    public static readonly PetBonusPoints None = new(0, 0, 0, 0);

    public int Of(PetBonus bonus) => bonus switch
    {
        PetBonus.PhysicalDamage => PhysicalDamage,
        PetBonus.MagicDamage => MagicDamage,
        PetBonus.HealthPoints => HealthPoints,
        _ => Entry,
    };

    public PetBonusPoints With(PetBonus bonus, int points) => bonus switch
    {
        PetBonus.PhysicalDamage => this with { PhysicalDamage = points },
        PetBonus.MagicDamage => this with { MagicDamage = points },
        PetBonus.HealthPoints => this with { HealthPoints = points },
        _ => this with { Entry = points },
    };
}
