using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Content;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「Part of a hit can be true damage」。擲骰：物理擲命中 → 暴擊 → 傷害；魔法擲暴擊 → 傷害 → 魔法抵抗
public class TrueDamageShareTests
{
    // 護甲係數 1：護甲 140 把 140 減成 70
    private const int HalvingArmorFor140 = 140;

    private static CombatantState Fighter(DamageRange? physical = null, DamageRange? magic = null, int physicalArmor = 0, int magicArmor = 0) =>
        new(100, 100, 0, 0, physical, magic, physicalArmor, magicArmor, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 0);

    private static SkillStrike Shared(SkillStrike strike, double percent) =>
        strike with { Modifiers = [new StrikeModifier(StrikeModifierKind.TrueDamageShare, percent, null, null)] };

    private static SkillStrike Physical(double percent) => Shared(new SkillStrike(StrikeSource.PhysicalDamage, 100, Hits: 1, DamageType.Physical, JudgedAs: null), percent);

    private static SkillStrike Magic(double percent) => Shared(new SkillStrike(StrikeSource.MagicDamage, 100, Hits: 1, DamageType.Magic, JudgedAs: null), percent);

    // 命中、不暴擊
    private static ScriptedRandom Landing() => new(0.99, 0.0, 0.99, 0.0);

    // 戰鬥裡的角色與怪物：擲 0.5 時怪物先攻、打中、不暴擊（同 WogBattleReflectTests）
    private static CombatantState Player(int physicalArmor) =>
        new(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, physicalArmor, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int at) =>
        new(1000, 1000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 怪物的攻擊技能：物理 100% 一下帶 TrueDamageShare，機率 100、冷卻 10
    private static EquippedSkill MonsterAttack(double percent) =>
        new(new SkillDefinition("monster-attack", "斬", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = [Physical(percent)] }]) { Role = SkillRole.Attack }, 1, 1);

    private static EquippedSkill AlwaysOn(SkillEffect effect) =>
        new(new SkillDefinition("guard", "常駐", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [effect])]), 1, 2);

    private static AttackEvent MonsterHit(BattleOutcome outcome) => outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Monster);

    [Fact]
    public void A_share_skips_the_armor()
    {
        var result = RoundResolver.SkillHit(Fighter(physical: new DamageRange(200, 200)), Fighter(physicalArmor: HalvingArmorFor140), Physical(30), Landing());

        Assert.Equal(70 + 60, Assert.Single(result.Parts).Damage);
    }

    // 減傷只減其餘那 70：70×0.9＝63，加真實的 60
    [Fact]
    public void Damage_reduction_touches_only_the_rest()
    {
        var result = RoundResolver.SkillHit(Fighter(physical: new DamageRange(200, 200)), Fighter(physicalArmor: HalvingArmorFor140), Physical(30), Landing(),
            defenderModifiers: new BattleModifiers { PhysicalTaken = 0.9 });

        Assert.Equal(123, Assert.Single(result.Parts).Damage);
    }

    // 物理 100 → 50 真實＋50（護甲 0）；魔法 60 → 30 真實＋30 被抵抗減半成 15
    [Fact]
    public void Each_part_of_a_two_sided_hit_is_split_on_its_own()
    {
        var strike = Shared(new SkillStrike(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 100, MagicPercent = 100 }, 50);
        // 物理：命中、不暴擊、傷害；魔法：不暴擊、傷害、抵抗
        var random = new ScriptedRandom(0.99, 0.0, 0.99, 0.0, 0.99, 0.0, 0.0);

        var result = RoundResolver.SkillHit(Fighter(physical: new DamageRange(100, 100), magic: new DamageRange(60, 60)), Fighter(), strike, random);

        Assert.Equal([(100, false), (45, true)], result.Parts.Select(part => (part.Damage, part.Resisted)));
    }

    // 規格的例表；護甲 1000 會把任何物理的量減到至少 1，魔法那一份擲得到抵抗（擲 0.0）
    [Theory]
    [InlineData("physical", 100, 100, 100)]
    [InlineData("magic", 60, 100, 60)]
    [InlineData("physical", 1, 50, 1)]
    [InlineData("physical", 1, 30, 0)]
    [InlineData("physical", 200, 12.5, 25)]
    public void Nothing_is_left_for_the_armor(string side, int beforeArmor, double percent, int trueShare)
    {
        var magic = side == "magic";
        var attacker = magic ? Fighter(magic: new DamageRange(beforeArmor, beforeArmor)) : Fighter(physical: new DamageRange(beforeArmor, beforeArmor));
        var defender = Fighter(physicalArmor: 1000, magicArmor: 1000);
        var random = magic ? new ScriptedRandom(0.0, 0.99, 0.0) : new ScriptedRandom(0.99, 0.0, 0.99, 0.0);
        var withoutShare = magic ? new ScriptedRandom(0.0, 0.99, 0.0) : new ScriptedRandom(0.99, 0.0, 0.99, 0.0);
        var plain = new SkillStrike(magic ? StrikeSource.MagicDamage : StrikeSource.PhysicalDamage, 100, Hits: 1, magic ? DamageType.Magic : DamageType.Physical, JudgedAs: null);

        var part = Assert.Single(RoundResolver.SkillHit(attacker, defender, magic ? Magic(percent) : Physical(percent), random).Parts);
        RoundResolver.SkillHit(attacker, defender, plain, withoutShare);

        var rest = beforeArmor - trueShare;
        Assert.Equal(rest == 0 ? trueShare : trueShare + CombatFormulas.Mitigate(rest, 1000, 0), part.Damage);
        Assert.Equal(trueShare, part.TrueDamage);
        // 其餘是 0 時不擲魔法抵抗；其餘大於 0 時耗用的亂數和沒有調整時一樣
        Assert.Equal(rest == 0 && magic ? withoutShare.Consumed - 1 : withoutShare.Consumed, random.Consumed);
        Assert.False(part.Resisted);
    }

    // 規格例表的「magic 0」兩列與缺陷（護甲前負數會算出負的傷害）：護甲前 ≤ 0 的一份不切分，
    // 傷害、抵抗與耗用的亂數都和沒有調整的同一下相同
    [Theory]
    [InlineData(0, 30)]
    [InlineData(0, 100)]
    [InlineData(-10, 30)]
    public void A_part_without_damage_before_armor_is_not_split(int beforeArmor, double percent)
    {
        var attacker = Fighter(magic: new DamageRange(beforeArmor, beforeArmor));
        var defender = Fighter(physicalArmor: 1000, magicArmor: 1000);
        var random = new ScriptedRandom(0.0, 0.99, 0.0);
        var withoutShare = new ScriptedRandom(0.0, 0.99, 0.0);
        var plain = new SkillStrike(StrikeSource.MagicDamage, 100, Hits: 1, DamageType.Magic, JudgedAs: null);

        var part = Assert.Single(RoundResolver.SkillHit(attacker, defender, Magic(percent), random).Parts);
        var expected = Assert.Single(RoundResolver.SkillHit(attacker, defender, plain, withoutShare).Parts);

        Assert.Equal((expected.Damage, expected.Resisted), (part.Damage, part.Resisted));
        Assert.Equal(withoutShare.Consumed, random.Consumed);
    }

    // 怪物打角色：護甲把 140 減成 70，事件裡一份物理、數字是合計 130，其中 60 是真實傷害
    [Fact]
    public void The_event_keeps_the_type()
    {
        var outcome = WogBattle.Run(Player(physicalArmor: HalvingArmorFor140), Monster(at: 200), [], null, new ScriptedRandom(0.5), null, monsterSkills: [MonsterAttack(30)]);

        var part = Assert.Single(MonsterHit(outcome).Parts);
        Assert.Equal((DamageType.Physical, 130, 60), (part.DamageType, part.Damage, part.TrueDamage));
    }

    // 規格「Parts without a true share」：普通攻擊、沒有調整的出手、帶調整但落空的出手，以及類型就是真實的出手，都是 0
    [Fact]
    public void Parts_without_a_true_share()
    {
        var attacker = Fighter(physical: new DamageRange(100, 100));
        var plain = new SkillStrike(StrikeSource.PhysicalDamage, 100, Hits: 1, DamageType.Physical, JudgedAs: null);
        StrikeResult[] results =
        [
            RoundResolver.Strike(attacker, Fighter(), [AttackKind.Physical], Landing()),
            RoundResolver.SkillHit(attacker, Fighter(), plain, Landing()),
            RoundResolver.SkillHit(attacker, Fighter(), Physical(30), new ScriptedRandom(0.99)),
            RoundResolver.SkillHit(attacker, Fighter(), plain with { DamageType = DamageType.True }, Landing()),
        ];

        Assert.Equal([(true, 0), (true, 0), (false, 0), (true, 0)], results.Select(result => (result.Parts.Single().Hit, result.Parts.Single().TrueDamage)));
    }

    // 規格「A damage cap takes the rest first」：130（真實 60），上限 5% 或 8% 留下 50、80 → 先扣過護甲的 70，不夠才扣真實的
    [Theory]
    [InlineData(5, 50, 50)]
    [InlineData(8, 80, 60)]
    public void A_damage_cap_takes_the_rest_first(double capPercent, int damage, int trueDamage)
    {
        var outcome = WogBattle.Run(Player(physicalArmor: HalvingArmorFor140), Monster(at: 200), [AlwaysOn(new DamageCapEffect(capPercent))], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterAttack(30)]);

        var part = Assert.Single(MonsterHit(outcome).Parts);
        Assert.Equal((damage, trueDamage), (part.Damage, part.TrueDamage));
    }

    [Fact]
    public void A_monsters_strike()
    {
        var outcome = WogBattle.Run(Player(physicalArmor: 200), Monster(at: 100), [], null, new ScriptedRandom(0.5), null, monsterSkills: [MonsterAttack(100)]);

        Assert.Equal(900, MonsterHit(outcome).TargetHealthPointsAfter);
    }

    // 反射照整份護甲前的 200：30% 是 60
    [Fact]
    public void Reflect_uses_the_whole_damage_before_armor()
    {
        var outcome = WogBattle.Run(Player(physicalArmor: HalvingArmorFor140), Monster(at: 200), [AlwaysOn(new ReflectEffect(30, Rounds: 0))], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterAttack(30)]);

        var reflected = outcome.Events.OfType<SkillEvent>().First(skill => skill.TriggerKind == SkillTriggerKind.Reflected);
        Assert.Equal((130, 60), (MonsterHit(outcome).Damage, reflected.Damage));
    }

    // 單次傷害上限（最大 HP 1000 的 10%）套在合計 130 上
    [Fact]
    public void The_damage_cap_applies_to_the_total()
    {
        var outcome = WogBattle.Run(Player(physicalArmor: HalvingArmorFor140), Monster(at: 200), [AlwaysOn(new DamageCapEffect(10))], null, new ScriptedRandom(0.5), null,
            monsterSkills: [MonsterAttack(30)]);

        Assert.Equal(900, MonsterHit(outcome).TargetHealthPointsAfter);
    }
}
