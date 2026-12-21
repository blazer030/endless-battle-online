using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Stat changes on the caster's pet」與 pet-combat「Effects stay with the combatant they belong to」的「A change that names the pet reaches the pet only」。
// 三方戰鬥值相同（命中 70、暴擊 20、抵抗 0），怪物敏捷高、先攻，護甲 0，擲 0.5 時都打中、不暴擊。寵物不在場時每回合 8 個擲骰，第一個是登場
public class PetStatChangeTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int at = 200) =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10) =>
        new(1_000_000, 1_000_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    // magic：只有魔法傷害（寵物的普通攻擊擲 0.5 時是魔法）
    private static BattlePet Pet(int entryPercent = 100, bool magic = false, IReadOnlyList<EquippedSkill>? skills = null) =>
        new("小白", new CombatantState(100_000, 100_000, ManaPoints: 100, MaxManaPoints: 100, magic ? Damage.Fixed(0) : Damage.Fixed(100), magic ? Damage.Fixed(100) : null, 0, 0,
            Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10) { EntryRatings = Ratings }, skills ?? [], EntryPercent: entryPercent);

    private static StatChangeEffect OnPet(SkillStat stat, int percent, int rounds = 0) => new(SkillTarget.Pet, stat, percent, null, null, Rounds: rounds);

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static EquippedSkill Support(string id, int slot, SkillCondition condition, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 10, [condition], [], effects)]) { Role = SkillRole.Support }, 1, slot);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static BattleOutcome Run(IReadOnlyList<EquippedSkill> skills, BattlePet pet, ScriptedRandom? random = null, int heroAt = 200, int monsterAt = 10) =>
        WogBattle.Run(Hero(heroAt), Monster(monsterAt), skills, null, random ?? new ScriptedRandom(0.5), pet);

    private static int DamageIn(BattleOutcome outcome, int round, CombatSide attacker) =>
        outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)
            .OfType<AttackEvent>().Single(attack => attack.Attacker == attacker).Damage;

    // 規格「The order with a change on the own side」：寵物自己 +50%、主角對寵物 +20%、主角我方 +10%：100 × 1.5 × 1.2 × 1.1 = 198
    [Fact]
    public void The_order_with_a_change_on_the_own_side()
    {
        var pet = Pet(skills: [AlwaysOn("pet-roar", 8, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 50, null, null, Rounds: 0))]);

        var outcome = Run([AlwaysOn("bond", 1, OnPet(SkillStat.PhysicalDamage, 20)),
            Support("song", 2, Always, new StatChangeEffect(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 10, null, null, Rounds: 3))], pet);

        Assert.Equal(198, DamageIn(outcome, 1, CombatSide.Pet));
    }

    // 規格「The pet hits harder」：寵物的一下 120，主角自己的一下仍是 200
    [Fact]
    public void The_pet_hits_harder()
    {
        var outcome = Run([AlwaysOn("bond", 1, OnPet(SkillStat.PhysicalDamage, 20))], Pet());

        Assert.Equal((120, 200), (DamageIn(outcome, 1, CombatSide.Pet), DamageIn(outcome, 1, CombatSide.Player)));
    }

    // 規格 pet-combat「A change that names the pet reaches the pet only」：主角與寵物都是 100，主角的一下 100、寵物的 120
    [Fact]
    public void A_change_that_names_the_pet_reaches_the_pet_only()
    {
        var outcome = Run([AlwaysOn("bond", 1, OnPet(SkillStat.PhysicalDamage, 20))], Pet(), heroAt: 100);

        Assert.Equal((100, 120), (DamageIn(outcome, 1, CombatSide.Player), DamageIn(outcome, 1, CombatSide.Pet)));
    }

    // 規格「The pet's own change comes first」的例表：寵物物理傷害 100
    [Theory]
    [InlineData(0, 20, 120)]
    [InlineData(50, 20, 180)]
    [InlineData(50, 0, 150)]
    public void The_pets_own_change_comes_first(int petOwn, int heroOnPet, int damage)
    {
        var pet = Pet(skills: petOwn == 0 ? [] : [AlwaysOn("pet-roar", 8, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, petOwn, null, null, Rounds: 0))]);
        EquippedSkill[] skills = heroOnPet == 0 ? [] : [AlwaysOn("bond", 1, OnPet(SkillStat.PhysicalDamage, heroOnPet))];

        var outcome = Run(skills, pet);

        Assert.Equal(damage, DamageIn(outcome, 1, CombatSide.Pet));
    }

    // 規格「A change for one round ends with it」：寵物第 3 回合才登場（登場率 40，第 17 個擲骰 0.0），怪物每下 3000，
    // 主角第 3 回合 HP 40% 時發動（HP 低於 50%、冷卻 10）寵物魔法傷害 +25%、1 回合：第 3 回合 125、第 4 回合 100
    [Fact]
    public void A_change_for_one_round_ends_with_it()
    {
        var call = Support("call", 1, new SkillCondition(SkillConditionKind.HitPointsBelow, 50), OnPet(SkillStat.MagicDamage, 25, rounds: 1));

        var outcome = Run([call], Pet(entryPercent: 40, magic: true), new ScriptedRandom(0.5, [.. Enumerable.Repeat(0.5, 16), 0.0]), monsterAt: 3000);

        Assert.Equal((125, 100), (DamageIn(outcome, 3, CombatSide.Pet), DamageIn(outcome, 4, CombatSide.Pet)));
    }

    // 寵物不在場時照常倒數：第 2 回合發動 +50%、3 回合（主角挨打後 HP 不滿才發動），寵物第 4 回合才登場：第 4 回合 150、第 5 回合 100
    [Fact]
    public void A_pet_that_enters_later_gets_the_rounds_that_are_left()
    {
        var call = Support("call", 1, new SkillCondition(SkillConditionKind.HitPointsBelow, 100), OnPet(SkillStat.PhysicalDamage, 50, rounds: 3));

        var outcome = Run([call], Pet(entryPercent: 40), new ScriptedRandom(0.5, [.. Enumerable.Repeat(0.5, 24), 0.0]));

        Assert.Equal((150, 100), (DamageIn(outcome, 4, CombatSide.Pet), DamageIn(outcome, 5, CombatSide.Pet)));
    }

    // 不被合奏（BuffAmplify）放大，也不被安可（CastAmplify）放大或擲骰：持續的 +20% 仍是 120
    [Theory]
    [InlineData("buff amplify")]
    [InlineData("cast amplify")]
    public void A_change_on_the_pet_is_not_amplified(string amplifier)
    {
        SkillEffect amplify = amplifier == "buff amplify" ? new BuffAmplifyEffect(10) : new CastAmplifyEffect(100, 10);

        var outcome = Run([Support("call", 1, Always, OnPet(SkillStat.PhysicalDamage, 20, rounds: 3)), AlwaysOn("amplify", 2, amplify)], Pet());

        Assert.Equal(120, DamageIn(outcome, 1, CombatSide.Pet));
        Assert.DoesNotContain(outcome.Events.OfType<SkillEvent>(), skillEvent => skillEvent.TriggerKind == SkillTriggerKind.Amplified);
    }

    // 每一份倍率不低於 0：兩招各 −120% 時寵物的物理傷害是 0，打中只有最少的 1（相乘成 (−0.2)×(−0.2) 會是 4）
    [Fact]
    public void Two_changes_below_minus_one_hundred_do_not_make_the_damage_positive()
    {
        var outcome = Run([AlwaysOn("curse-one", 1, OnPet(SkillStat.PhysicalDamage, -120)), AlwaysOn("curse-two", 2, OnPet(SkillStat.PhysicalDamage, -120))], Pet());

        Assert.Equal(1, DamageIn(outcome, 1, CombatSide.Pet));
    }

    // 主角對寵物的增減碰不到主角與怪物：怪物對主角的一下仍是 10，主角的一下仍是 200
    [Fact]
    public void A_change_on_the_pet_changes_neither_the_hero_nor_the_monster()
    {
        var outcome = Run([AlwaysOn("bond", 1, OnPet(SkillStat.PhysicalArmor, 50), OnPet(SkillStat.PhysicalDamage, 20))], Pet(entryPercent: 0));

        Assert.Equal((200, 10), (DamageIn(outcome, 1, CombatSide.Player), DamageIn(outcome, 1, CombatSide.Monster)));
    }
}
