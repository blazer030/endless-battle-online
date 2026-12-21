using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「The pet's entry is rolled once a round until it enters」的「A skill raises the entry chance」：親密度 35（基本項 26）、主角常駐寵物登場率 +10 點。
// 第 1 回合的第一個擲骰是寵物登場；擲值 × 100 小於登場率才登場
public class PetEntryRateTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero() =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster() =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(10), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10) { EntryRatings = Ratings };

    // entryPercent 是「基本項 × 強度係數」：係數 1 是 26、0.5 是 13、0 是 0
    private static BattlePet Pet(double entryPercent) =>
        new("小白", new CombatantState(1000, 1000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: entryPercent);

    private static EquippedSkill Rapport(int amount) =>
        new(new SkillDefinition("rapport", "默契", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new StatChangeEffect(SkillTarget.Pet, SkillStat.EntryRate, null, amount, null, Rounds: 0)])]), 1, 1);

    private static bool EntersInFirstRound(BattlePet pet, IReadOnlyList<EquippedSkill> skills, double roll) =>
        WogBattle.Run(Hero(), Monster(), skills, null, new ScriptedRandom(0.99, roll), pet).Events
            .TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<PetEnterEvent>().Any();

    // 例表三列：係數 1 → 36%、0.5 → 23%、0 → 0%；每列擲剛好在門檻下與門檻上（0% 擲 0 也不登場）
    [Theory]
    [InlineData(26, 0.359, true)]
    [InlineData(26, 0.361, false)]
    [InlineData(13, 0.229, true)]
    [InlineData(13, 0.231, false)]
    [InlineData(0, 0.0, false)]
    public void A_skill_raises_the_entry_chance(double entryPercent, double roll, bool enters)
    {
        Assert.Equal(enters, EntersInFirstRound(Pet(entryPercent), [Rapport(10)], roll));
    }

    // 沒有點數時登場率和現在一樣：26%
    [Theory]
    [InlineData(0.259, true)]
    [InlineData(0.261, false)]
    public void Without_points_the_entry_chance_is_unchanged(double roll, bool enters)
    {
        Assert.Equal(enters, EntersInFirstRound(Pet(26), [], roll));
    }

    // 係數 0 的寵物也照樣擲一次登場（擲骰數不變）
    [Fact]
    public void A_chance_of_zero_still_consumes_its_roll()
    {
        var withPoints = new ScriptedRandom(0.99);
        var without = new ScriptedRandom(0.99);
        WogBattle.Run(Hero(), Monster(), [Rapport(10)], null, withPoints, Pet(0));
        WogBattle.Run(Hero(), Monster(), [], null, without, Pet(0));

        Assert.Equal(without.Consumed, withPoints.Consumed);
    }
}
