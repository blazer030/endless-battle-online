namespace EndlessBattle.Domain.Pets;

public enum PetPersonality
{
    Aggressive = 1,
    Cold = 2,
    Ironwall = 3,
    Desperate = 4,
}

// Defense 也是代擋量；Spirit 是出擊值；HungerSince 是餵食與飢餓共用的計時起點
public sealed record Pet(
    long Id,
    string MonsterId,
    string Name,
    PetPersonality Personality,
    int Attack,
    int Magic,
    int Defense,
    int Spirit,
    int Satiety,
    int Intimacy,
    bool Carried,
    DateTimeOffset BornAt,
    DateTimeOffset HungerSince)
{
    // 拿到時決定、之後不變（1～200）；能力由物種、等級、親密度現算（PetAbilities）
    public int Level { get; init; } = 1;

    // 帶著打贏的冒險戰鬥場數，滿 50 場親密度加 1、歸零（0～49）
    public int IntimacyWins { get; init; }
}
