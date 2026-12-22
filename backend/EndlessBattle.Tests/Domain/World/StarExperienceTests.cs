using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Mercenaries;
using EndlessBattle.Domain.World;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.World;

// 規格 monster-levels「A star multiplies the experience」：經驗 100、列等級 1，第 3 星加 26 級、經驗 ×1.4
public class StarExperienceTests
{
    private const int PlaceId = 1;

    private static readonly DateTimeOffset Now = new(2026, 12, 23, 0, 0, 0, TimeSpan.Zero);

    private static readonly MonsterDefinition Monster =
        new("a", "A", HealthPoints: 10, ManaPoints: 1, Attack: 1, MagicAttack: 0, Defense: 1, MagicDefense: 1, Agility: 1, Spirit: 1, Element: 0, Meet: 0) { Experience = 100 };

    private static readonly PlaceDefinition Place = new(PlaceId, "地點", "area", [], new LevelRange(1, 5));

    private static readonly EquipmentBonus Strong = new(StatBonus.Zero with { Attack = 100_000, Defense = 100_000 });

    private static PlaceConditions Conditions(int stars, double areaMultiplier) => PlaceConditions.Of(
        new AreaDefinition("area", "大區", [PlaceId], areaMultiplier) { Stars = [AreaStar.First, new AreaStar(12, 1.2), new AreaStar(26, 1.4)] }, Place, stars);

    private static Character Hero() => TestCharacters.Default(accountId: 1, "勇者", PlaceId, null, Now) with { NextLevelExperience = 1_000_000_000 };

    // 100 × 3.5557 × 1.4 = 497.79 → 498；大區另有 1.5 倍時 746.69 → 747（分兩次四捨五入會是 746）；一星不變
    [Theory]
    [InlineData(1, 1, 1, 100)]
    [InlineData(3, 1, 27, 498)]
    [InlineData(3, 1.5, 27, 747)]
    public void The_character_gets_the_experience_of_the_star(int stars, double areaMultiplier, int level, long experience)
    {
        var run = AdventureSimulator.Settle(
            Hero(), TestJobs.Warrior, [], TestEncounters.At(PlaceId, Monster), _ => throw new InvalidOperationException(), [], settledAt: Now, idleFrom: Now, idleUntil: Now, openAt: Now,
            new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, Strong, conditions: Conditions(stars, areaMultiplier));

        Assert.Equal(level, run.Events.OfType<EncounterEvent>().Single().MonsterLevel);
        Assert.Equal(experience, run.Events.OfType<RewardEvent>().Single().Experience);
    }

    [Fact]
    public void A_mercenary_gets_the_experience_of_the_star()
    {
        var run = MercenarySimulator.Run(
            Hero(), TestJobs.Warrior, [], new MercenaryContract("m", "傭兵", Remaining: 1, PlaceId, Now, HiredAt: Now),
            new MercenaryDefinition("m", "傭兵", Price: 1, Fights: 1, MoneyPercent: 100, DropPercent: 100, ExperiencePercent: 100, DeathCost: 1),
            TestEncounters.At(PlaceId, Monster), [], Strong, carriedPet: null, [], Now, new ScriptedRandom(0.0), proficiency: 0, masterySkillName: null, conditions: Conditions(3, 1));

        Assert.Equal(498, Assert.Single(run.Fights).Experience);
    }
}
