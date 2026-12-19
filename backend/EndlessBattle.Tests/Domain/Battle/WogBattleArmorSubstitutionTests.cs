using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「Taking damage on the other armor」。護甲係數 1：護甲 200 把 200 的一份減半（Mitigate）。
// 擲骰：輔助技能發動 → 先攻（0.99 怪物先）→ 之後全擲 0.0：物理命中、不暴擊（怪物力量 20 對玩家：暴擊率 0）、
// 魔法抵抗擲 0.0 時會被抵抗（減半）——沒有減半就代表沒有擲魔法抵抗
public class WogBattleArmorSubstitutionTests
{
    private static CombatantState Holder(int physicalArmor, int magicArmor) =>
        new(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(1), MagicDamage: null, physicalArmor, magicArmor, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20);

    private static CombatantState Monster(int physical = 200, int magic = 0) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(physical), Damage.Part(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 機率 100、冷卻 10 的輔助技能
    private static EquippedSkill Support(params SkillEffect[] effects) =>
        new(new SkillDefinition("mana-shield", "魔力盾", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)]), 1, 1);

    private static ArmorSubstitutionEffect PhysicalOnMagicArmor(int rounds = 4) => new(DamageType.Physical, SkillArmor.MagicArmor, rounds);

    private static AttackEvent FirstAttackBy(BattleOutcome outcome, CombatSide attacker) =>
        outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == attacker);

    // 規格「A physical hit is reduced by the magic armor」
    [Fact]
    public void Physical_hit_is_reduced_by_magic_armor()
    {
        var outcome = WogBattle.Run(Holder(physicalArmor: 200, magicArmor: 0), Monster(), [Support(PhysicalOnMagicArmor())], new ScriptedRandom(0.0, 0.0, 0.99));

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        var part = Assert.Single(hit.Parts);
        Assert.Equal((AttackKind.Physical, true, false, 200), (part.Kind, part.Hit, part.Resisted, part.Damage));
        Assert.Equal(800, hit.TargetHealthPointsAfter);
    }

    // 怪物的攻擊技能：一筆 strike，機率 100、冷卻 10
    private static EquippedSkill MonsterAttack(SkillStrike strike) =>
        new(new SkillDefinition("monster-attack", "猛擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = [strike] }]) { Role = SkillRole.Attack }, 1, 1);

    private static SkillStrike PhysicalStrike(params StrikeModifier[] modifiers) =>
        new(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null) { Modifiers = modifiers };

    private static BattleOutcome MonsterHits(CombatantState holder, IReadOnlyList<EquippedSkill> holderSkills, CombatantState? monster = null,
        IReadOnlyList<EquippedSkill>? monsterSkills = null) =>
        WogBattle.Run(holder, monster ?? Monster(), holderSkills, null, new ScriptedRandom(0.5), null, monsterSkills: monsterSkills);

    // 擲 0.5：發動、怪物先攻、物理打中、不暴擊、不被魔法抵抗
    private static int FirstMonsterDamage(CombatantState holder, IReadOnlyList<EquippedSkill> holderSkills, CombatantState? monster = null,
        IReadOnlyList<EquippedSkill>? monsterSkills = null) =>
        FirstAttackBy(MonsterHits(holder, holderSkills, monster, monsterSkills), CombatSide.Monster).Damage;

    // 規格「The armor used is the one in force」：魔法護甲 1000、自己的魔法護甲 −30% 生效中 → 照 700 減
    [Fact]
    public void The_armor_used_is_the_one_in_force()
    {
        var lowered = new StatChangeEffect(SkillTarget.Caster, SkillStat.MagicArmor, -30, null, null, Rounds: 4);

        var damage = FirstMonsterDamage(Holder(physicalArmor: 0, magicArmor: 1000), [Support(PhysicalOnMagicArmor(), lowered)]);

        Assert.Equal(CombatFormulas.Mitigate(200, 700, armorPenetration: 0), damage);
    }

    // 規格「The attacker's armor ignoring applies to the substituted armor」：攻擊方的一筆無視護甲 50 → 照 500 減
    [Fact]
    public void The_attackers_armor_ignoring_applies_to_the_substituted_armor()
    {
        var ignoring = MonsterAttack(PhysicalStrike(new StrikeModifier(StrikeModifierKind.IgnoreArmor, 50, null, null)));

        var damage = FirstMonsterDamage(Holder(physicalArmor: 0, magicArmor: 1000), [Support(PhysicalOnMagicArmor())], monsterSkills: [ignoring]);

        Assert.Equal(CombatFormulas.Mitigate(200, 500, armorPenetration: 0), damage);
    }

    // 規格「What the substitution leaves alone」：技能出手的物理一份改用魔法護甲（0）→ 不減
    [Fact]
    public void A_physical_part_of_a_skill_strike_uses_the_magic_armor()
    {
        var damage = FirstMonsterDamage(Holder(physicalArmor: 200, magicArmor: 0), [Support(PhysicalOnMagicArmor())], monsterSkills: [MonsterAttack(PhysicalStrike())]);

        Assert.Equal(200, damage);
    }

    // 同一張表：魔法一份照舊用魔法護甲（200 → 減半）
    [Fact]
    public void A_magic_part_still_uses_the_magic_armor()
    {
        var damage = FirstMonsterDamage(Holder(physicalArmor: 0, magicArmor: 200), [Support(PhysicalOnMagicArmor())], Monster(physical: 0, magic: 200));

        Assert.Equal(100, damage);
    }

    // 同一張表：真實傷害的一份不過護甲
    [Fact]
    public void A_true_damage_part_uses_no_armor()
    {
        var trueStrike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.True, JudgedAs: null);

        var damage = FirstMonsterDamage(Holder(physicalArmor: 200, magicArmor: 200), [Support(PhysicalOnMagicArmor())], monsterSkills: [MonsterAttack(trueStrike)]);

        Assert.Equal(200, damage);
    }

    // 同一張表：持續傷害的每一跳不過護甲，有沒有這個效果都一樣
    [Fact]
    public void A_tick_of_damage_over_time_is_not_affected()
    {
        var poison = new EquippedSkill(new SkillDefinition("poison", "施毒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 5)], Rounds: 3)])]), 1, 1);
        int[] Ticks(IReadOnlyList<EquippedSkill> holderSkills) =>
            [.. MonsterHits(Holder(physicalArmor: 200, magicArmor: 0), holderSkills, monsterSkills: [poison]).Events.OfType<SkillEvent>()
                .Where(skill => skill is { Caster: CombatSide.Monster, Lasting: true }).Select(skill => skill.Damage)];

        var ticks = Ticks([Support(PhysicalOnMagicArmor())]);

        Assert.NotEmpty(ticks);
        Assert.Equal(Ticks([]), ticks);
    }

    // 同一張表：反射回到持有者的物理一份改用魔法護甲。持有者打 200（怪物護甲 0），怪物反射 50% → 100 物理回來；
    // 持有者物理護甲 100 會減半，魔法護甲 0 → 100
    [Fact]
    public void A_reflected_physical_part_uses_the_magic_armor()
    {
        var reflect = new EquippedSkill(new SkillDefinition("reflect", "反擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ReflectEffect(50, Rounds: 40)])]), 1, 1);
        var holder = Holder(physicalArmor: 100, magicArmor: 0) with { PhysicalDamage = Damage.Fixed(200) };

        var outcome = MonsterHits(holder, [Support(PhysicalOnMagicArmor())], Monster(physical: 0), [reflect]);

        var reflected = outcome.Events.OfType<SkillEvent>().First(skill => skill.TriggerKind == SkillTriggerKind.Reflected);
        Assert.Equal(100, reflected.Damage);
    }

    // 規格「The other direction」：魔法改用物理護甲（0），魔法抵抗照樣擲：擲 0.99 沒被抵抗 → 200；擲 0.0 被抵抗 → 減半。
    // 擲骰：發動 → 先攻（0.99 怪物先）→ 選面（0.0 魔法）→ 暴擊 0.5 → 傷害 → 魔法抵抗
    [Theory]
    [InlineData(0.99, false, 200)]
    [InlineData(0.0, true, 100)]
    public void Magic_hit_on_the_physical_armor_is_still_checked_for_resistance(double resistanceRoll, bool resisted, int damage)
    {
        var outcome = WogBattle.Run(Holder(physicalArmor: 0, magicArmor: 200), Monster(physical: 0, magic: 200),
            [Support(new ArmorSubstitutionEffect(DamageType.Magic, SkillArmor.PhysicalArmor, 4))], new ScriptedRandom(0.5, 0.0, 0.99, 0.0, 0.5, 0.0, resistanceRoll));

        var part = Assert.Single(FirstAttackBy(outcome, CombatSide.Monster).Parts);
        Assert.Equal((AttackKind.Magic, resisted, damage), (part.Kind, part.Resisted, part.Damage));
    }

    // 規格「The reflected share does not change」：持有者反射 50%，魔法護甲 200 讓受到的一下減半，反射仍照護甲前的 200 算 → 100
    [Fact]
    public void The_reflected_share_does_not_change()
    {
        var shield = Support(PhysicalOnMagicArmor(), new ReflectEffect(50, Rounds: 4));

        var outcome = MonsterHits(Holder(physicalArmor: 0, magicArmor: 200), [shield]);

        Assert.Equal(100, FirstAttackBy(outcome, CombatSide.Monster).Damage);
        Assert.Equal(100, outcome.Events.OfType<SkillEvent>().First(skill => skill.TriggerKind == SkillTriggerKind.Reflected).Damage);
    }

    // 規格「The effect ends with its rounds」：第 1 回合發動、4 回合；第 4 回合照魔法護甲（0）、第 5 回合回到物理護甲（200 → 減半）
    [Fact]
    public void The_effect_ends_with_its_rounds()
    {
        var outcome = MonsterHits(Holder(physicalArmor: 200, magicArmor: 0), [Support(PhysicalOnMagicArmor(rounds: 4))]);

        var hits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Take(5).Select(attack => attack.Damage);
        Assert.Equal([200, 200, 200, 200, 100], hits);
    }

    // 同一張表：打在持有者寵物身上的物理一下用寵物自己的物理護甲（200 → 減半）。設定同 PetEffectOwnershipTests：
    // 寵物必登場、怪物先攻打寵物，三方戰鬥值相同，擲 0.5 都打中、不暴擊
    [Fact]
    public void A_physical_hit_on_the_pet_uses_the_pets_physical_armor()
    {
        var ratings = new BattleRatings(10, 10, 10, 10, 10, 10, 10, StatusResistance: 0);
        var hero = new CombatantState(10_000, 10_000, 100, MaxManaPoints: 100, Damage.Fixed(10), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
            { EntryRatings = ratings };
        var monster = new CombatantState(100_000, 100_000, 0, MaxManaPoints: 0, Damage.Fixed(200), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: 200, Intelligence: 10)
            { EntryRatings = ratings };
        var pet = new BattlePet("小白",
            new CombatantState(1000, 1000, 100, MaxManaPoints: 100, Damage.Fixed(10), null, PhysicalArmor: 200, MagicArmor: 0, Agility: 10, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10)
                { EntryRatings = ratings }, [], EntryPercent: 100);

        var outcome = WogBattle.Run(hero, monster, [Support(PhysicalOnMagicArmor())], null, new ScriptedRandom(0.5), pet);

        var hit = FirstAttackBy(outcome, CombatSide.Monster);
        Assert.Equal((CombatSide.Pet, 100), (hit.Target, hit.Damage));
    }

    // 規格「The mage parts work for both sides」的「A monster takes physical damage on its magic armor」：怪物物理護甲 0、魔法護甲 200，
    // 自己的輔助技能讓物理改用魔法護甲 → 主角護甲前 200 的物理一下只扣 100。主角力量 20 對怪物力量 100：暴擊率 0
    [Fact]
    public void A_monster_takes_physical_damage_on_its_magic_armor()
    {
        var player = new CombatantState(100_000, 100_000, 100, MaxManaPoints: 100, Damage.Fixed(200), null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 20);
        var monster = Monster(physical: 1) with { MagicArmor = 200, Strength = 100 };

        var outcome = MonsterHits(player, [], monster, [Support(PhysicalOnMagicArmor())]);

        var hit = FirstAttackBy(outcome, CombatSide.Player);
        Assert.Equal((AttackKind.Physical, 100), (hit.Parts.Single().Kind, hit.Damage));
    }
}
