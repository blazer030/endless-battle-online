using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Pets;

public sealed record CapturedPet(
    string MonsterId, string Name, PetPersonality Personality, int Attack, int Magic, int Defense, DateTimeOffset CapturedAt)
{
    private const int InitialSpirit = 1;
    private const int InitialSatiety = 80;
    private const int InitialIntimacy = 0;

    // 同 PHP time-20
    private static readonly TimeSpan HungerHeadStart = TimeSpan.FromSeconds(20);

    // Id 0 由 repository 給號；放獸欄
    public Pet ToPet() => new(
        0, MonsterId, Name, Personality, Attack, Magic, Defense, InitialSpirit, InitialSatiety, InitialIntimacy,
        Carried: false, BornAt: CapturedAt, HungerSince: CapturedAt - HungerHeadStart);
}

public static class PetCapture
{
    public const int StatRollMax = 10;

    private const int PersonalityCount = 4;

    // 能力依序 Attack、Magic、Defense 各 rand(1,10) × 倍率，再擲個性 rand(1,4)；任務的寵物獎勵也用這個
    public static CapturedPet NewPet(MonsterDefinition monster, int multiplier, DateTimeOffset at, IRandomSource random)
    {
        var attack = PhpRandom.Between(random, 1, StatRollMax) * multiplier;
        var magic = PhpRandom.Between(random, 1, StatRollMax) * multiplier;
        var defense = PhpRandom.Between(random, 1, StatRollMax) * multiplier;
        var personality = (PetPersonality)PhpRandom.Between(random, 1, PersonalityCount);
        // 預設名字是怪物名，截到名字上限（以字碼計，與 CanRename 一致）
        var name = string.Concat(monster.Name.EnumerateRunes().Take(PetRules.NameMaxLength));
        return new CapturedPet(monster.Id, name, personality, attack, magic, defense, at);
    }
}
