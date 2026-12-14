using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

// ScriptedRandom 的 rand(1, n) = ⌊擲骰 × n⌋ + 1
public class PetCaptureTests
{
    private static readonly DateTimeOffset At = new(2026, 1, 1, 0, 0, 0, TimeSpan.Zero);

    private static readonly MonsterDefinition Sprite = new(
        "test-sprite", "雪精", HealthPoints: 60, ManaPoints: 10, Attack: 14, MagicAttack: 8, Defense: 6, MagicDefense: 4, Agility: 9, Spirit: 6, Element: 2, Meet: 0) { Experience = 14 };

    // 等級與起始親密度由呼叫端給，只擲個性：擲 0.8 → 4 危急；放獸欄、飽腹 80
    [Fact]
    public void NewPet_RollsOnlyThePersonality()
    {
        var random = new ScriptedRandom(0.0, 0.8);

        var captured = PetCapture.NewPet(Sprite, level: 8, intimacy: 30, At, random);

        Assert.Equal(new CapturedPet("test-sprite", "雪精", PetPersonality.Desperate, Level: 8, Intimacy: 30, CapturedAt: At), captured);
        Assert.Equal(1, random.Consumed);
        Assert.Equal(
            new Pet(0, "test-sprite", "雪精", PetPersonality.Desperate, 0, 0, 0, Spirit: 1, Satiety: 80, Intimacy: 30, Carried: false,
                BornAt: At, HungerSince: At.AddSeconds(-20)) { Level = 8 },
            captured.ToPet());
    }

    // 預設名字取怪物名，超過 12 個字碼就截斷（含非 BMP 字元，以字碼而非 UTF-16 單位計）
    [Fact]
    public void NewPet_TruncatesLongMonsterName()
    {
        var longName = "一二三四五六七八九十甲😀乙丙";
        var monster = Sprite with { Name = longName };

        var captured = PetCapture.NewPet(monster, level: 1, intimacy: 0, At, new ScriptedRandom(0.0, 0.0));

        Assert.Equal("一二三四五六七八九十甲😀", captured.Name);
        Assert.Empty(PetRules.CanRename(captured.Name));
    }
}
