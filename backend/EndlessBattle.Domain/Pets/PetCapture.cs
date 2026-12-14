using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Domain.Pets;

// 能力不存，由物種、等級、親密度現算（PetAbilities）
public sealed record CapturedPet(
    string MonsterId, string Name, PetPersonality Personality, int Level, int Intimacy, DateTimeOffset CapturedAt)
{
    private const int InitialSpirit = 1;
    private const int InitialSatiety = 80;

    // 同 PHP time-20
    private static readonly TimeSpan HungerHeadStart = TimeSpan.FromSeconds(20);

    // Id 0 由 repository 給號；放獸欄
    public Pet ToPet() => new(
        0, MonsterId, Name, Personality, Attack: 0, Magic: 0, Defense: 0, InitialSpirit, InitialSatiety, Intimacy,
        Carried: false, BornAt: CapturedAt, HungerSince: CapturedAt - HungerHeadStart) { Level = Level };
}

public static class PetCapture
{
    private const int PersonalityCount = 4;

    // 孵化的親密度從 0 開始、任務給的從 30 開始（規格 pets「A pet's level and starting intimacy are set when it is obtained」）
    public const int HatchedIntimacy = 0;
    public const int MissionIntimacy = 30;

    // 等級與起始親密度由呼叫端決定，這裡只擲個性 rand(1,4)；任務的寵物獎勵也用這個
    public static CapturedPet NewPet(MonsterDefinition monster, int level, int intimacy, DateTimeOffset at, IRandomSource random)
    {
        var personality = (PetPersonality)PhpRandom.Between(random, 1, PersonalityCount);
        // 預設名字是怪物名，截到名字上限（以字碼計，與 CanRename 一致）
        var name = string.Concat(monster.Name.EnumerateRunes().Take(PetRules.NameMaxLength));
        return new CapturedPet(monster.Id, name, personality, level, intimacy, at);
    }
}
