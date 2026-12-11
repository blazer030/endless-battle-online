using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 一次出手的各份。ScriptedRandom 的 NextDouble 照給的值；機率判定是 值×100 < 機率。
// 每一份的擲骰順序：物理擲命中 → 擲暴擊 → 擲傷害（暴擊不擲）→ 魔法擲魔法抵抗
public class RoundResolverTests
{
    private static CombatantState Fighter(
        DamageRange? physical = null, DamageRange? magic = null, int physicalArmor = 0, int magicArmor = 0, int agility = 10, int spirit = 10) =>
        new(100, 100, 0, 0, physical, magic, physicalArmor, magicArmor, agility, spirit, Element: 0, Strength: 0, Intelligence: 0);

    // 規格 Scenario「A mixed strike can hit with one part only」：舞者的物理那一份沒中（命中率 96.2，擲 0.99 → 99），
    // 魔法那一份必中：暴擊率 20 擲 0.5 不暴擊、傷害 100、魔法抵抗 20 擲 0.5 沒觸發
    [Fact]
    public void Strike_OfAMixedJobCanHitWithOnePartOnly()
    {
        var dancer = Fighter(physical: new DamageRange(100, 100), magic: new DamageRange(100, 100));
        var random = new ScriptedRandom(0, 0.99, 0.5, 0.0, 0.5);

        var result = RoundResolver.Strike(dancer, Fighter(), [AttackKind.Physical, AttackKind.Magic], random);

        Assert.Equal(
            [
                new StrikePart(AttackKind.Physical, Hit: false, Critical: false, Resisted: false, Damage: 0),
                new StrikePart(AttackKind.Magic, Hit: true, Critical: false, Resisted: false, Damage: 100),
            ],
            result.Parts);
        Assert.Equal(100, result.Damage);
        Assert.Equal(4, random.Consumed);
    }

    // 規格 Scenario「A magic part always hits」：精神 1 的術士打迴避 100000 的怪，不擲命中（只擲暴擊、傷害、魔法抵抗）
    [Fact]
    public void MagicPart_AlwaysHits()
    {
        var sorcerer = Fighter(magic: new DamageRange(50, 50), spirit: 1);
        var random = new ScriptedRandom(0, 0.99, 0.0, 0.99);

        var result = RoundResolver.Strike(sorcerer, Fighter(agility: 100000, spirit: 1), [AttackKind.Magic], random);

        Assert.True(Assert.Single(result.Parts).Hit);
        Assert.Equal(3, random.Consumed);
    }

    // 規格 Example「magic resistance table」：守方魔法抵抗 100、攻方智力 100 → 觸發率 20%；減傷後 200 的魔法那一份被抵抗時是 100。
    // 擲 0.1 → 10 < 20 觸發；擲 0.2 → 20 不小於 20，沒觸發
    [Theory]
    [InlineData(0.1, true, 100)]
    [InlineData(0.2, false, 200)]
    public void MagicPart_IsHalvedWhenResisted(double resistanceRoll, bool resisted, int damage)
    {
        var caster = Fighter(magic: new DamageRange(200, 200), spirit: 100) with { Intelligence = 100 };

        var result = RoundResolver.Strike(caster, Fighter(spirit: 100), [AttackKind.Magic], new ScriptedRandom(0, 0.99, 0.0, resistanceRoll));

        Assert.Equal(new StrikePart(AttackKind.Magic, Hit: true, Critical: false, resisted, damage), Assert.Single(result.Parts));
    }

    // 規格 Scenario「A physical part is never resisted」：戰士打精神 100000 的怪，只擲命中、暴擊、傷害
    [Fact]
    public void PhysicalPart_IsNeverResisted()
    {
        var warrior = Fighter(physical: new DamageRange(120, 120));
        var random = new ScriptedRandom(0, 0.0, 0.99, 0.0);

        var result = RoundResolver.Strike(warrior, Fighter(spirit: 100000), [AttackKind.Physical], random);

        Assert.Equal(new StrikePart(AttackKind.Physical, Hit: true, Critical: false, Resisted: false, Damage: 120), Assert.Single(result.Parts));
        Assert.Equal(3, random.Consumed);
    }

    // 規格 Scenario「A physical job's strike」：沒有魔法那一份的職業只打物理
    [Fact]
    public void Strike_OfAPhysicalJobHasOnePart()
    {
        var warrior = Fighter(physical: new DamageRange(500, 500));

        var outcome = WogBattle.Run(warrior, Fighter(), new ScriptedRandom(0.0));

        var first = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        Assert.Equal(AttackKind.Physical, Assert.Single(first.Parts).Kind);
        Assert.Equal([AttackKind.Physical, AttackKind.Magic], RoundResolver.PlayerKinds(Fighter(physical: new DamageRange(1, 1), magic: new DamageRange(1, 1))));
    }

    // 規格 combat-formulas「A physical job with magic damage strikes once」：戰士有魔法傷害數字，普通攻擊仍只打物理
    [Fact]
    public void Normal_attack_of_a_physical_job_with_magic_damage_has_one_part()
    {
        var warrior = Fighter(physical: new DamageRange(158, 210), magic: new DamageRange(53, 70)) with { NormalAttack = NormalAttack.Physical };

        Assert.Equal([AttackKind.Physical], RoundResolver.PlayerKinds(warrior));
        var outcome = WogBattle.Run(warrior, Fighter(), new ScriptedRandom(0.0));
        var first = outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        Assert.Equal(AttackKind.Physical, Assert.Single(first.Parts).Kind);
    }

    // 規格 combat-formulas「A job whose normal attack is Both」
    [Fact]
    public void Normal_attack_of_Both_has_two_parts()
    {
        var dancer = Fighter(physical: new DamageRange(29, 42), magic: new DamageRange(69, 98)) with { NormalAttack = NormalAttack.Both };

        Assert.Equal([AttackKind.Physical, AttackKind.Magic], RoundResolver.PlayerKinds(dancer));
    }

    private static SkillStrike StrikeOf(StrikeSource source, double percent, DamageType damageType, AttackKind? judgedAs = null) =>
        new(source, percent, Hits: 1, damageType, judgedAs);

    // 規格 skill-strikes Example「戰士」：物理傷害 158～210 的 150% → 237～315；暴擊不擲傷害，315×物理暴擊傷害 150% → 473。
    // 對手護甲 0；擲骰：命中、暴擊、傷害
    [Theory]
    [InlineData(0.99, 0.0, 237)]
    [InlineData(0.99, 0.9999, 315)]
    [InlineData(0.0, 0.5, 473)]
    public void Strike_of_physical_damage_at_150_percent_rolls_237_to_315(double criticalRoll, double damageRoll, int expected)
    {
        var warrior = Fighter(physical: new DamageRange(158, 210), magic: new DamageRange(53, 70));
        var random = new ScriptedRandom(0, 0.0, criticalRoll, damageRoll);

        var result = RoundResolver.SkillHit(warrior, Fighter(), StrikeOf(StrikeSource.PhysicalDamage, 150, DamageType.Physical), random);

        var part = Assert.Single(result.Parts);
        Assert.Equal((AttackKind.Physical, true, criticalRoll == 0.0, expected), (part.Kind, part.Hit, part.Critical, part.Damage));
    }

    // 規格 skill-strikes「A support buff applies to its own side only」：物理傷害 +20% 不影響魔法傷害的 100% → 53～70。
    // 魔法必中；擲骰：暴擊 0.99、傷害、魔法抵抗 0.99
    [Theory]
    [InlineData(0.0, 53)]
    [InlineData(0.9999, 70)]
    public void Support_buff_applies_to_its_own_side_only(double damageRoll, int expected)
    {
        var buffed = new BattleModifiers(PhysicalDamage: 1.2).ApplyToCaster(Fighter(physical: new DamageRange(158, 210), magic: new DamageRange(53, 70)));

        var result = RoundResolver.SkillHit(buffed, Fighter(), StrikeOf(StrikeSource.MagicDamage, 100, DamageType.Magic), new ScriptedRandom(0, 0.99, damageRoll, 0.99),
            new BattleModifiers(PhysicalDamage: 1.2));

        Assert.Equal(new DamageRange(190, 252), buffed.PhysicalDamage);
        Assert.Equal(expected, Assert.Single(result.Parts).Damage);
    }

    // 規格 skill-strikes Example「spirit at 200%」：精神 80、穩定度 70 → 上限 160、下限 112；魔法傷害 +30% 不影響用能力算的招
    [Theory]
    [InlineData(0.0, 112)]
    [InlineData(0.9999, 160)]
    public void Strike_of_spirit_at_200_percent_rolls_112_to_160(double damageRoll, int expected)
    {
        var caster = new BattleModifiers(MagicDamage: 1.3).ApplyToCaster(Fighter(magic: new DamageRange(53, 70), spirit: 80) with { Stability = 70 });

        var result = RoundResolver.SkillHit(caster, Fighter(), StrikeOf(StrikeSource.Spirit, 200, DamageType.Magic, AttackKind.Magic),
            new ScriptedRandom(0, 0.99, damageRoll, 0.99));

        Assert.Equal(expected, Assert.Single(result.Parts).Damage);
    }

    // 規格 skill-strikes「A source the caster has no damage for」：沒有魔法傷害的職業用魔法傷害 150% → 命中的一下至少 1
    [Fact]
    public void Strike_from_a_side_without_damage_deals_1()
    {
        var warrior = Fighter(physical: new DamageRange(158, 210));

        var result = RoundResolver.SkillHit(warrior, Fighter(), StrikeOf(StrikeSource.MagicDamage, 150, DamageType.Magic), new ScriptedRandom(0, 0.99, 0.5, 0.99));

        Assert.Equal(new StrikePart(AttackKind.Magic, Hit: true, Critical: false, Resisted: false, Damage: 1), Assert.Single(result.Parts));
    }

    // 規格 skill-strikes：判定面的追加傷害與不分種類的追加傷害整份加進來（不分種類的不照加乘拆），另一面的不加
    [Fact]
    public void Bonus_damage_of_the_judged_side_or_Any_is_added_whole()
    {
        var dancer = Fighter(physical: new DamageRange(100, 100), magic: new DamageRange(100, 100)) with { PhysicalMultiplier = 0.3, MagicMultiplier = 0.7 };
        var skills = new BattleModifiers(BonusDamage: 100, PhysicalBonusDamage: 30, MagicBonusDamage: 50);

        var result = RoundResolver.SkillHit(dancer, Fighter(), StrikeOf(StrikeSource.PhysicalDamage, 100, DamageType.Physical), new ScriptedRandom(0, 0.0, 0.99, 0.0), skills);

        Assert.Equal(230, Assert.Single(result.Parts).Damage);
    }

    // 物理暴擊值 0、魔法暴擊值 1000：對暴擊抵抗 10 的對手，物理暴擊率 5%、魔法 34.7%；擲 0.2 只有魔法會暴擊
    private static CombatantState CriticalCaster(DamageRange damage) =>
        Fighter(physical: damage, magic: damage, agility: 100) with { EntryRatings = new BattleRatings(100, 10, 0, 1000, 10, 10, 10, 10) };

    // 規格 skill-strikes「A physical-judged true strike can miss」
    [Fact]
    public void Physical_judged_true_strike_can_miss()
    {
        var random = new ScriptedRandom(0, 0.99);

        var result = RoundResolver.SkillHit(Fighter(physical: new DamageRange(300, 300)), Fighter(agility: 100000),
            StrikeOf(StrikeSource.PhysicalDamage, 100, DamageType.True), random);

        Assert.Equal(new StrikePart(AttackKind.Physical, Hit: false, Critical: false, Resisted: false, Damage: 0) { DamageType = DamageType.True }, Assert.Single(result.Parts));
        Assert.Equal(1, random.Consumed);
    }

    // 規格 skill-strikes「A magic-judged physical strike always hits」：不擲命中，暴擊照魔法暴擊值、魔法暴擊傷害 130%；物理類型不擲魔法抵抗
    [Fact]
    public void Magic_judged_physical_strike_always_hits_and_uses_magic_critical()
    {
        var random = new ScriptedRandom(0, 0.2);

        var result = RoundResolver.SkillHit(CriticalCaster(new DamageRange(100, 100)), Fighter(agility: 100000),
            StrikeOf(StrikeSource.MagicDamage, 100, DamageType.Physical), random);

        var part = Assert.Single(result.Parts);
        Assert.Equal((AttackKind.Magic, true, true, 130), (part.Kind, part.Hit, part.Critical, part.Damage));
        Assert.Equal(1, random.Consumed);
    }

    // 規格 skill-strikes「A stat source follows judgedAs」：敏捷照物理判定 → 擲命中，暴擊照物理暴擊值（擲 0.2 不暴擊）
    [Fact]
    public void Stat_source_follows_judgedAs()
    {
        var random = new ScriptedRandom(0, 0.0, 0.2, 0.0);

        var result = RoundResolver.SkillHit(CriticalCaster(new DamageRange(100, 100)), Fighter(),
            StrikeOf(StrikeSource.Agility, 100, DamageType.Physical, AttackKind.Physical), random);

        var part = Assert.Single(result.Parts);
        Assert.Equal((AttackKind.Physical, true, false), (part.Kind, part.Hit, part.Critical));
        Assert.Equal(3, random.Consumed);
    }

    // 規格 skill-strikes Example「against heavy armor」：真實傷害不過護甲、不判魔法抵抗、不吃減傷。物理傷害 200 的 150% → 300；
    // 擲骰：命中、暴擊 0.99、傷害，之後不再擲（備用值 0 會讓魔法抵抗觸發）
    [Fact]
    public void True_strike_ignores_armor_resistance_and_reduction()
    {
        var random = new ScriptedRandom(0, 0.0, 0.99, 0.0);
        var defender = Fighter(physicalArmor: 100000, magicArmor: 100000, spirit: 100000);

        var result = RoundResolver.SkillHit(Fighter(physical: new DamageRange(200, 200)), defender, StrikeOf(StrikeSource.PhysicalDamage, 150, DamageType.True), random,
            defenderModifiers: new BattleModifiers(PhysicalTaken: 0.5, MagicTaken: 0.5));

        Assert.Equal(new StrikePart(AttackKind.Physical, Hit: true, Critical: false, Resisted: false, Damage: 300) { DamageType = DamageType.True }, Assert.Single(result.Parts));
        Assert.Equal(3, random.Consumed);
    }

    // 規格 skill-strikes「Physical damage dealt as magic damage」：過魔法護甲（0）、不過物理護甲，判魔法抵抗、觸發時減半
    [Fact]
    public void Physical_damage_dealt_as_magic_uses_magic_armor_and_resistance()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.99, 0.0, 0.0);

        var result = RoundResolver.SkillHit(Fighter(physical: new DamageRange(200, 200)), Fighter(physicalArmor: 100000), StrikeOf(StrikeSource.PhysicalDamage, 100, DamageType.Magic), random);

        Assert.Equal(new StrikePart(AttackKind.Physical, Hit: true, Critical: false, Resisted: true, Damage: 100) { DamageType = DamageType.Magic }, Assert.Single(result.Parts));
        Assert.Equal(4, random.Consumed);
    }

    // 規格 skill-strikes「Magic damage dealt as physical damage」：過物理護甲 100（200 → 133），魔法抵抗再高也不判
    [Fact]
    public void Magic_damage_dealt_as_physical_skips_magic_resistance()
    {
        var random = new ScriptedRandom(0, 0.99, 0.0);

        var result = RoundResolver.SkillHit(Fighter(magic: new DamageRange(200, 200)), Fighter(physicalArmor: 100, spirit: 100000),
            StrikeOf(StrikeSource.MagicDamage, 100, DamageType.Physical), random);

        Assert.Equal(new StrikePart(AttackKind.Magic, Hit: true, Critical: false, Resisted: false, Damage: 133) { DamageType = DamageType.Physical }, Assert.Single(result.Parts));
        Assert.Equal(2, random.Consumed);
    }

    // 屬性倍率照乘：地打水 1.2，真實傷害 300 → 360
    [Fact]
    public void Element_multiplier_applies_to_a_true_strike()
    {
        var attacker = Fighter(physical: new DamageRange(200, 200)) with { Element = 1 };
        var defender = Fighter(physicalArmor: 100000) with { Element = 2 };

        var result = RoundResolver.SkillHit(attacker, defender, StrikeOf(StrikeSource.PhysicalDamage, 150, DamageType.True), new ScriptedRandom(0, 0.0, 0.99, 0.0));

        Assert.Equal((360, ElementTable.Advantage), (Assert.Single(result.Parts).Damage, result.ElementMultiplier));
    }

    // 減傷照造成的類型：判定面魔法、類型物理 → 吃物理減傷 50%，只有魔法減傷時不減（魔法必中；擲骰：暴擊 0.99、傷害）
    [Theory]
    [InlineData(0.5, 1.0, 100)]
    [InlineData(1.0, 0.5, 200)]
    public void Damage_reduction_follows_the_damage_type(double physicalTaken, double magicTaken, int expected)
    {
        var random = new ScriptedRandom(0, 0.99, 0.0);

        var result = RoundResolver.SkillHit(Fighter(magic: new DamageRange(200, 200)), Fighter(), StrikeOf(StrikeSource.MagicDamage, 100, DamageType.Physical), random,
            defenderModifiers: new BattleModifiers(PhysicalTaken: physicalTaken, MagicTaken: magicTaken));

        Assert.Equal(expected, Assert.Single(result.Parts).Damage);
    }

    // 倍率四捨五入（遠離零）：物理傷害 101 的 50% → 50.5 → 51
    [Fact]
    public void Strike_percent_rounds_half_away_from_zero()
    {
        var result = RoundResolver.SkillHit(Fighter(physical: new DamageRange(101, 101)), Fighter(), StrikeOf(StrikeSource.PhysicalDamage, 50, DamageType.Physical),
            new ScriptedRandom(0, 0.0, 0.99, 0.0));

        Assert.Equal(51, Assert.Single(result.Parts).Damage);
    }

    // 真實傷害最少 1：沒有魔法傷害的職業用魔法傷害 150% 造成真實傷害
    [Fact]
    public void True_strike_from_a_side_without_damage_deals_1()
    {
        var random = new ScriptedRandom(0, 0.99, 0.5);

        var result = RoundResolver.SkillHit(Fighter(physical: new DamageRange(158, 210)), Fighter(), StrikeOf(StrikeSource.MagicDamage, 150, DamageType.True), random);

        Assert.Equal(new StrikePart(AttackKind.Magic, Hit: true, Critical: false, Resisted: false, Damage: 1) { DamageType = DamageType.True }, Assert.Single(result.Parts));
        Assert.Equal(2, random.Consumed);
    }

    // 四項能力來源各取自己的能力：該項 80、其他各不相同，穩定度 70、200% → 112～160（魔法判定、物理類型、對手護甲 0）
    [Theory]
    [InlineData(StrikeSource.Strength, 0.0, 112)]
    [InlineData(StrikeSource.Strength, 0.9999, 160)]
    [InlineData(StrikeSource.Intelligence, 0.0, 112)]
    [InlineData(StrikeSource.Intelligence, 0.9999, 160)]
    [InlineData(StrikeSource.Agility, 0.0, 112)]
    [InlineData(StrikeSource.Agility, 0.9999, 160)]
    [InlineData(StrikeSource.Spirit, 0.0, 112)]
    [InlineData(StrikeSource.Spirit, 0.9999, 160)]
    public void Each_stat_source_uses_its_own_stat(StrikeSource source, double damageRoll, int expected)
    {
        int StatOf(StrikeSource stat, int other) => stat == source ? 80 : other;
        var caster = Fighter(agility: StatOf(StrikeSource.Agility, 30), spirit: StatOf(StrikeSource.Spirit, 40))
            with { Strength = StatOf(StrikeSource.Strength, 10), Intelligence = StatOf(StrikeSource.Intelligence, 20), Stability = 70 };

        var result = RoundResolver.SkillHit(caster, Fighter(), StrikeOf(source, 200, DamageType.Physical, AttackKind.Magic), new ScriptedRandom(0, 0.99, damageRoll));

        Assert.Equal(expected, Assert.Single(result.Parts).Damage);
    }

    // 未命中的出手沒有屬性倍率（地打水，物理判定沒中）
    [Fact]
    public void Missed_strike_has_no_element_multiplier()
    {
        var attacker = Fighter(physical: new DamageRange(200, 200)) with { Element = 1 };
        var defender = Fighter(agility: 100000) with { Element = 2 };

        var result = RoundResolver.SkillHit(attacker, defender, StrikeOf(StrikeSource.PhysicalDamage, 150, DamageType.True), new ScriptedRandom(0, 0.99));

        Assert.False(Assert.Single(result.Parts).Hit);
        Assert.Equal(ElementTable.Neutral, result.ElementMultiplier);
    }

    // 追加傷害照判定面取：判定面物理、類型魔法 → 加物理追加傷害 30 與不分種類的 100，不加魔法的 50（魔法護甲 0；擲骰：命中、暴擊 0.99、傷害、魔法抵抗 0.99）
    [Fact]
    public void Bonus_damage_follows_the_judged_side_not_the_damage_type()
    {
        var dancer = Fighter(physical: new DamageRange(100, 100), magic: new DamageRange(100, 100));
        var skills = new BattleModifiers(BonusDamage: 100, PhysicalBonusDamage: 30, MagicBonusDamage: 50);

        var result = RoundResolver.SkillHit(dancer, Fighter(), StrikeOf(StrikeSource.PhysicalDamage, 100, DamageType.Magic), new ScriptedRandom(0, 0.0, 0.99, 0.0, 0.99), skills);

        Assert.Equal(230, Assert.Single(result.Parts).Damage);
    }

    // 規格 Example「水妖」：魔法上限 25 > 物理 20 → 擲 80% 魔法；物理上限不小於魔法時一定物理、不擲骰
    [Theory]
    [InlineData(0.79, AttackKind.Magic)]
    [InlineData(0.80, AttackKind.Physical)]
    public void MonsterStrike_IsMagicWithEightyPercentWhenMagicIsHigher(double roll, AttackKind expected)
    {
        var waterSpirit = Fighter(physical: new DamageRange(14, 20), magic: new DamageRange(18, 25));
        var crab = Fighter(physical: new DamageRange(15, 22), magic: new DamageRange(14, 20));
        var random = new ScriptedRandom(0);

        Assert.Equal(expected, RoundResolver.MonsterKind(waterSpirit, new ScriptedRandom(0, roll)));
        Assert.Equal(AttackKind.Physical, RoundResolver.MonsterKind(crab, random));
        Assert.Equal(0, random.Consumed);
    }

    // 減傷前乘屬性、加追加傷害，再用護甲減傷（穿甲先從護甲扣掉）
    [Fact]
    public void Part_AppliesElementAndBonusBeforeArmor()
    {
        var attacker = Fighter(physical: new DamageRange(100, 100)) with { Element = 1, ArmorPenetration = 150 };
        var defender = Fighter(physicalArmor: 300) with { Element = 2 };

        var result = RoundResolver.Strike(attacker, defender, [AttackKind.Physical], new ScriptedRandom(0, 0.0, 0.99, 0.0),
            new BattleModifiers(PhysicalBonusDamage: 30));

        // 100×1.2＋30＝150；護甲 300−150＝150 → 減傷 50% → 75
        Assert.Equal(75, result.Damage);
        Assert.Equal(1.2, result.ElementMultiplier);
    }

    // 獸師（0.6／0.4）連打的後幾下只有物理出手：不分種類的追加傷害 100 只給物理那一份的 60，魔法的 40 不給
    [Fact]
    public void Strike_GivesOnlyThePhysicalShareOfAnyBonusWhenOnlyPhysicalStrikes()
    {
        var beastTamer = Fighter(physical: new DamageRange(100, 100), magic: new DamageRange(100, 100)) with { PhysicalMultiplier = 0.6, MagicMultiplier = 0.4 };

        var result = RoundResolver.Strike(beastTamer, Fighter(), [AttackKind.Physical], new ScriptedRandom(0, 0.0, 0.99, 0.0),
            new BattleModifiers(BonusDamage: 100), anyBonusKinds: [AttackKind.Physical, AttackKind.Magic]);

        Assert.Equal(160, result.Damage);
    }

    // 規格 Scenario「A stat of 0 stays 0」：敏捷、精神 0 的怪物八個值都是 0；
    // 物理暴擊值 10 的角色打它暴擊率 35%（擲 0.34 暴擊），它打角色 5%（擲 0.06 不暴擊）
    [Fact]
    public void Strike_AgainstAMonsterWithZeroStats_KeepsItsRatingsAtZero()
    {
        var herald = CombatantState.From(new MonsterDefinition("monster-x", "測試", Level: 1, HealthPoints: 10, ManaPoints: 0, Attack: 50, MagicAttack: 0, Defense: 0, MagicDefense: 0, Agility: 0, Spirit: 0, Element: 0, Meet: 0) { Experience = 10 });
        var character = Fighter(physical: new DamageRange(100, 100));

        var characterStrike = RoundResolver.Strike(character, herald, [AttackKind.Physical], new ScriptedRandom(0, 0.0, 0.34));
        var monsterStrike = RoundResolver.Strike(herald, character, [AttackKind.Physical], new ScriptedRandom(0, 0.0, 0.06, 0.0));

        Assert.Equal(
            (0, 0, 0, 0, 0, 0, 0, 0, 10),
            (herald.Hit, herald.Evasion, herald.PhysicalCritical, herald.MagicCritical, herald.PhysicalCriticalResistance, herald.MagicCriticalResistance,
                herald.MagicResistance, herald.StatusResistance, character.PhysicalCritical));
        Assert.True(Assert.Single(characterStrike.Parts).Critical);
        Assert.False(Assert.Single(monsterStrike.Parts).Critical);
    }

    // 規格 Scenario「The attacker's spirit does not matter」：守方魔法抵抗 100、攻方智力 100 → 抵抗率 20%，
    // 攻方精神 10 或 1000 都一樣（擲 0.19 觸發、0.21 不觸發）；魔法那一份依序擲暴擊、傷害、魔法抵抗
    [Theory]
    [InlineData(10, 0.19, true)]
    [InlineData(10, 0.21, false)]
    [InlineData(1000, 0.19, true)]
    [InlineData(1000, 0.21, false)]
    public void Strike_MagicResistanceComparesTheAttackersIntelligence(int attackerSpirit, double roll, bool resisted)
    {
        var attacker = Fighter(magic: new DamageRange(100, 100), spirit: attackerSpirit) with { Intelligence = 100 };
        var defender = Fighter(spirit: 100);

        var result = RoundResolver.Strike(attacker, defender, [AttackKind.Magic], new ScriptedRandom(0, 0.99, 0.0, roll));

        Assert.Equal(100, defender.MagicResistance);
        Assert.Equal(resisted, Assert.Single(result.Parts).Resisted);
    }

    // 規格 Example「initiative table」：敏捷 200 對 100 → 80%；100 對 400 → 5.9%（擲 v×100 < 機率 → 玩家先）
    [Theory]
    [InlineData(200, 100, 0.795, true)]
    [InlineData(200, 100, 0.805, false)]
    [InlineData(100, 400, 0.058, true)]
    [InlineData(100, 400, 0.059, false)]
    public void Round_FirstStrikeFollowsTheSquaredRatio(int playerAgility, int monsterAgility, double roll, bool playerFirst)
    {
        Assert.Equal(playerFirst, RoundResolver.PlayerStrikesFirst(playerAgility, monsterAgility, new ScriptedRandom(0, roll)));
    }
}
