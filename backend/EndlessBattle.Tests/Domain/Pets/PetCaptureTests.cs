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

    // 倍率 8：擲 3、10、1 → Attack 24、Magic 80、Defense 8；個性擲 4 → 危急
    [Fact]
    public void NewPet_RollsStatsTimesMultiplier()
    {
        var random = new ScriptedRandom(0.0, 0.25, 0.95, 0.0, 0.8);

        var captured = PetCapture.NewPet(Sprite, multiplier: 8, At, random);

        Assert.Equal(new CapturedPet("test-sprite", "雪精", PetPersonality.Desperate, Attack: 24, Magic: 80, Defense: 8, CapturedAt: At), captured);
        Assert.Equal(4, random.Consumed);
        Assert.Equal(
            new Pet(0, "test-sprite", "雪精", PetPersonality.Desperate, 24, 80, 8, Spirit: 1, Satiety: 80, Intimacy: 0, Carried: false,
                BornAt: At, HungerSince: At.AddSeconds(-20)),
            captured.ToPet());
    }

    // 預設名字取怪物名，超過 12 個字碼就截斷（含非 BMP 字元，以字碼而非 UTF-16 單位計）
    [Fact]
    public void NewPet_TruncatesLongMonsterName()
    {
        var longName = "一二三四五六七八九十甲😀乙丙";
        var monster = Sprite with { Name = longName };

        var captured = PetCapture.NewPet(monster, multiplier: 1, At, new ScriptedRandom(0.0, 0.0, 0.0, 0.0));

        Assert.Equal("一二三四五六七八九十甲😀", captured.Name);
        Assert.Empty(PetRules.CanRename(captured.Name));
    }
}
