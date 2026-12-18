using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「A stat change can reach the caster's whole side」。三方戰鬥值相同（命中 70、暴擊 20、抵抗 0），怪物敏捷高、先攻，護甲 0，
// 擲 0.5 時都打中、不暴擊。寵物不在場時每回合 8 個擲骰，第一個是登場：第 N 回合的登場是第 8×(N−1) 個
public class OwnSideTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    private static CombatantState Hero(int at = 200) =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(at), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static CombatantState Monster(int at = 10) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(int hp = 1000, int entryPercent = 100) =>
        new("小白", new CombatantState(hp, hp, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, [], EntryPercent: entryPercent);

    private static StatChangeEffect Song(int? chance = null) =>
        new(SkillTarget.OwnSide, SkillStat.PhysicalDamage, 50, null, null, Rounds: 3) { Chance = chance };

    private static EquippedSkill Support(SkillCondition condition, SkillEffect effect) =>
        new(new SkillDefinition("song", "戰歌", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [condition], [], [effect])]) { Role = SkillRole.Support }, 1, 1);

    // 機率 60 的條件：第 1 回合擲 0.99 不發動，第 2 回合擲 0.5 發動（第 0 個擲骰是寵物登場）
    private static readonly SkillCondition SecondRound = new(SkillConditionKind.Chance, 60);

    private static ScriptedRandom CastInSecondRound() => new(0.5, 0.5, 0.99);

    // HP 不滿才發動：寵物不在場時第 1 回合主角挨打，第 2 回合發動
    private static readonly SkillCondition Hurt = new(SkillConditionKind.HitPointsBelow, 100);

    // 第 entryRound 回合才登場（登場率 40，其餘擲 0.5 不中）
    private static ScriptedRandom EnterInRound(int entryRound) => new(0.5, [.. Enumerable.Repeat(0.5, 8 * (entryRound - 1)), 0.0]);

    private static BattleOutcome Run(EquippedSkill song, BattlePet pet, ScriptedRandom random, IReadOnlyList<EquippedSkill>? more = null, int monsterAt = 10) =>
        WogBattle.Run(Hero(), Monster(monsterAt), [song, .. more ?? []], null, random, pet);

    private static int DamageIn(BattleOutcome outcome, int round, CombatSide attacker) =>
        outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)
            .OfType<AttackEvent>().Single(attack => attack.Attacker == attacker).Damage;

    // 規格「The pet strikes harder while the hero's effect lasts」：主角第 2 回合發動我方物理傷害 +50%、3 回合，寵物物理傷害 100
    [Theory]
    [InlineData(1, 100)]
    [InlineData(2, 150)]
    [InlineData(4, 150)]
    [InlineData(5, 100)]
    public void StatChange_OwnSide_RaisesThePetWhileTheHeroesEffectLasts(int round, int damage)
    {
        var outcome = Run(Support(SecondRound, Song()), Pet(), CastInSecondRound());

        Assert.Equal(damage, DamageIn(outcome, round, CombatSide.Pet));
    }

    // 規格「The caster is changed as by its own effect」：主角物理傷害 200，第 3 回合是 300
    [Fact]
    public void The_caster_is_changed_as_by_its_own_effect()
    {
        var outcome = Run(Support(SecondRound, Song()), Pet(), CastInSecondRound());

        Assert.Equal(300, DamageIn(outcome, 3, CombatSide.Player));
    }

    // 規格「A pet that enters later gets the rounds that are left」：第 2 回合發動、寵物第 4 回合才登場：第 4 回合 150、第 5 回合 100
    [Fact]
    public void A_pet_that_enters_later_gets_the_rounds_that_are_left()
    {
        var outcome = Run(Support(Hurt, Song()), Pet(entryPercent: 40), EnterInRound(4));

        Assert.Equal((150, 100), (DamageIn(outcome, 4, CombatSide.Pet), DamageIn(outcome, 5, CombatSide.Pet)));
    }

    // 規格「The hero keeps the effect when the pet leaves」：寵物第 3 回合登場就被怪物 60 的一下打倒（HP 50），主角第 4 回合仍是 300
    [Fact]
    public void The_hero_keeps_the_effect_when_the_pet_leaves()
    {
        var outcome = Run(Support(Hurt, Song()), Pet(hp: 50, entryPercent: 40), EnterInRound(3), monsterAt: 60);

        Assert.Contains(outcome.Events, battleEvent => battleEvent is PetDefeatEvent);
        Assert.Equal(300, DamageIn(outcome, 4, CombatSide.Player));
    }

    // 規格「A missed chance leaves both unchanged」：效果自己的機率 30，擲 0.5 沒中：主角 200、寵物 100
    [Fact]
    public void A_missed_chance_leaves_both_unchanged()
    {
        var outcome = Run(Support(new SkillCondition(SkillConditionKind.Chance, 100), Song(chance: 30)), Pet(), new ScriptedRandom(0.5));

        Assert.Equal((200, 100), (DamageIn(outcome, 1, CombatSide.Player), DamageIn(outcome, 1, CombatSide.Pet)));
    }

    // 規格「The caster's amplifying carries to the companion」：主角常駐合奏 10，戰歌是唯一持續中的輔助技能：寵物 100 × (1 + 50% × 1.1) = 155
    [Fact]
    public void The_casters_amplifying_carries_to_the_companion()
    {
        var amplify = new EquippedSkill(new SkillDefinition("chorus", "合奏", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new BuffAmplifyEffect(10)])]), 1, 2);

        var outcome = Run(Support(new SkillCondition(SkillConditionKind.Chance, 100), Song()), Pet(), new ScriptedRandom(0.5), more: [amplify]);

        Assert.Equal(155, DamageIn(outcome, 1, CombatSide.Pet));
    }

    // 寵物帶自己的技能；三方擲 0.5（寵物登場率 100），主角與寵物的輔助技能都在第 1 回合發動、持續 3 回合，量第 2 回合寵物的一下
    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static EquippedSkill PetSupport(SkillEffect effect) =>
        new(new SkillDefinition("pet-fury", "怒吼", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [Always], [], [effect])]) { Role = SkillRole.Support }, 1, 1);

    private static EquippedSkill PetAlwaysOn(SkillEffect effect) =>
        new(new SkillDefinition("pet-drum", "鼓舞", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, 8);

    private static BattlePet PetWith(params EquippedSkill[] skills) => Pet() with { Skills = skills };

    private static readonly StatChangeEffect PetFury = new(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 3);

    // 規格「…combined with the companion's own changes of that stat as changes from several skills combine」：
    // 不同技能的百分比相乘——寵物自己 +20%、主角我方 +50%：100 × 1.2 × 1.5 = 180
    [Fact]
    public void The_companions_own_change_combines_as_another_skills_change()
    {
        var outcome = Run(Support(Always, Song()), PetWith(PetSupport(PetFury)), new ScriptedRandom(0.5));

        Assert.Equal(180, DamageIn(outcome, 2, CombatSide.Pet));
    }

    // 規格「the companion's own amplifying effects SHALL NOT change it and SHALL NOT count the skill」：
    // 寵物常駐增益放大 10%，只算自己的那一招（N = 1）：自己 +20% × 1.1 = +22%；主角給的 +50% 不放大。100 × 1.22 × 1.5 = 183
    // （主角那招被算進 N 是 1.24 × 1.5 = 186；被放大是 1.22 × 1.55 = 189）
    [Fact]
    public void The_companions_amplifying_neither_changes_nor_counts_the_casters_effect()
    {
        var outcome = Run(Support(Always, Song()), PetWith(PetSupport(PetFury), PetAlwaysOn(new BuffAmplifyEffect(10))), new ScriptedRandom(0.5));

        Assert.Equal(183, DamageIn(outcome, 2, CombatSide.Pet));
    }

    // 寵物身上的順序是寵物自己的 → 主角我方的 → 怪物落在牠身上的：主角我方物理傷害固定 +10、怪物把對手物理傷害降 50%，
    // 先加再降是 (100 + 10) × 0.5 = 55；怪物的先套會是 100 × 0.5 + 10 = 60
    [Fact]
    public void The_monsters_change_on_the_pet_comes_after_the_casters_side_change()
    {
        var flatSong = Support(Always, new StatChangeEffect(SkillTarget.OwnSide, SkillStat.PhysicalDamage, null, 10, null, Rounds: 3));
        var weaken = new EquippedSkill(new SkillDefinition("weaken", "衰弱", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [Always], [], [new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, Rounds: 3)])])
            { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Hero(), Monster(), [flatSong], null, new ScriptedRandom(0.5), Pet(), monsterSkills: [weaken]);

        Assert.Equal(55, DamageIn(outcome, 2, CombatSide.Pet));
    }
}
