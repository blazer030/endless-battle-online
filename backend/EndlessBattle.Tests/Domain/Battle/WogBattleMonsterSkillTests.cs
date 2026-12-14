using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// ScriptedRandom 的擲骰換算同 WogBattleTests：rand(1,100) = ⌊v×100⌋ + 1。
// 每回合的擲骰順序：玩家攻擊前技能 → 怪物攻擊前技能 → 先攻 → 攻擊（命中、暴擊、傷害）。
// 基準：雙方敏捷 20、精神 10 → 先攻率 50（擲 0.0 玩家先、0.99 怪物先）、命中 70（擲 0.99 落空）、暴擊率 20。
// 雙方都只有物理那一份 100、護甲 0，傷害不減
public class WogBattleMonsterSkillTests
{
    private const double FirstRoll = 0.0;
    private const double LastRoll = 0.99;
    private const double NoCritical = 0.5;

    private static CombatantState Player(int hp = 1000, int sp = 100, int element = 0) =>
        new(hp, MaxHealthPoints: 1000, sp, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, element, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int hp = 1000, int hpMax = 1000, int sp = 100, int at = 100) =>
        new(hp, hpMax, sp, MaxManaPoints: 100, Damage.Fixed(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: at, Intelligence: 0);

    private static EquippedSkill Skill(string name, IReadOnlyList<SkillCost> costs, params SkillEffect[] effects) =>
        new(new SkillDefinition(name, name, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], costs, effects)]), 1, 1);

    private static readonly SkillEffect RaiseAttack = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 100, null, null, Rounds: 3);

    [Fact]
    public void Run_MonsterCastsAfterPlayer_RecordsMonsterSkillEvent()
    {
        var player = Skill("玩家的技能", [new SkillCost(SkillCostKind.SkillPoints, 5)], RaiseAttack);
        var monster = Skill("怪物的技能", [new SkillCost(SkillCostKind.SkillPoints, 4), new SkillCost(SkillCostKind.HitPoints, 10)], RaiseAttack);

        var outcome = WogBattle.Run(Player(), Monster(), [player], null, new ScriptedRandom(LastRoll), null, monsterSkills: [monster]);

        var casts = outcome.Events.OfType<SkillEvent>().Take(2).ToList();
        Assert.Equal([CombatSide.Player, CombatSide.Monster], casts.Select(cast => cast.Caster));
        Assert.Equal("怪物的技能", casts[1].SkillName);
        Assert.Equal((1.5, 96, 4, 10), (casts[1].AtSeconds, casts[1].ManaPointsAfter, casts[1].ManaPointsCost, casts[1].HealthPointsCost));
    }

    [Fact]
    public void Run_MonsterHeals_RaisesMonsterHp()
    {
        var heal = Skill("治癒術", [], new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfMaximum = 5 });

        // 怪物 800 回復 50，玩家先攻命中 100 → 750
        var outcome = WogBattle.Run(Player(), Monster(hp: 800), [], null,
            new ScriptedRandom(LastRoll, FirstRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll), null, monsterSkills: [heal]);

        var cast = outcome.Events.OfType<SkillEvent>().First();
        Assert.Equal((CombatSide.Monster, 50), (cast.Caster, cast.Heal));
        Assert.Equal(750, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).TargetHealthPointsAfter);
    }

    [Fact]
    public void Run_MonsterWithoutEnoughSp_DoesNotRoll()
    {
        var skill = Skill("爆氣", [new SkillCost(SkillCostKind.SkillPoints, 4)], RaiseAttack);

        var withSkill = WogBattle.Run(Player(), Monster(sp: 3), [], null, new SeededRandom(7), null, monsterSkills: [skill]);
        var withoutSkill = WogBattle.Run(Player(), Monster(sp: 3), [], null, new SeededRandom(7), null);

        Assert.Empty(withSkill.Events.OfType<SkillEvent>());
        Assert.Equal(withoutSkill.Events, withSkill.Events);
    }

    [Fact]
    public void Run_MonsterDefeatedByPlayerCast_DoesNotCast()
    {
        var finisher = Skill("星芒", [], new PercentDamageEffect(100, 0));
        var monsterSkill = Skill("爆氣", [], RaiseAttack);

        var outcome = WogBattle.Run(Player(), Monster(), [finisher], null, new ScriptedRandom(FirstRoll), null, monsterSkills: [monsterSkill]);

        Assert.DoesNotContain(outcome.Events.OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Monster);
        Assert.Equal(CombatSide.Player, outcome.Winner);
    }

    [Fact]
    public void Run_MonsterCastDefeatsPlayer_EndsBattle()
    {
        var finisher = Skill("星芒", [], new PercentDamageEffect(100, 0));

        var outcome = WogBattle.Run(Player(), Monster(), [], null, new ScriptedRandom(FirstRoll), null, monsterSkills: [finisher]);

        Assert.Equal(CombatSide.Monster, outcome.Winner);
        Assert.Equal(CombatSide.Player, outcome.Events.OfType<DefeatEvent>().Single().Loser);
        Assert.Empty(outcome.Events.OfType<AttackEvent>());
        Assert.Equal(0, outcome.Player.HealthPoints);
        Assert.Equal(0, outcome.Events.OfType<SkillEvent>().Single().OpponentHealthPointsAfter);
    }

    [Fact]
    public void Run_MonsterMoneyCost_IsNotPaid()
    {
        var skill = Skill("賄賂", [new SkillCost(SkillCostKind.Money, 500)], RaiseAttack);

        var outcome = WogBattle.Run(Player(), Monster(), [], null, new ScriptedRandom(LastRoll), null, money: 1000, monsterSkills: [skill]);

        Assert.Equal(0, outcome.Events.OfType<SkillEvent>().First().MoneyCost);
        Assert.Equal(0, outcome.MoneySpent);
    }

    private static AttackEvent FirstAttackBy(BattleOutcome outcome, CombatSide side) =>
        outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == side);

    // 擲骰：怪物施放 → 先攻 → 命中 → 暴擊 → 傷害
    private static readonly double[] MonsterAttacksFirst = [FirstRoll, LastRoll, FirstRoll, NoCritical, FirstRoll];
    private static readonly double[] PlayerAttacksFirst = [FirstRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll];

    private static BattleOutcome RunWithMonsterSkill(EquippedSkill skill, double[] rolls, CombatantState? player = null, CombatantState? monster = null) =>
        WogBattle.Run(player ?? Player(), monster ?? Monster(), [], null, new ScriptedRandom(NoCritical, rolls), null, monsterSkills: [skill]);

    [Fact]
    public void Run_MonsterBuff_RaisesItsDamage()
    {
        var outcome = RunWithMonsterSkill(Skill("爆氣", [], RaiseAttack), MonsterAttacksFirst);

        // 物理 ×2 → 200
        Assert.Equal(200, FirstAttackBy(outcome, CombatSide.Monster).Damage);
    }

    [Fact]
    public void Run_MonsterDebuff_LowersPlayerDamage()
    {
        var weaken = Skill("減益", [], new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, Rounds: 3));

        var outcome = RunWithMonsterSkill(weaken, PlayerAttacksFirst);

        // 物理 ×0.5 → 50
        Assert.Equal(50, FirstAttackBy(outcome, CombatSide.Player).Damage);
    }

    [Fact]
    public void Run_BothSidesAttackChanges_Combine()
    {
        var playerSkill = Skill("爆氣", [], RaiseAttack);
        var weaken = Skill("減益", [], new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -50, null, null, Rounds: 3));

        // 擲骰：玩家施放 → 怪物施放 → 先攻 → 命中 → 暴擊 → 傷害；100 × 2 × 0.5 = 100
        var outcome = WogBattle.Run(Player(), Monster(), [playerSkill], null,
            new ScriptedRandom(NoCritical, FirstRoll, FirstRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll), null, monsterSkills: [weaken]);

        Assert.Equal(100, FirstAttackBy(outcome, CombatSide.Player).Damage);
    }

    [Fact]
    public void Run_MonsterDamageReduction_AppliesToPlayerAndPet()
    {
        var reduction = Skill("魔力盾", [], new DamageReductionEffect(SkillAttackKind.Physical, 50, Rounds: 3));
        var pet = new BattlePet("小雪", Player() with { PhysicalDamage = Damage.Fixed(100) }, [], EntryPercent: 100);

        // 擲骰：寵物登場 → 怪物施放 → 先攻玩家 → 玩家命中、不暴擊、傷害 → 寵物命中、不暴擊、傷害（只有物理、不擲選面）→ 怪物落空
        // 怪物物理護甲 50：玩家與寵物的 100 都減傷 50/150 → 67
        var outcome = WogBattle.Run(Player(), Monster() with { PhysicalArmor = 50 }, [], null,
            new ScriptedRandom(LastRoll, FirstRoll, FirstRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll, NoCritical, FirstRoll),
            pet: null, monsterSkills: [reduction], battlePet: pet);

        // 兩者都是 67 減半四捨五入 34
        Assert.Equal(34, FirstAttackBy(outcome, CombatSide.Player).Damage);
        Assert.Equal(34, FirstAttackBy(outcome, CombatSide.Pet).Damage);
    }

    [Fact]
    public void Run_MonsterRatingChange_DoesNotChangeFirstAttacker()
    {
        // 規格 combat-stat-weights「Initiative ignores rating changes」：怪物迴避 +300% 不改敏捷，玩家敏捷 20 對怪物 10 的先攻率仍是 80，擲 0.5 玩家先
        var haste = Skill("急影", [], new StatChangeEffect(SkillTarget.Caster, SkillStat.EvasionRating, 300, null, null, Rounds: 3));

        // 技能確實生效：怪物迴避 10 → 40，玩家命中 70−20×(40÷20−1) = 50；擲 0.85 → 86 落空（沒有技能時 70＋30×(20÷10−1) = 100 會打中）
        var outcome = RunWithMonsterSkill(haste, [FirstRoll, NoCritical, 0.85], monster: Monster() with { Agility = 10 });
        var withoutSkill = WogBattle.Run(Player(), Monster() with { Agility = 10 }, [], null, new ScriptedRandom(NoCritical, NoCritical, 0.85), null);

        var first = outcome.Events.OfType<AttackEvent>().First();
        Assert.Equal((CombatSide.Player, false), (first.Attacker, first.Hit));
        Assert.True(withoutSkill.Events.OfType<AttackEvent>().First().Hit);
    }

    [Fact]
    public void Run_MonsterEvasion_LowersPlayerHit()
    {
        // 玩家命中 70，怪物迴避 30 → 40；擲 50 落空（沒有技能時命中）
        var evasion = Skill("煙遁", [], new StatChangeEffect(SkillTarget.Caster, SkillStat.Evasion, null, 30, null, Rounds: 3));

        var outcome = RunWithMonsterSkill(evasion, [FirstRoll, FirstRoll, 0.5]);

        Assert.False(FirstAttackBy(outcome, CombatSide.Player).Hit);
    }

    [Fact]
    public void Run_MonsterHitRate_RaisesItsHit()
    {
        // 怪物命中 70，命中 +30 → 100；擲 99 打中（沒有技能時落空）
        var focus = Skill("心眼", [], new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, null, 30, null, Rounds: 3));

        var outcome = RunWithMonsterSkill(focus, [FirstRoll, LastRoll, 0.99]);

        Assert.True(FirstAttackBy(outcome, CombatSide.Monster).Hit);
    }

    [Fact]
    public void Run_MonsterCriticalBonus_RaisesItsCriticalChance()
    {
        // 怪物敏捷 20 對玩家力量 100：基本暴擊率 0（低於 0 夾成 0），加 50 = 50；擲 30 暴擊（沒有技能時不暴擊）
        var critical = Skill("要害狙擊", [], new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalCriticalChance, null, 50, null, Rounds: 3));

        var outcome = RunWithMonsterSkill(critical, [FirstRoll, LastRoll, FirstRoll, 0.3]);

        Assert.True(FirstAttackBy(outcome, CombatSide.Monster).Critical);
    }

    [Fact]
    public void Run_MonsterBonusDamage_AddsToItsHit()
    {
        // 怪物力量 100 × 20% = 20，100 + 20
        var bonus = Skill("重擊", [], new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.Strength, 0.2)], Rounds: 3));

        var outcome = RunWithMonsterSkill(bonus, MonsterAttacksFirst);

        Assert.Equal(120, FirstAttackBy(outcome, CombatSide.Monster).Damage);
    }

    [Fact]
    public void Run_MonsterAttackElement_AppliesToItsHit()
    {
        // 火 3 剋木 4：100 × 1.2 = 120
        var element = Skill("魔劍-火", [], new AttackElementEffect(3, Rounds: 3));

        var outcome = RunWithMonsterSkill(element, MonsterAttacksFirst, Player(element: 4));

        Assert.Equal(120, FirstAttackBy(outcome, CombatSide.Monster).Damage);
    }

    [Fact]
    public void Run_MonsterDefenseElement_AppliesToPlayerHit()
    {
        // 火 3 打防禦屬性轉成木 4 的怪物：100 × 1.2 = 120
        var element = Skill("魔盾-木", [], new DefenseElementEffect(4, Rounds: 3));

        var outcome = RunWithMonsterSkill(element, PlayerAttacksFirst, Player(element: 3));

        Assert.Equal(120, FirstAttackBy(outcome, CombatSide.Player).Damage);
    }

    private static EquippedSkill Timed(SkillTiming timing, string name, params SkillEffect[] effects) =>
        new(new SkillDefinition(name, name, SkillType.Active, timing, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]), 1, 1);

    // 機率 100、冷卻 10、只有出手清單的攻擊技能
    private static EquippedSkill StrikeSkill(params SkillStrike[] strikes) =>
        new(new SkillDefinition("strike", "強擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = strikes }]) { Role = SkillRole.Attack }, 1, 1);

    // 規格 skill-strikes「A monster's strikes」：物理、魔法各一筆 → 兩筆各一份的攻擊事件，照順序，沒有普通攻擊。
    // 擲骰：先攻怪物 → 發動 → 物理命中、暴擊、傷害 → 魔法暴擊、傷害、魔法抵抗
    [Fact]
    public void Monster_strikes_of_two_entries()
    {
        var monster = Monster(hp: 100_000) with { PhysicalDamage = Damage.Fixed(100), MagicDamage = Damage.Fixed(100) };
        var strike = StrikeSkill(
            new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null),
            new SkillStrike(StrikeSource.MagicDamage, 150, 1, DamageType.Magic, JudgedAs: null));

        var outcome = RunWithMonsterSkill(strike, [LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll, NoCritical, FirstRoll, LastRoll], monster: monster);

        var hits = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>()
            .Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal([(AttackKind.Physical, 100), (AttackKind.Magic, 150)], hits.Select(hit => (Assert.Single(hit.Parts).Kind, hit.Damage)));
        // 兩筆共 2 下平分在怪物那一個動作（0.5 秒）內
        Assert.Equal(0.5 / 2, hits[1].AtSeconds - hits[0].AtSeconds, 6);
    }

    // 規格 skill-strikes「Hit and critical follow the judged side」也適用於怪物：先魔法、後物理各一筆 →
    // 怪物的「物理命中後」只在第二下（物理）之後觸發一次（擲骰全 0：都命中）
    [Fact]
    public void Monster_after_hit_skill_is_decided_hit_by_hit()
    {
        var monster = Monster(hp: 50_000, hpMax: 100_000) with { PhysicalDamage = Damage.Fixed(100), MagicDamage = Damage.Fixed(100) };
        var strike = StrikeSkill(
            new SkillStrike(StrikeSource.MagicDamage, 100, 1, DamageType.Physical, JudgedAs: null),
            new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null));
        var bloodthirst = new EquippedSkill(Timed(SkillTiming.AfterHit, "嗜血", new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0)).Skill, 1, 2);

        var outcome = WogBattle.Run(Player(), monster, [], null, new ScriptedRandom(FirstRoll), null, monsterSkills: [strike, bloodthirst]);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        var hits = firstRound.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        var drains = firstRound.OfType<SkillEvent>().Where(cast => cast.SkillName == "嗜血").ToList();
        Assert.Equal(2, hits.Count);
        Assert.NotEqual(hits[0].AtSeconds, hits[1].AtSeconds);
        Assert.Equal(hits[1].AtSeconds, Assert.Single(drains).AtSeconds);
    }

    // 規格 skill-strikes「A level with a strike needs no effect」也適用於怪物技能：滿 HP 的怪物，只有出手設定的一級照樣發動。
    // 擲骰：先攻怪物 → 發動 → 命中、暴擊、傷害
    [Fact]
    public void Monster_strike_only_level_strikes()
    {
        var monster = Monster(hp: 100_000) with { PhysicalDamage = Damage.Fixed(100) };
        var strike = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.True, JudgedAs: null));

        var outcome = RunWithMonsterSkill(strike, [LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll], monster: monster);

        var part = Assert.Single(FirstAttackBy(outcome, CombatSide.Monster).Parts);
        Assert.Equal((DamageType.True, 150), (part.DamageType, part.Damage));
    }

    // 規格 skill-strikes「A two-sided entry deals physical and magic damage in one hit」：怪物也一樣，一下一個攻擊事件、物理 100 與魔法 50 兩份。
    // 擲骰：先攻怪物 → 發動 → 物理命中、暴擊、傷害 → 魔法暴擊、傷害、魔法抵抗 0.99
    [Fact]
    public void Monster_two_sided_strike_hits_with_both_parts()
    {
        var monster = Monster(hp: 100_000) with { MagicDamage = Damage.Fixed(50) };
        var strike = StrikeSkill(new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 100, MagicPercent = 100 });

        var outcome = RunWithMonsterSkill(strike, [LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll, NoCritical, FirstRoll, LastRoll], monster: monster);

        var hit = Assert.Single(outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Monster);
        Assert.Equal([(AttackKind.Physical, 100), (AttackKind.Magic, 50)], hit.Parts.Select(part => (part.Kind, part.Damage)));
        Assert.Equal(850, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster).TargetHealthPointsAfter);
    }

    // 規格 skill-strikes「The physical part can miss while the magic part lands」也適用於怪物的追加出手：普通攻擊打中後，
    // 兩面的追加出手物理那份落空、魔法那份打中，這一下算打中，那一筆的命中後效果（回復最大 HP 10%）觸發。
    // 擲骰：先攻怪物 → 普通攻擊命中、不暴擊、傷害 → 追加出手物理落空 → 魔法不暴擊、傷害、不抵抗
    [Fact]
    public void Monster_two_sided_follow_up_lands_with_its_magic_part_when_the_physical_part_misses()
    {
        var monster = Monster(hp: 50_000, hpMax: 100_000) with { MagicDamage = Damage.Fixed(50) };
        var twoSided = new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null)
        {
            PhysicalPercent = 100, MagicPercent = 100, OnHit = [new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfMaximum = 10 }],
        };
        var echo = new EquippedSkill(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [twoSided] }]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Player(), monster, [], null,
            new ScriptedRandom(LastRoll, LastRoll, FirstRoll, NoCritical, FirstRoll, LastRoll, NoCritical, FirstRoll, LastRoll), null, monsterSkills: [echo]);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        var followUp = firstRound.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ElementAt(1);
        Assert.Equal([(AttackKind.Physical, false), (AttackKind.Magic, true)], followUp.Parts.Select(part => (part.Kind, part.Hit)));
        Assert.Contains(firstRound.OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Monster && cast.Triggered && cast.Heal == 10_000);
    }

    // 規格 skill-strikes「A two-sided entry deals physical and magic damage in one hit」：怪物兩面的一下兩份都打中時，
    // 照兩份普通攻擊的規則，物理那份試物理命中後、魔法那份試魔法命中後的技能（擲骰全 0：玩家先攻、都命中）
    [Fact]
    public void Monster_two_sided_hit_tries_its_after_magic_hit_skill_when_both_parts_land()
    {
        var monster = Monster(hp: 50_000, hpMax: 100_000) with { MagicDamage = Damage.Fixed(50) };
        var strike = StrikeSkill(new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 100, MagicPercent = 100 });
        var magicDrain = new EquippedSkill(Timed(SkillTiming.AfterMagicHit, "魔吸", new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0)).Skill, 1, 2);

        var outcome = WogBattle.Run(Player(), monster, [], null, new ScriptedRandom(FirstRoll), null, monsterSkills: [strike, magicDrain]);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        var hit = Assert.Single(firstRound.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Monster);
        Assert.All(hit.Parts, part => Assert.True(part.Hit));
        Assert.Contains(firstRound.OfType<SkillEvent>(), cast => cast.SkillName == "魔吸");
    }

    // 規格 skill-strikes「A monster's strike」：魔法傷害 100 的 2 下 → 兩筆各一份魔法的攻擊事件，沒有普通攻擊（普通攻擊會打物理）。
    // 擲骰：先攻怪物 → 發動 → 每下暴擊、傷害、魔法抵抗
    [Fact]
    public void Monster_strike_replaces_its_normal_attack()
    {
        var monster = Monster(hp: 100_000) with { MagicDamage = Damage.Fixed(100) };
        var strike = StrikeSkill(new SkillStrike(StrikeSource.MagicDamage, 100, 2, DamageType.Magic, JudgedAs: null));

        var outcome = RunWithMonsterSkill(strike, [LastRoll, FirstRoll, NoCritical, FirstRoll, LastRoll, NoCritical, FirstRoll, LastRoll], monster: monster);

        var hits = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>()
            .Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal([(AttackKind.Magic, 100), (AttackKind.Magic, 100)], hits.Select(hit => (Assert.Single(hit.Parts).Kind, hit.Damage)));
    }

    // 規格 skill-strikes：怪物的「物理命中後」技能只在判定面是物理的一下命中時觸發，跟造成的類型無關（擲骰全 0：都命中）
    [Theory]
    [InlineData(StrikeSource.PhysicalDamage, DamageType.True, true)]
    [InlineData(StrikeSource.MagicDamage, DamageType.Physical, false)]
    public void Monster_after_hit_skill_triggers_on_a_physical_judged_strike_only(StrikeSource source, DamageType damageType, bool triggers)
    {
        var monster = Monster(hp: 50_000, hpMax: 100_000) with { PhysicalDamage = Damage.Fixed(100), MagicDamage = Damage.Fixed(100) };
        var strike = StrikeSkill(new SkillStrike(source, 100, 1, damageType, JudgedAs: null));
        var bloodthirst = new EquippedSkill(Timed(SkillTiming.AfterHit, "嗜血", new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0)).Skill, 1, 2);

        var outcome = WogBattle.Run(Player(), monster, [], null, new ScriptedRandom(FirstRoll), null, monsterSkills: [strike, bloodthirst]);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<SkillEvent>();
        Assert.Contains(firstRound, cast => cast.SkillName == "強擊");
        Assert.Equal(triggers, firstRound.Any(cast => cast.SkillName == "嗜血"));
    }

    // 規格 skill-strikes：怪物出手的每一下跟普通攻擊一樣可能被寵物代擋。物理傷害 100 的 150% → 寵物擋下 150。
    // 擲骰：先攻怪物 → 發動 → 命中、暴擊、傷害 → 代擋
    [Fact]
    public void Pet_guard_takes_a_hit_of_a_monster_strike()
    {
        var strike = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.Physical, JudgedAs: null));
        var pet = new PetCombatant("小雪", Attack: 0, Magic: 0, Guard: 500, Activation: 35);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [], null,
            new ScriptedRandom(LastRoll, LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll), pet, monsterSkills: [strike]);

        Assert.Equal(150, outcome.Events.OfType<PetGuardEvent>().First().Damage);
        Assert.DoesNotContain(outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>(),
            attack => attack.Attacker == CombatSide.Monster);
    }

    // 機率 100、冷卻 10 的攻擊技能，一級另有 effects
    private static EquippedSkill StrikeSkillWith(IReadOnlyList<SkillEffect> effects, params SkillStrike[] strikes) =>
        new(new SkillDefinition("strike", "強擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects) { Strikes = strikes }]) { Role = SkillRole.Attack }, 1, 1);

    private static readonly StatChangeEffect DoubleDamage = new(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 100, Amount: null, Scaling: null, Rounds: 3);

    // 規格 skill-strikes：怪物的出手清單與玩家相同。2 下、命中後自己物理傷害 +100% → 第一下 100、第二下 200。
    // 擲骰：先攻怪物 → 發動 → 每下命中、暴擊 0.5、傷害
    [Fact]
    public void Monster_on_hit_effect_triggers()
    {
        var strike = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, JudgedAs: null) { OnHit = [DoubleDamage] });

        var outcome = RunWithMonsterSkill(strike, [LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll, NoCritical, FirstRoll], monster: Monster(hp: 100_000));

        var hits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Take(2);
        Assert.Equal([100, 200], hits.Select(hit => hit.Damage));
    }

    // 怪物命中後回復傷害的 50%：那一下 100 → 回復 50，記一筆怪物的觸發事件，時間同那一下。擲骰：先攻怪物 → 發動 → 命中、暴擊、傷害
    [Fact]
    public void Monster_triggered_heal_is_reported()
    {
        var drain = new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0);
        var strike = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { OnHit = [drain] });

        var outcome = RunWithMonsterSkill(strike, [LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll], monster: Monster(hp: 500));

        var triggered = outcome.Events.OfType<SkillEvent>().Single(cast => cast.Triggered);
        Assert.Equal((CombatSide.Monster, 50, FirstAttackBy(outcome, CombatSide.Monster).AtSeconds), (triggered.Caster, triggered.Heal, triggered.AtSeconds));
    }

    // 怪物也一樣：2 下、任一下命中後回復最大 HP 1%（缺 500）；第一下 100 打倒 100 HP 的玩家 → 仍回復 10。
    // 擲骰：先攻怪物 → 發動 → 命中、暴擊、傷害
    [Fact]
    public void Monster_waiting_restore_still_resolves_when_the_player_falls()
    {
        var restore = new RestoreEffect(SkillResource.HitPoints, null, null, 0) { PercentOfMaximum = 1, When = SkillEffectWhen.AnyStrikeHit };
        var strike = StrikeSkillWith([restore], new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, JudgedAs: null));

        var outcome = RunWithMonsterSkill(strike, [LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll], player: Player(hp: 100), monster: Monster(hp: 500));

        Assert.Equal(CombatSide.Monster, outcome.Winner);
        Assert.Equal(10, outcome.Events.OfType<SkillEvent>().Single(cast => cast.Triggered).Heal);
    }

    // 規格 skill-strikes「A guarded hit does not trigger」：2 下，第一下被寵物代擋 → 不觸發命中後效果（第二下仍是 100），
    // 全部命中後的減傷也不成立（玩家接著的攻擊仍是 100）。
    // 擲骰（備用 0.5）：先攻怪物 → 發動 → 第一下命中、暴擊、傷害、代擋成立 → 第二下命中、暴擊、傷害、代擋不成立 → 玩家命中、暴擊、傷害
    [Fact]
    public void Guarded_hit_does_not_trigger()
    {
        var weaken = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, Percent: -50, Amount: null, Scaling: null, Rounds: 3) { When = SkillEffectWhen.AllStrikesHit };
        var strike = StrikeSkillWith([weaken], new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, JudgedAs: null) { OnHit = [DoubleDamage] });
        var pet = new PetCombatant("小雪", Attack: 0, Magic: 0, Guard: 500, Activation: 35);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [], null,
            new ScriptedRandom(NoCritical, [LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll, LastRoll, FirstRoll, NoCritical, FirstRoll]),
            pet, monsterSkills: [strike]);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        Assert.Equal(100, Assert.Single(firstRound.OfType<PetGuardEvent>()).Damage);
        Assert.Equal(100, firstRound.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Monster).Damage);
        Assert.Equal(100, firstRound.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Player).Damage);
    }

    // 規格 skill-strikes「A buff after every hit landed」也適用於怪物：2 下都中、全部命中後玩家物理傷害 −50% → 玩家接著的攻擊 50。
    // 擲骰（備用 0.5）：先攻怪物 → 發動 → 每下命中、暴擊、傷害 → 玩家命中、暴擊、傷害
    [Fact]
    public void Monster_waiting_effect_after_all_hits()
    {
        var weaken = new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, Percent: -50, Amount: null, Scaling: null, Rounds: 3) { When = SkillEffectWhen.AllStrikesHit };
        var strike = StrikeSkillWith([weaken], new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, JudgedAs: null));

        var outcome = RunWithMonsterSkill(strike, [LastRoll, FirstRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll, NoCritical, FirstRoll],
            monster: Monster(hp: 100_000));

        Assert.Equal(50, FirstAttackBy(outcome, CombatSide.Player).Damage);
    }

    [Fact]
    public void Run_MonsterMultiHit_StopsWhenPlayerFalls()
    {
        var combo = Skill("連擊", [], new MultiHitEffect(SkillAttackKind.Physical, 3, Rounds: 3));

        // 每下 100，玩家 200：第 2 下倒下，第 3 下不打
        var outcome = RunWithMonsterSkill(combo, [FirstRoll, LastRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll, NoCritical, FirstRoll], Player(hp: 200));

        var hits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal([100, 0], hits.Select(hit => hit.TargetHealthPointsAfter));
        // 3 下平分在怪物那一個動作（0.5 秒）內，第 2 下不是下一回合才打
        Assert.Equal(0.5 / 3, hits[1].AtSeconds - hits[0].AtSeconds, 6);
        Assert.Equal(CombatSide.Monster, outcome.Winner);
    }

    [Fact]
    public void Run_MonsterAfterHit_UsesItsDamage()
    {
        var bloodthirst = Timed(SkillTiming.AfterHit, "嗜血", new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0));

        // 擲骰：先攻怪物 → 命中、不暴擊、傷害 100 → 命中後技能回復 50
        var outcome = RunWithMonsterSkill(bloodthirst, [LastRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll], monster: Monster(hp: 500));

        var cast = outcome.Events.OfType<SkillEvent>().First();
        Assert.Equal((CombatSide.Monster, 50), (cast.Caster, cast.Heal));
        Assert.Equal(FirstAttackBy(outcome, CombatSide.Monster).AtSeconds, cast.AtSeconds);
    }

    [Fact]
    public void Run_GuardedHit_TriggersNoAfterHitSkill()
    {
        var bloodthirst = Timed(SkillTiming.AfterHit, "嗜血", new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0));
        var pet = new PetCombatant("小雪", Attack: 0, Magic: 0, Guard: 500, Activation: 35);

        // 擲骰：先攻怪物 → 命中、不暴擊、傷害 → 寵物代擋；之後全部落空
        var outcome = WogBattle.Run(Player(), Monster(hp: 500), [], null,
            new ScriptedRandom(LastRoll, LastRoll, FirstRoll, NoCritical, FirstRoll, FirstRoll), pet, monsterSkills: [bloodthirst]);

        Assert.NotEmpty(outcome.Events.OfType<PetGuardEvent>());
        Assert.Empty(outcome.Events.OfType<SkillEvent>());
    }

    [Fact]
    public void Run_MonsterDamageOverTime_CanDefeatPlayer()
    {
        var poison = Skill("施毒", [], new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3));

        // 怪物力量 100：精神相同抵抗 30% → 回合結束扣 70，玩家 50 倒下；雙方攻擊都落空
        var outcome = WogBattle.Run(Player(hp: 50), Monster(), [], null, new ScriptedRandom(LastRoll), null, monsterSkills: [poison]);

        var lasting = outcome.Events.OfType<SkillEvent>().Last();
        Assert.Equal((CombatSide.Monster, true, 70, (int?)0), (lasting.Caster, lasting.Lasting, lasting.Damage, lasting.OpponentHealthPointsAfter));
        Assert.IsType<DefeatEvent>(outcome.Events[^1]);
        Assert.Equal(CombatSide.Player, ((DefeatEvent)outcome.Events[^1]).Loser);
        Assert.Equal(CombatSide.Monster, outcome.Winner);
    }

    [Fact]
    public void Run_MonsterSkillDamage_SkipsPetGuard()
    {
        var starlight = Skill("星芒", [], new PercentDamageEffect(10, 0));
        var pet = new PetCombatant("小雪", Attack: 0, Magic: 0, Guard: 500, Activation: 35);

        // 全部擲 1：代擋（1 < 35）隨時都能成立，技能傷害仍然直接打在玩家身上
        var outcome = WogBattle.Run(Player(), Monster(), [], null, new ScriptedRandom(FirstRoll), pet, monsterSkills: [starlight]);

        Assert.Equal(900, outcome.Events.OfType<SkillEvent>().First().OpponentHealthPointsAfter);
        Assert.Empty(outcome.Events.TakeWhile(battleEvent => battleEvent is not AttackEvent).OfType<PetGuardEvent>());
    }

    // 回合結束玩家先、怪物後；持續傷害移到下一回合開頭，怪物身上的先（規格 monster-skills「Monster casts happen after the player's」）
    [Fact]
    public void Run_RoundEnd_TriesPlayerThenMonster_DamageOverTimeNextRound()
    {
        SkillEffect Poison() => new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.01)], Rounds: 3);
        SkillEffect Restore() => new RestoreEffect(SkillResource.SkillPoints, null, null, 0) { PercentOfMaximum = 1 };
        var player = new[] { Timed(SkillTiming.BeforeAttack, "玩家毒", Poison()), Timed(SkillTiming.RoundEnd, "玩家回合結束", Restore()) with { Slot = 2 } };
        var monster = new[] { Timed(SkillTiming.BeforeAttack, "怪物毒", Poison()), Timed(SkillTiming.RoundEnd, "怪物回合結束", Restore()) with { Slot = 2 } };

        var outcome = WogBattle.Run(Player(sp: 50), Monster(sp: 50), player, null, new ScriptedRandom(LastRoll), null, monsterSkills: monster);

        // 第 1 回合出手前兩招在 1.0、1.5，雙方出手 2.0、2.5，回合結束從 3.0 開始，第 2 回合 4.0
        var fromFirstRoundEnd = outcome.Events.Where(battleEvent => battleEvent.AtSeconds >= 3.0).Take(5)
            .Select(battleEvent => battleEvent is SkillEvent cast ? (cast.SkillName, cast.Caster, cast.Lasting) : (battleEvent.GetType().Name, (CombatSide?)null, false));
        Assert.Equal(
        [
            ("玩家回合結束", CombatSide.Player, false),
            ("怪物回合結束", CombatSide.Monster, false),
            (nameof(RoundEvent), null, false),
            ("玩家毒", CombatSide.Player, true),
            ("怪物毒", CombatSide.Monster, true),
        ], fromFirstRoundEnd);
    }

    [Fact]
    public void Run_MonsterRoundEndSkill_CanDefeatPlayer()
    {
        var finisher = Timed(SkillTiming.RoundEnd, "星芒", new PercentDamageEffect(100, 0));

        var outcome = WogBattle.Run(Player(), Monster(), [], null, new ScriptedRandom(LastRoll), null, monsterSkills: [finisher]);

        Assert.Equal(CombatSide.Player, ((DefeatEvent)outcome.Events[^1]).Loser);
        Assert.Equal(CombatSide.Monster, outcome.Winner);
    }

    // 只在發動回合生效，下一回合可以再發動；用施放時間判斷第幾回合
    private static readonly SkillEffect OneRoundBuff = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 0);

    [Fact]
    public void Run_StunnedPlayer_DoesNotAttack()
    {
        var stun = Skill("暈擊", [], new StunEffect(100, Rounds: 3));

        var outcome = RunWithMonsterSkill(stun, [FirstRoll, FirstRoll, FirstRoll]);

        var attack = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal((true, false, 0, 1000), (attack.Stunned, attack.Hit, attack.Damage, attack.TargetHealthPointsAfter));
    }

    [Fact]
    public void Run_PlayerSilencesMonster_BlocksForRounds()
    {
        // 玩家的 SP 只夠放一次，第 3 回合不會再封鎖。怪物精神 1 對玩家 1000：抵抗率 0.06%，封鎖 99.94% 擲 0.99 成功
        var silence = Skill("葬心", [new SkillCost(SkillCostKind.SkillPoints, 5)], new SilenceEffect(100, Rounds: 2));

        var outcome = WogBattle.Run(Player(sp: 5) with { Spirit = 1000 }, Monster() with { Spirit = 1 }, [silence], null, new ScriptedRandom(LastRoll), null, monsterSkills: [Skill("爆氣", [], OneRoundBuff)]);

        // 第 1 回合：封鎖 1.0、雙方出手 1.5、2.0；第 2 回合只有雙方出手 2.5、3.0；第 3 回合從 3.5 開始
        var firstCast = outcome.Events.OfType<SkillEvent>().First(cast => cast.Caster == CombatSide.Monster);
        Assert.Equal(3.5, firstCast.AtSeconds);
    }

    [Fact]
    public void Run_MonsterSilencesPlayer_BlocksRoundEndSkill()
    {
        // 玩家精神 1 對怪物 1000：抵抗率 0.06%，封鎖 99.94% 擲 0.99 成功
        var silence = Skill("葬心", [], new SilenceEffect(100, Rounds: 1));
        var roundEnd = Timed(SkillTiming.RoundEnd, "回合結束", OneRoundBuff);

        var outcome = WogBattle.Run(Player() with { Spirit = 1 }, Monster() with { Spirit = 1000 }, [roundEnd], null, new ScriptedRandom(LastRoll), null, monsterSkills: [silence]);

        Assert.DoesNotContain(outcome.Events.OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Player);
    }

    [Fact]
    public void Run_FailedSilenceRoll_BlocksNothing()
    {
        var silence = Skill("葬心", [], new SilenceEffect(10, Rounds: 2));

        // 怪物精神 1 對玩家 1000（抵抗 0.06%，封鎖 9.99%）；擲骰：玩家發動 → 封鎖擲 0.1 → 10 落空 → 怪物照常施放
        var outcome = WogBattle.Run(Player() with { Spirit = 1000 }, Monster() with { Spirit = 1 }, [silence], null, new ScriptedRandom(LastRoll, FirstRoll, 0.1), null, monsterSkills: [Skill("爆氣", [], OneRoundBuff)]);

        // 第 1 回合玩家 1.0 施放後，怪物緊接在 1.5 施放
        var firstCast = outcome.Events.OfType<SkillEvent>().First(cast => cast.Caster == CombatSide.Monster);
        Assert.Equal(1.5, firstCast.AtSeconds);
    }

    // 封鎖 50% 對精神相同（10 對 10）的怪物：抵抗率 30% → 35%。擲骰：玩家發動 → 封鎖骰 0.345 成功、0.355 落空
    [Theory]
    [InlineData(0.345, true)]
    [InlineData(0.355, false)]
    public void Silence_IsReducedByTheTargetsResistance(double roll, bool silenced)
    {
        var silence = Skill("葬心", [], new SilenceEffect(50, Rounds: 2));

        var outcome = WogBattle.Run(Player(), Monster(), [silence], null, new ScriptedRandom(LastRoll, FirstRoll, roll), null, monsterSkills: [Skill("爆氣", [], OneRoundBuff)]);

        // 沒被封鎖時，怪物緊接在玩家 1.0 施放之後的 1.5 施放
        Assert.Equal(silenced, !outcome.Events.OfType<SkillEvent>().Any(cast => cast.Caster == CombatSide.Monster && cast.AtSeconds == 1.5));
    }

    // 持續傷害是真實傷害：護甲 100000 也不減，只乘（1−抵抗率）；精神相同 → 100 × 70% = 70，事件標示真實傷害
    [Fact]
    public void DamageOverTime_IgnoresArmorAndIsResisted()
    {
        var poison = Skill("施毒", [], new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3));
        var armored = Player() with { PhysicalArmor = 100000, MagicArmor = 100000 };

        var outcome = WogBattle.Run(armored, Monster(), [], null, new ScriptedRandom(LastRoll), null, monsterSkills: [poison]);

        var lasting = outcome.Events.OfType<SkillEvent>().First(cast => cast.Lasting);
        Assert.Equal((70, true), (lasting.Damage, lasting.TrueDamage));
    }

    [Fact]
    public void Run_SilenceRoll_ComesAfterEffectChances()
    {
        var weakenThenSilence = Skill("葬心", [new SkillCost(SkillCostKind.SkillPoints, 5)],
            new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, -1, null, null, Rounds: 2) { Chance = 50 }, new SilenceEffect(10, Rounds: 2));

        // 擲骰：玩家發動 → 效果機率擲 100 落空 → 封鎖擲 1 成功；順序相反的話封鎖會落空
        var outcome = WogBattle.Run(Player(sp: 5), Monster(), [weakenThenSilence], null, new ScriptedRandom(LastRoll, FirstRoll, LastRoll, FirstRoll), null,
            monsterSkills: [Skill("爆氣", [], OneRoundBuff)]);

        // 時間同 Run_PlayerSilencesMonster_BlocksForRounds：第 3 回合從 3.5 開始
        var firstCast = outcome.Events.OfType<SkillEvent>().First(cast => cast.Caster == CombatSide.Monster);
        Assert.Equal(3.5, firstCast.AtSeconds);
    }

    // 怪物出手前的技能佔一個動作：技能 1.0，之後的出手 1.5。擲骰全是 0.99：怪物技能發動、怪物先攻、雙方落空
    [Fact]
    public void Monster_skill_takes_half_a_second()
    {
        var monster = Skill("怪物的技能", [], RaiseAttack);

        var outcome = WogBattle.Run(Player(), Monster(), [], null, new ScriptedRandom(LastRoll), null, monsterSkills: [monster]);

        Assert.Equal(
            [(typeof(RoundEvent), 1.0), (typeof(SkillEvent), 1.0), (typeof(AttackEvent), 1.5), (typeof(AttackEvent), 2.0)],
            outcome.Events.Take(4).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
    }

    // 回合結束的技能與每個持續傷害各佔一個動作。局面同 Run_RoundEnd_TriesPlayerThenMonster_DamageOverTimeNextRound：
    // 第一回合 玩家毒 1.0、怪物毒 1.5、雙方出手 2.0 與 2.5，回合結束的兩招 3.0、3.5，第二回合 4.0，接著兩個持續傷害 4.0、4.5
    [Fact]
    public void Round_end_skills_and_damage_over_time_take_half_a_second_each()
    {
        SkillEffect Poison() => new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 0.01)], Rounds: 3);
        SkillEffect Restore() => new RestoreEffect(SkillResource.SkillPoints, null, null, 0) { PercentOfMaximum = 1 };
        var player = new[] { Timed(SkillTiming.BeforeAttack, "玩家毒", Poison()), Timed(SkillTiming.RoundEnd, "玩家回合結束", Restore()) with { Slot = 2 } };
        var monster = new[] { Timed(SkillTiming.BeforeAttack, "怪物毒", Poison()), Timed(SkillTiming.RoundEnd, "怪物回合結束", Restore()) with { Slot = 2 } };

        var outcome = WogBattle.Run(Player(sp: 50), Monster(sp: 50), player, null, new ScriptedRandom(LastRoll), null, monsterSkills: monster);

        Assert.Equal(
            [1.0, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.0, 4.5],
            outcome.Events.Take(10).Select(battleEvent => battleEvent.AtSeconds));
        Assert.Equal(new RoundEvent(4.0, 2), outcome.Events[7]);
        Assert.All(outcome.Events.Skip(8).Take(2), battleEvent => Assert.True(battleEvent is SkillEvent { Lasting: true }));
    }

    // 規格 battle-turn-flow「Monsters follow the same rule」：兩招發動率 100 的攻擊技能，怪物出手時只記第一招；
    // 那一招緊接在怪物的出手之前（擲骰 0.99：怪物先攻、雙方都落空）
    [Fact]
    public void Monster_uses_one_attack_skill_per_action()
    {
        SkillDefinition AttackSkill(string id) => new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [], [], [new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.Strength, 0.1)], Rounds: 1)])])
            { Role = SkillRole.Attack }.WithActivationRate(100);

        var outcome = WogBattle.Run(Player(), Monster(), [], null, new ScriptedRandom(LastRoll), null,
            monsterSkills: [new EquippedSkill(AttackSkill("first"), 1, 1), new EquippedSkill(AttackSkill("second"), 1, 2)]);

        var round = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        var cast = Assert.Single(round.OfType<SkillEvent>());
        Assert.Equal(("first", CombatSide.Monster), (cast.SkillId, cast.Caster));
        Assert.Equal(CombatSide.Monster, Assert.IsType<AttackEvent>(round[round.IndexOf(cast) + 1]).Attacker);
    }

    // 測試內容（TestContent）裡給怪物用的技能
    private static EquippedSkill TestMonsterSkill(string id) => new(TestGameContent.Instance.GetSkill(id), 1, 1);

    // 規格 skill-effects「A monster endures」：怪物 HP 50、常駐撐住 1 次，玩家先攻命中 100 → 剩 1 HP，記下怪物的撐住事件。
    // 擲骰：先攻 0.0（玩家先）、其餘 0.5（命中、不暴擊）
    [Fact]
    public void A_monster_endures()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 50), [], null, new ScriptedRandom(NoCritical, FirstRoll), null,
            monsterSkills: [TestMonsterSkill("monster-endure")]);

        Assert.Equal(1, outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player).TargetHealthPointsAfter);
        var endured = Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.Endured);
        Assert.Equal((CombatSide.Monster, "monster-endure"), (endured.Caster, endured.SkillId));
    }

    // 規格 skill-effects「A monster restores over rounds」：雙方第 1 回合都發動每回合回復，第 2 回合開頭怪物的回復排在玩家之後。
    // 擲骰一律 0.99：雙方都落空
    [Fact]
    public void A_monster_restores_after_the_player()
    {
        var renewal = new EquippedSkill(TestGameContent.Instance.GetSkill("monster-renewal") with { Id = "player-renewal" }, 1, 1);

        var outcome = WogBattle.Run(Player(hp: 500), Monster(hp: 500), [renewal], null, new ScriptedRandom(LastRoll), null,
            monsterSkills: [TestMonsterSkill("monster-renewal")]);

        var restores = outcome.Events.OfType<SkillEvent>().Where(skill => skill.Lasting).Take(2).ToList();
        Assert.Equal([(CombatSide.Player, 10), (CombatSide.Monster, 10)], restores.Select(restore => (restore.Caster, restore.Heal)));
    }
}
