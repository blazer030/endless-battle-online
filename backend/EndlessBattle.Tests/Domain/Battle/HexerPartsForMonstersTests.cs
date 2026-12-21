using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The hexer parts work for both sides」。三方戰鬥值相同（異常狀態抵抗 0 → 抵抗率 0），
// 擲 0.5：怪物敏捷高、先攻；都打中、不暴擊；滿 HP 一半以上的寵物活力會過
public class HexerPartsForMonstersTests
{
    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);

    // magicCritical、magicCriticalResistance 給持續傷害的暴擊用（值 100 對抵抗 0 必暴）；暴擊傷害都是 200%
    private static CombatantState Hero(int strength = 10, int statusResistance = 0, int magicCriticalResistance = 10) =>
        new(10_000, 10_000, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: strength, Intelligence: 10)
            { EntryRatings = Ratings with { StatusResistance = statusResistance, MagicCriticalResistance = magicCriticalResistance }, MagicCriticalDamage = 200 };

    private static CombatantState Monster(int strength = 20, int manaPoints = 0, int statusResistance = 0, int magicCritical = 10, int magicCriticalResistance = 10) =>
        new(100_000, 100_000, manaPoints, manaPoints, Damage.Fixed(10), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: strength, Intelligence: 10)
            { EntryRatings = Ratings with { StatusResistance = statusResistance, MagicCritical = magicCritical, MagicCriticalResistance = magicCriticalResistance }, MagicCriticalDamage = 200 };

    private static BattlePet Pet(int hp = 1000, double entry = 100, int strength = 10, int statusResistance = 0, int magicCritical = 10, int magicCriticalResistance = 10,
        params EquippedSkill[] skills) =>
        new("小白", new CombatantState(hp, hp, ManaPoints: 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: strength, Intelligence: 10)
            {
                EntryRatings = Ratings with { StatusResistance = statusResistance, MagicCritical = magicCritical, MagicCriticalResistance = magicCriticalResistance },
                MagicCriticalDamage = 200,
            }, skills, entry);

    // 機率 100 的攻擊技能：照物理傷害打一下，打中時疊層的持續傷害（一層＝力量 × 1、4 回合）；skillPoints 是每次的 SP 消耗
    private static EquippedSkill Poisoner(string id, int perApplication, int cooldown, int skillPoints = 0, SkillScalingBasis basis = SkillScalingBasis.Strength) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], skillPoints > 0 ? [new SkillCost(SkillCostKind.SkillPoints, skillPoints)] : [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)
                {
                    OnHit = [new DamageOverTimeEffect([new SkillScaling(basis, 1)], 4) { Layers = new DamageOverTimeLayers(perApplication, 10) }],
                }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    private static EquippedSkill AlwaysOn(string id, SkillEffect effect) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, 2);

    private static List<(int Round, CombatSide Caster, CombatSide? Opponent, int Damage, int? Layers)> Ticks(BattleOutcome outcome)
    {
        var round = 0;
        var ticks = new List<(int, CombatSide, CombatSide?, int, int?)>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent start)
            {
                round = start.Round;
            }
            else if (battleEvent is SkillEvent { Lasting: true, TrueDamage: true } tick)
            {
                ticks.Add((round, tick.Caster, tick.Opponent, tick.Damage, tick.Layers));
            }
        }

        return ticks;
    }

    // 第 1 回合寵物登場失敗（登場率 50、擲 0.5），第 2 回合的登場擲骰（第 11 個亂數）擲 0.1 → 登場；第 3 回合活力過、是怪物的目標。
    // 怪物 SP 20、每次 10、冷卻 1：只在第 1、3 回合施放
    private static ScriptedRandom PetEntersInRoundTwo() => new(0.5, [.. Enumerable.Repeat(0.5, 10), 0.1]);

    // 規格 combat-formulas「Spirit resists stun, silence and damage over time」：疊層的一跳不乘抵抗率。三方的異常狀態抵抗值 10 對精神 10（抵抗率 30%），
    // 施加擲 0.5 會過；每一跳都是一層的量（主角、寵物的力量 10，怪物的 20）× 層數，不是打七折
    [Fact]
    public void Layered_ticks_between_the_hero_and_the_monster_are_not_reduced_by_resistance()
    {
        var outcome = WogBattle.Run(Hero(statusResistance: 10), Monster(statusResistance: 10), [Poisoner("hero-poison", perApplication: 1, cooldown: 1)], null,
            new ScriptedRandom(0.5), pet: null, monsterSkills: [Poisoner("monster-poison", perApplication: 1, cooldown: 1)]);

        var ticks = Ticks(outcome).Where(tick => tick.Round <= 8).ToList();
        Assert.Contains(ticks, tick => tick is { Caster: CombatSide.Player, Opponent: CombatSide.Monster });
        Assert.Contains(ticks, tick => tick is { Caster: CombatSide.Monster, Opponent: CombatSide.Player });
        Assert.All(ticks, tick => Assert.Equal(tick.Layers * (tick.Caster == CombatSide.Monster ? 20 : 10), tick.Damage));
    }

    [Fact]
    public void Layered_ticks_between_the_pet_and_the_monster_are_not_reduced_by_resistance()
    {
        var outcome = WogBattle.Run(Hero(statusResistance: 10), Monster(statusResistance: 10), [], null, new ScriptedRandom(0.5),
            Pet(statusResistance: 10, skills: Poisoner("pet-poison", perApplication: 1, cooldown: 1)),
            monsterSkills: [Poisoner("monster-poison", perApplication: 1, cooldown: 1)]);

        var ticks = Ticks(outcome).Where(tick => tick.Round <= 8).ToList();
        Assert.Contains(ticks, tick => tick is { Caster: CombatSide.Pet, Opponent: CombatSide.Monster });
        Assert.Contains(ticks, tick => tick is { Caster: CombatSide.Monster, Opponent: CombatSide.Pet });
        Assert.All(ticks, tick => Assert.Equal(tick.Layers * (tick.Caster == CombatSide.Monster ? 20 : 10), tick.Damage));
    }

    // 規格「A monster's poison is kept per target」：第 1 回合疊在主角身上、第 3 回合疊在寵物身上，各 1 層 20；
    // 第 4 回合兩邊各跳 20、1 層，主角的最後一跳在第 5 回合
    [Fact]
    public void A_monsters_poison_is_kept_per_target()
    {
        var outcome = WogBattle.Run(Hero(), Monster(manaPoints: 20), [], null, PetEntersInRoundTwo(), Pet(entry: 50),
            monsterSkills: [Poisoner("monster-poison", perApplication: 1, cooldown: 1, skillPoints: 10)]);

        var monsterTicks = Ticks(outcome).Where(tick => tick.Caster == CombatSide.Monster).ToList();
        Assert.Equal([(4, CombatSide.Monster, CombatSide.Player, 20, 1), (4, CombatSide.Monster, CombatSide.Pet, 20, 1)], monsterTicks.Where(tick => tick.Round == 4));
        Assert.Equal([2, 3, 4, 5], monsterTicks.Where(tick => tick.Opponent == CombatSide.Player).Select(tick => tick.Round));
        Assert.Equal([4, 5, 6, 7], monsterTicks.Where(tick => tick.Opponent == CombatSide.Pet).Select(tick => tick.Round));
    }

    // 以 SP 為基準的疊層，主角與寵物各自記一層的量：怪物第 1 回合 SP 20 疊在主角身上（一層 20）、第 3 回合 SP 10 疊在寵物身上（一層 10）；
    // 寵物那次施加不改主角身上的量
    [Fact]
    public void A_monsters_poison_keeps_each_targets_own_amount()
    {
        var outcome = WogBattle.Run(Hero(), Monster(manaPoints: 20), [], null, PetEntersInRoundTwo(), Pet(entry: 50),
            monsterSkills: [Poisoner("monster-poison", perApplication: 1, cooldown: 1, skillPoints: 10, basis: SkillScalingBasis.SkillPoints)]);

        var monsterTicks = Ticks(outcome).Where(tick => tick.Caster == CombatSide.Monster).ToList();
        Assert.Equal([(2, 20), (3, 20), (4, 20), (5, 20)], monsterTicks.Where(tick => tick.Opponent == CombatSide.Player).Select(tick => (tick.Round, tick.Damage)));
        Assert.Equal([(4, 10), (5, 10), (6, 10), (7, 10)], monsterTicks.Where(tick => tick.Opponent == CombatSide.Pet).Select(tick => (tick.Round, tick.Damage)));
    }

    // 規格「The pet falling clears its layers」：第 1 回合寵物登場、是怪物的目標，被疊 2 層（每層 30）；寵物疊 3 層（每層 10）、主角疊 1 層（每層 10）在怪物身上。
    // 第 2 回合開頭寵物被毒倒（HP 60 − 第 1 回合的一下 10 = 50，一跳記 60），之後寵物的毒與寵物身上的毒都不再跳，主角的照跳
    [Fact]
    public void The_pet_falling_clears_its_layers()
    {
        var outcome = WogBattle.Run(Hero(), Monster(strength: 30), [Poisoner("hero-poison", perApplication: 1, cooldown: 40)], null, new ScriptedRandom(0.5),
            Pet(hp: 60, skills: Poisoner("pet-poison", perApplication: 3, cooldown: 40)),
            monsterSkills: [Poisoner("monster-poison", perApplication: 2, cooldown: 40)]);

        var ticks = Ticks(outcome);
        Assert.Contains((2, CombatSide.Pet, CombatSide.Monster, 30, 3), ticks);
        Assert.Contains((2, CombatSide.Monster, CombatSide.Pet, 60, 2), ticks);
        Assert.Contains(outcome.Events, battleEvent => battleEvent is PetDefeatEvent);
        Assert.DoesNotContain(ticks, tick => tick.Round > 2 && (tick.Caster == CombatSide.Pet || tick.Opponent == CombatSide.Pet));
        Assert.Equal([2, 3, 4, 5], ticks.Where(tick => tick.Caster == CombatSide.Player).Select(tick => tick.Round));
    }

    // 規格「A monster strengthens its damage over time」：怪物常駐強化 50%，本來 20 的一跳是 30——落在主角或寵物身上都一樣；寵物自己的強化同樣加在牠打怪物的一跳
    [Theory]
    [InlineData("monster on the hero")]
    [InlineData("monster on the pet")]
    [InlineData("pet on the monster")]
    public void A_monster_strengthens_its_damage_over_time(string row)
    {
        var boost = AlwaysOn("boost", new DamageOverTimeBoostEffect(50, Critical: false));
        var poisoner = Poisoner("poison", perApplication: 1, cooldown: 40);
        var outcome = row switch
        {
            "monster on the hero" => WogBattle.Run(Hero(), Monster(), [], null, new ScriptedRandom(0.5), pet: null, monsterSkills: [poisoner, boost]),
            "monster on the pet" => WogBattle.Run(Hero(), Monster(), [], null, new ScriptedRandom(0.5), Pet(), monsterSkills: [poisoner, boost]),
            _ => WogBattle.Run(Hero(), Monster(), [], null, new ScriptedRandom(0.5), Pet(strength: 20, skills: [poisoner, boost])),
        };

        var tick = Ticks(outcome).First();
        Assert.Equal((2, 30, 1), (tick.Round, tick.Damage, tick.Layers));
    }

    // 機率 chance、冷卻 0 的輔助技能：自己的物理傷害 +1%、1 回合
    private static EquippedSkill Rolled(string id, int chance = 100) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, chance)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 1, Amount: null, Scaling: null, Rounds: 1)])]) { Role = SkillRole.Support }, 1, 1);

    // 規格「A monster lowers the player's skill chance」：第 1 回合怪物讓主角的發動機率 −50（10 回合）；寵物登場率 30，第 2 回合的登場擲骰（第 11 個亂數）擲 0.1 登場。
    // 其餘擲骰一律同一個數：擲 41 時主角的技能（100 → 50）發動、擲 51 時不發動；寵物的技能兩種都發動
    [Theory]
    [InlineData(0.4, true)]
    [InlineData(0.5, false)]
    public void A_monster_lowers_the_players_skill_chance(double roll, bool heroActivates)
    {
        var mark = new EquippedSkill(new SkillDefinition("mark", "mark", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, -50, null, null, 10)])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Hero(), Monster(), [Rolled("hero-rolled")], null, new ScriptedRandom(roll, [.. Enumerable.Repeat(roll, 10), 0.1]),
            Pet(entry: 30, skills: Rolled("pet-rolled")), monsterSkills: [mark]);

        var secondRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Skip(1)
            .TakeWhile(battleEvent => battleEvent is not RoundEvent).OfType<SkillEvent>().ToList();
        Assert.Contains(outcome.Events.OfType<SkillEvent>(), skillEvent => skillEvent is { SkillId: "mark", Opponent: CombatSide.Player });
        Assert.Contains(outcome.Events, battleEvent => battleEvent is PetEnterEvent);
        Assert.Equal(heroActivates, secondRound.Any(skillEvent => skillEvent.SkillId == "hero-rolled"));
        Assert.Contains(secondRound, skillEvent => skillEvent.SkillId == "pet-rolled");
    }

    // 「A monster lowers the player's skill chance」的另一面：第 1 回合寵物登場、是怪物的目標，怪物的 −50 落在寵物身上。
    // 擲骰一律同一個數：擲 41 時寵物的技能（100 → 50）發動、擲 51 時不發動；主角的技能兩種都發動
    [Theory]
    [InlineData(0.4, true)]
    [InlineData(0.5, false)]
    public void A_monster_lowers_the_pets_skill_chance_only(double roll, bool petActivates)
    {
        var mark = new EquippedSkill(new SkillDefinition("mark", "mark", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, -50, null, null, 10)])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Hero(), Monster(), [Rolled("hero-rolled")], null, new ScriptedRandom(roll), Pet(skills: Rolled("pet-rolled")), monsterSkills: [mark]);

        var secondRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Skip(1)
            .TakeWhile(battleEvent => battleEvent is not RoundEvent).OfType<SkillEvent>().ToList();
        Assert.Contains(outcome.Events.OfType<SkillEvent>(), skillEvent => skillEvent is { SkillId: "mark", Opponent: CombatSide.Pet });
        Assert.Equal(petActivates, secondRound.Any(skillEvent => skillEvent.SkillId == "pet-rolled"));
        Assert.Contains(secondRound, skillEvent => skillEvent.SkillId == "hero-rolled");
    }

    // 規格「The hexer parts work for both sides」：強化持續傷害的暴擊對寵物與怪物一樣。施放方魔法暴擊值 100、對象的魔法暴擊抵抗 0 → 必暴，
    // 一跳 × 暴擊傷害 200%：怪物一層 20 → 40，寵物一層 10 → 20；事件帶 critical
    [Theory]
    [InlineData("monster on the hero", CombatSide.Monster, CombatSide.Player, 40)]
    [InlineData("monster on the pet", CombatSide.Monster, CombatSide.Pet, 40)]
    [InlineData("pet on the monster", CombatSide.Pet, CombatSide.Monster, 20)]
    public void A_critical_tick_works_for_every_side(string row, CombatSide caster, CombatSide opponent, int damage)
    {
        var boost = AlwaysOn("boost", new DamageOverTimeBoostEffect(null, Critical: true));
        var poisoner = Poisoner("poison", perApplication: 1, cooldown: 40);
        var outcome = row switch
        {
            "monster on the hero" => WogBattle.Run(Hero(magicCriticalResistance: 0), Monster(magicCritical: 100), [], null, new ScriptedRandom(0.5), pet: null,
                monsterSkills: [poisoner, boost]),
            "monster on the pet" => WogBattle.Run(Hero(), Monster(magicCritical: 100), [], null, new ScriptedRandom(0.5), Pet(magicCriticalResistance: 0),
                monsterSkills: [poisoner, boost]),
            _ => WogBattle.Run(Hero(), Monster(magicCriticalResistance: 0), [], null, new ScriptedRandom(0.5), Pet(magicCritical: 100, skills: [poisoner, boost])),
        };

        var tick = outcome.Events.OfType<SkillEvent>().First(skillEvent => skillEvent is { Lasting: true, TrueDamage: true });
        Assert.Equal((caster, opponent, damage, true, (int?)1), (tick.Caster, tick.Opponent!.Value, tick.Damage, tick.Critical, tick.Layers));
    }

    // 規格 skill-effects「A stat change can reach the caster's whole side」：我方的技能發動機率 +100% 也讓夥伴機率 50 的技能變成 100。
    // 擲骰一律 0.7（擲 71）：沒有加成時夥伴的技能從不發動，有加成時會發動
    [Theory]
    [InlineData(false, false)]
    [InlineData(true, true)]
    public void The_heros_own_side_skill_chance_reaches_the_pet(bool boosted, bool petActivates)
    {
        EquippedSkill[] heroSkills = boosted ? [AlwaysOn("hero-side", new StatChangeEffect(SkillTarget.OwnSide, SkillStat.SkillActivationChance, 100, null, null, 0))] : [];

        var outcome = WogBattle.Run(Hero(), Monster(), heroSkills, null, new ScriptedRandom(0.7), Pet(skills: Rolled("pet-rolled", 50)));

        Assert.Contains(outcome.Events, battleEvent => battleEvent is PetEnterEvent);
        Assert.Equal(petActivates, outcome.Events.OfType<SkillEvent>().Any(skillEvent => skillEvent.SkillId == "pet-rolled"));
    }

    [Theory]
    [InlineData(false, false)]
    [InlineData(true, true)]
    public void The_pets_own_side_skill_chance_reaches_the_hero(bool boosted, bool heroActivates)
    {
        EquippedSkill[] petSkills = boosted ? [AlwaysOn("pet-side", new StatChangeEffect(SkillTarget.OwnSide, SkillStat.SkillActivationChance, 100, null, null, 0))] : [];

        var outcome = WogBattle.Run(Hero(), Monster(), [Rolled("hero-rolled", 50)], null, new ScriptedRandom(0.7), Pet(skills: petSkills));

        Assert.Contains(outcome.Events, battleEvent => battleEvent is PetEnterEvent);
        Assert.Equal(heroActivates, outcome.Events.OfType<SkillEvent>().Any(skillEvent => skillEvent.SkillId == "hero-rolled"));
    }

    // 規格「Changing the activation chance of skills」：同一招的合計低於 −100 時那一份是 0，不是負的；兩招各 −120 落在主角身上，
    // 主角機率 100 的技能從此不發動（兩個負倍率相乘會變成 4%，擲 0.001 就會發動）
    [Fact]
    public void Two_marks_below_minus_one_hundred_do_not_make_the_chance_positive()
    {
        EquippedSkill Mark(string id, int slot) => new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, -60, null, null, 10),
                 new StatChangeEffect(SkillTarget.Opponent, SkillStat.SkillActivationChance, -60, null, null, 10)])]) { Role = SkillRole.Support }, 1, slot);

        var outcome = WogBattle.Run(Hero(), Monster(), [Rolled("hero-rolled")], null, new ScriptedRandom(0.001), pet: null,
            monsterSkills: [Mark("mark-1", 1), Mark("mark-2", 2)]);

        var afterTheMarks = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 8 });
        Assert.Equal(2, outcome.Events.OfType<SkillEvent>().Count(skillEvent => skillEvent.SkillId.StartsWith("mark-")));
        Assert.DoesNotContain(afterTheMarks, battleEvent => battleEvent is SkillEvent { SkillId: "hero-rolled" });
    }
}
