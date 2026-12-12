using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Pets;

public class PetBattleTests
{
    private static CombatantState Side(int au) =>
        new(HealthPoints: 100, MaxHealthPoints: 100, ManaPoints: 0, MaxManaPoints: 0, PhysicalDamage: Damage.Fixed(10), MagicDamage: Damage.Fixed(10), PhysicalArmor: 10, MagicArmor: 10, Agility: 10, au, Element: 0, Strength: 0, Intelligence: 0);

    // 規格 Example「pet strike」：攻 100 對物理護甲 100；玩家敏捷＋精神與怪物相同 → 暴擊率 20×5^0 = 20%。
    // 不擲浮動：沒暴擊 100 → 100÷200 減一半 = 50；暴擊 150 → 100÷250 減 40% = 90。
    // 擲骰：方式 0.0 物理、命中 0.0、暴擊 0.195 → 19.5 < 20 暴擊，0.205 → 20.5 不暴擊；之後不再擲
    [Theory]
    [InlineData(0.195, true, 90)]
    [InlineData(0.205, false, 50)]
    public void PetStrike_UsesTheCriticalFormulaAndArmor(double criticalRoll, bool critical, int damage)
    {
        var pet = new PetCombatant("小雪", Attack: 100, Magic: 0, Guard: 0, Activation: 35);
        var monster = Side(au: 10) with { PhysicalArmor = 100 };
        var random = new ScriptedRandom(0.99, 0.0, 0.0, criticalRoll);

        var result = PetBattle.Strike(pet, Side(au: 10), monster, random);

        Assert.Equal(new PetStrikeResult(AttackKind.Physical, Hit: true, critical, damage), result);
        Assert.Equal(3, random.Consumed);
    }

    // 寵物跟著新的暴擊曲線：玩家敏捷＋精神 10＋30 = 40 是怪物 10＋10 = 20 的 2 倍 → 20×5^0.5 = 44.72%。
    // 擲骰同上：暴擊 0.447 → 44.7 暴擊、0.448 → 44.8 不暴擊
    [Theory]
    [InlineData(0.447, true, 90)]
    [InlineData(0.448, false, 50)]
    public void PetStrike_FollowsTheCriticalCurve(double criticalRoll, bool critical, int damage)
    {
        var pet = new PetCombatant("小雪", Attack: 100, Magic: 0, Guard: 0, Activation: 35);
        var monster = Side(au: 10) with { PhysicalArmor = 100 };

        var result = PetBattle.Strike(pet, Side(au: 30), monster, new ScriptedRandom(0.99, 0.0, 0.0, criticalRoll));

        Assert.Equal(new PetStrikeResult(AttackKind.Physical, Hit: true, critical, damage), result);
    }

    // 出擊率 = 親密度/255×10 + 出擊值'/255×10 + round(玩家 au / 怪 au)，上限 35。
    // 255／255 積極、30 對 10 → 10 + 10 + 3 = 23；危急的出擊值 ×1.5 → 15 + 10 + 3 = 28；300 對 10 → 50 封頂 35；
    // 怪 au 0 視為 1 → 0 + 0 + 3 = 3；25 對 10 = 2.5 依 PHP round 進位 → 3
    [Theory]
    [InlineData(255, 255, PetPersonality.Aggressive, 30, 10, 23)]
    [InlineData(255, 255, PetPersonality.Desperate, 30, 10, 28)]
    [InlineData(255, 255, PetPersonality.Aggressive, 300, 10, 35)]
    [InlineData(0, 0, PetPersonality.Aggressive, 3, 0, 3)]
    [InlineData(0, 0, PetPersonality.Aggressive, 25, 10, 3)]
    public void Activation_FollowsWogFormula(int intimacy, int spirit, PetPersonality personality, int playerAu, int monsterAu, double expected)
    {
        var pet = TestPets.Create(personality: personality, spirit: spirit, intimacy: intimacy);

        var combatant = PetBattle.ToCombatant(pet, Side(playerAu), Side(monsterAu));

        Assert.Equal(expected, combatant.Activation, precision: 9);
    }

    // 估計值把精神比當 1：親密 0、出擊 1 → 0 + 1/255×10 + 1 ≈ 1.039
    [Fact]
    public void EstimatedActivation_FreshPetIsAboutOnePercent()
    {
        var pet = TestPets.Create(spirit: 1, intimacy: 0);

        Assert.Equal(1 + 10.0 / 255, PetBattle.EstimatedActivation(pet), precision: 9);
    }

    // 255／255 危急 → 10 + 15 + 1 = 26；再高的出擊值也停在 35
    [Theory]
    [InlineData(255, 255, PetPersonality.Desperate, 26)]
    [InlineData(255, 900, PetPersonality.Aggressive, 35)]
    public void EstimatedActivation_CapsAt35(int intimacy, int spirit, PetPersonality personality, double expected)
    {
        var pet = TestPets.Create(personality: personality, spirit: spirit, intimacy: intimacy);

        Assert.Equal(expected, PetBattle.EstimatedActivation(pet), precision: 9);
    }

    // Attack 10、Magic 20、Defense 13：積極 Attack ×1.2、冷酷 Magic ×1.2、鐵壁代擋量 round(13 × 1.2 = 15.6) = 16；危急三項都不變
    [Theory]
    [InlineData(PetPersonality.Aggressive, 12, 20, 13)]
    [InlineData(PetPersonality.Cold, 10, 24, 13)]
    [InlineData(PetPersonality.Ironwall, 10, 20, 16)]
    [InlineData(PetPersonality.Desperate, 10, 20, 13)]
    public void Personality_AppliesWogBonuses(PetPersonality personality, double attack, double magic, int guard)
    {
        var pet = TestPets.Create("小狼", personality: personality, attack: 10, magic: 20, defense: 13);

        var combatant = PetBattle.ToCombatant(pet, Side(10), Side(10));

        Assert.Equal("小狼", combatant.Name);
        Assert.Equal(attack, combatant.Attack, precision: 9);
        Assert.Equal(magic, combatant.Magic, precision: 9);
        Assert.Equal(guard, combatant.Guard);
    }
}
