using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Items;
using EndlessBattle.Domain.Pets;
using EndlessBattle.Domain.Randomness;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// ScriptedRandom 的擲骰換算同 WogBattleTests：rand(1,100) = ⌊v×100⌋ + 1；機率判定是 v×100 < 機率。
// 每回合玩家側的擲骰順序：生效中技能失效 → 欄位 1→5 的攻擊前技能（持續中或 SP 不足不擲）→ 先攻 → 攻擊。
// 一份物理擲命中 → 擲暴擊 → 擲傷害（暴擊不擲）；一份魔法擲暴擊 → 擲傷害 → 擲魔法抵抗。怪物物理上限 ≥ 魔法上限時不擲攻擊方式。
// 基準：雙方敏捷 20、精神 10 → 先攻率 50、命中 70（擲 0.99 落空）、暴擊率 20、魔法抵抗 20；護甲 0，傷害不減。
// 玩家只有物理那一份：100
public class WogBattleSkillTests
{
    private static readonly SkillDefinition Burst = TestSkills.Battle("burst", "爆氣", SkillPreset.AtMultiplier);
    private static readonly SkillDefinition Combo = TestSkills.Battle("combo", "連擊", SkillPreset.MultiHit);
    private static readonly SkillDefinition Heal = TestSkills.Battle("heal", "治癒", SkillPreset.Heal, rounds: 1);
    private static readonly SkillDefinition Stun = TestSkills.Battle("stun", "暈眩", SkillPreset.Stun);
    private static readonly SkillDefinition Bloodthirst = TestSkills.Battle("bloodthirst", "嗜血", SkillPreset.Bloodthirst, SkillType.Passive, SkillTiming.AfterHit, rounds: 1);
    private static readonly SkillDefinition Counter = TestSkills.Battle("counter", "反擊", SkillPreset.Counter, SkillType.Passive);
    private static readonly SkillDefinition WarGodWrath = TestSkills.Battle("war-god-wrath", "戰神之怒", SkillPreset.WarGodWrath);
    private static readonly SkillDefinition Weaken = TestSkills.Battle("weaken", "減益", SkillPreset.EnemyAttackDown);

    private static CombatantState Player(int hp = 1000, int hpMax = 1000, int sp = 100, int str = 100, int smart = 20) =>
        new(hp, hpMax, sp, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, str, smart);

    // 力量 20 等於玩家的敏捷、智力 10 等於玩家的精神：雙方的物理與魔法暴擊率都是 20%（抵抗 0 時會每下都暴擊）
    private static CombatantState Monster(int hp = 1000, int at = 0, int mat = 0, int str = 20, int smart = 10) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(at), Damage.Part(mat), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: str, Intelligence: smart);

    private static EquippedSkill Equip(SkillDefinition skill, int level, int slot = 1) => new(skill, level, slot);

    private static List<AttackEvent> AttacksBy(BattleOutcome outcome, CombatSide side) =>
        outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == side).ToList();

    // 時間比到小數 6 位，其餘欄位完全相同
    private static void AssertEventsAt(IEnumerable<BattleEvent> expected, IEnumerable<BattleEvent> actual)
    {
        var expectedEvents = expected.ToList();
        var actualEvents = actual.ToList();
        Assert.Equal(expectedEvents.Count, actualEvents.Count);
        foreach (var (expectedEvent, actualEvent) in expectedEvents.Zip(actualEvents))
        {
            Assert.Equal(expectedEvent.AtSeconds, actualEvent.AtSeconds, 6);
            Assert.Equal(expectedEvent, actualEvent with { AtSeconds = expectedEvent.AtSeconds });
        }
    }

    // 機率 100、不耗 SP 的持續傷害：力量 × ratio，持續 3 回合；冷卻 10 讓整場只上一次毒
    private static EquippedSkill Poison(double ratio) =>
        new(new SkillDefinition("poison", "施毒", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, ratio)], Rounds: 3)])]), 1, 1);

    // 機率 100、冷卻 10（整場只發動一次）的攻擊技能，帶出手清單與其他效果
    private static EquippedSkill StrikesSkill(IReadOnlyList<SkillStrike> strikes, params SkillEffect[] effects) =>
        new(new SkillDefinition("strike", "強擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects) { Strikes = strikes }])
            { Role = SkillRole.Attack }, 1, 1);

    // 同上，出手只有一筆（或沒有）
    private static EquippedSkill StrikeSkill(SkillStrike? strike, params SkillEffect[] effects) => StrikesSkill(strike is null ? [] : [strike], effects);

    private static readonly SkillStrike LightHits = new(StrikeSource.PhysicalDamage, 80, 2, DamageType.Physical, JudgedAs: null);

    private static readonly SkillStrike TrueHit = new(StrikeSource.PhysicalDamage, 200, 1, DamageType.True, JudgedAs: null);

    // 兩面的出手：物理 90%、魔法 120%，同 TestContent 的 two-sided-blade
    private static readonly SkillStrike TwoSided = new(StrikeSource.BothDamage, Percent: null, Hits: 1, DamageType: null, JudgedAs: null) { PhysicalPercent = 90, MagicPercent = 120 };

    // 普通攻擊只打物理、物理傷害 100、魔法傷害 50 的玩家；智力 10 對怪物精神 10，魔法暴擊率 20%
    private static CombatantState PhysicalCasterWithMagic(int hp = 1000) =>
        Player(hp: hp, smart: 10) with { MagicDamage = Damage.Fixed(50), NormalAttack = EndlessBattle.Domain.Content.NormalAttack.Physical };

    // 規格 skill-strikes「One hit carries both parts」：TestContent 的 two-sided-blade（物理 90%、魔法 120%），普通攻擊只打物理的玩家
    // 也打出物理 90、魔法 60 兩份，是同一個攻擊事件。擲骰：先攻 → 發動 → 物理命中、暴擊 0.5、傷害 → 魔法暴擊 0.5、傷害、魔法抵抗 0.99
    [Fact]
    public void Two_sided_strike_hits_once_with_both_parts()
    {
        var blade = new EquippedSkill(TestGameContent.Instance.GetSkill("two-sided-blade"), 1, 1);
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.5, 0.0, 0.99);

        var outcome = WogBattle.Run(PhysicalCasterWithMagic(), Monster(hp: 100_000), [blade], random);

        var hit = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player));
        Assert.Equal([(AttackKind.Physical, true, 90), (AttackKind.Magic, true, 60)], hit.Parts.Select(part => (part.Kind, part.Hit, part.Damage)));
        Assert.Equal(150, hit.Damage);
    }

    // 規格 skill-strikes「The physical part can miss while the magic part lands」：物理命中擲 0.99 落空（70%），魔法那份照中、
    // 自己擲暴擊（0.5 不暴擊 60；0.0 暴擊 60 × 130% = 78，暴擊不擲傷害），這一下算打中：第 1 回合裡任一下命中後回復最大 HP 1%（10）
    [Theory]
    [InlineData(false, 60)]
    [InlineData(true, 78)]
    public void Two_sided_hit_lands_with_its_magic_part_when_the_physical_part_misses(bool critical, int magicDamage)
    {
        double[] magicRolls = critical ? [0.0, 0.99] : [0.5, 0.0, 0.99];
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.99, .. magicRolls]);

        var outcome = WogBattle.Run(PhysicalCasterWithMagic(hp: 900), Monster(hp: 100_000),
            [StrikeSkill(TwoSided, RestorePercentOfMaximum(1) with { When = SkillEffectWhen.AnyStrikeHit })], random);

        var hit = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player));
        Assert.Equal(
            [(AttackKind.Physical, false, false, 0), (AttackKind.Magic, true, critical, magicDamage)],
            hit.Parts.Select(part => (part.Kind, part.Hit, part.Critical, part.Damage)));
        Assert.Contains(outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<SkillEvent>(), skill => skill.Heal == 10);
    }

    // 規格 skill-strikes「Several hits each carry both parts」：hits 2 → 兩個攻擊事件、各兩份，兩下平均分在一次出手裡
    [Fact]
    public void Two_sided_entry_of_two_hits_makes_two_events_of_two_parts()
    {
        double[] oneHit = [0.0, 0.5, 0.0, 0.5, 0.0, 0.99];
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. oneHit, .. oneHit]);

        var outcome = WogBattle.Run(PhysicalCasterWithMagic(), Monster(hp: 100_000), [StrikeSkill(TwoSided with { Hits = 2 })], random);

        var hits = FirstRoundAttacksBy(outcome, CombatSide.Player);
        Assert.Equal([(2, 150), (2, 150)], hits.Select(hit => (hit.Parts.Count, hit.Damage)));
        Assert.Equal(0.5 / 2, hits[1].AtSeconds - hits[0].AtSeconds, 6);
    }

    private static List<AttackEvent> FirstRoundAttacksBy(BattleOutcome outcome, CombatSide side) =>
        outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>().Where(attack => attack.Attacker == side).ToList();

    // 規格 skill-strikes「A strike of three hits」：物理傷害 100 的 150%、3 下 → 技能事件後三筆各一份的攻擊事件，沒有普通攻擊。
    // 擲骰：先攻 → 發動 → 每下命中、暴擊、傷害；之後全部落空
    [Fact]
    public void Strike_of_three_hits_makes_three_events_and_no_normal_attack()
    {
        var skill = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 150, 3, DamageType.Physical, JudgedAs: null));
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [skill], random);

        var hits = FirstRoundAttacksBy(outcome, CombatSide.Player);
        Assert.Equal([150, 150, 150], hits.Select(hit => hit.Damage));
        Assert.All(hits, hit => Assert.Single(hit.Parts));
        Assert.Equal(0.5 / 3, hits[1].AtSeconds - hits[0].AtSeconds, 6);
        var round = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        Assert.IsType<SkillEvent>(round[round.IndexOf(hits[0]) - 1]);
    }

    // 規格 skill-strikes「A level with only a strike loads and strikes」的例子：滿 HP、SP 時，只有出手設定的一級照樣發動，
    // 一筆一份真實傷害的攻擊事件。擲骰：先攻 → 發動 → 命中、暴擊、傷害
    [Fact]
    public void Strike_only_level_strikes_at_full_health()
    {
        var skill = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.True, JudgedAs: null));

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [skill], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0));

        var part = Assert.Single(Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player)).Parts);
        Assert.Equal((DamageType.True, 150), (part.DamageType, part.Damage));
    }

    // 規格 skill-strikes「A strike with a restore still strikes at full health」：效果只有回復 HP、HP 已滿時，有出手設定照樣發動。
    // 擲骰：先攻 → 發動 → 命中、暴擊、傷害
    [Fact]
    public void Strike_with_a_restore_still_strikes_at_full_health()
    {
        var skill = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 200, 1, DamageType.Physical, JudgedAs: null),
            new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, Rounds: 0));

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [skill], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0));

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        Assert.Contains(firstRound.OfType<SkillEvent>(), cast => cast.SkillId == "strike");
        Assert.Equal(200, Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player)).Damage);
    }

    // 規格 skill-strikes「A support buff applies to its own side only」：輔助技能物理傷害 +20% 生效時，精神 80、穩定度 70 的 200% 仍是 112～160。
    // 魔法判定、真實類型；擲骰：先攻 → 輔助發動 → 攻擊發動 → 暴擊 0.99、傷害
    [Theory]
    [InlineData(0.0, 112)]
    [InlineData(0.9999, 160)]
    public void Physical_buff_does_not_raise_a_spirit_strike(double damageRoll, int expected)
    {
        var caster = Player() with { Spirit = 80, Stability = 70 };
        var strike = StrikeSkill(new SkillStrike(StrikeSource.Spirit, 200, 1, DamageType.True, JudgedAs: AttackKind.Magic));
        var focus = Sure("focus", SkillRole.Support, 2, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 3));

        var outcome = WogBattle.Run(caster, Monster(hp: 100_000), [strike, focus], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.99, damageRoll));

        var attack = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player));
        Assert.Equal((DamageType.True, expected), (Assert.Single(attack.Parts).DamageType, attack.Parts[0].Damage));
    }

    // 規格 skill-strikes「A strike's damage is computed from its source」：同一級的對自己物理傷害 +20% 算進這一擊 → 100 × 1.2 × 150% = 180
    [Fact]
    public void Own_buff_of_the_same_level_counts_toward_the_strike()
    {
        var skill = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.True, JudgedAs: null),
            new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 20, null, null, Rounds: 3));

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [skill], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0));

        var attack = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player));
        Assert.Equal(180, Assert.Single(attack.Parts).Damage);
    }

    // 武器附帶的技能（發動率取代機率、不扣 SP）有出手設定時照樣出手
    [Fact]
    public void Weapon_skill_with_a_strike_strikes()
    {
        var definition = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.True, JudgedAs: null)).Skill;
        var weaponSkill = Assert.Single(SkillLoadout.WithWeaponSkill([], new WeaponSkillSpec("strike", 1, 100), _ => definition));

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [weaponSkill], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0));

        Assert.Contains(outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<SkillEvent>(), cast => cast.SkillId == "strike");
        var attack = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player));
        Assert.Equal((DamageType.True, 150), (Assert.Single(attack.Parts).DamageType, attack.Parts[0].Damage));
    }

    // 武器附帶的技能，出手一筆的調整照樣套用：真實 150% 加傷害倍率 200% → 300
    [Fact]
    public void Weapon_skill_modifiers_apply()
    {
        var adjusted = new SkillStrike(StrikeSource.PhysicalDamage, 150, 1, DamageType.True, JudgedAs: null)
        {
            Modifiers = [new StrikeModifier(StrikeModifierKind.DamageMultiplier, Percent: 200, Amount: null, Chance: null)],
        };
        var definition = StrikeSkill(adjusted).Skill;
        var weaponSkill = Assert.Single(SkillLoadout.WithWeaponSkill([], new WeaponSkillSpec("strike", 1, 100), _ => definition));

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [weaponSkill], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0));

        var attack = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player));
        Assert.Equal(300, Assert.Single(attack.Parts).Damage);
    }

    // 規格 skill-strikes「Entries of different settings」：80%×2 物理再 200% 真實 → 三筆攻擊事件，傷害照各自的倍率，三下平分一個動作。
    // 擲骰：先攻 → 發動 → 每下命中、暴擊 0.5（不暴擊）、傷害
    [Fact]
    public void Entries_of_different_settings_strike_in_order()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikesSkill([LightHits, TrueHit])], random);

        var hits = FirstRoundAttacksBy(outcome, CombatSide.Player);
        Assert.Equal(
            [(DamageType.Physical, 80), (DamageType.Physical, 80), (DamageType.True, 200)],
            hits.Select(hit => (Assert.Single(hit.Parts).DamageType, hit.Damage)));
        Assert.Equal(0.5 / 3, hits[1].AtSeconds - hits[0].AtSeconds, 6);
        Assert.Equal(0.5 / 3, hits[2].AtSeconds - hits[1].AtSeconds, 6);
    }

    // 物理傷害 100%、下數 hits，命中後的效果 onHit
    private static SkillStrike HitsWithOnHit(int hits, params SkillEffect[] onHit) =>
        new(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null) { OnHit = onHit };

    private static readonly StatChangeEffect ArmorBreak = new(SkillTarget.Opponent, SkillStat.PhysicalArmor, Percent: -20, Amount: null, Scaling: null, Rounds: 3);

    // 規格 skill-strikes「The first hit breaks armor for the later hits」：護甲 100 的對手，3 下都中 → 第一下用護甲 100、後兩下用 80。
    // 擲骰：先攻 → 發動 → 每下命中、暴擊 0.5（不暴擊）、傷害
    [Fact]
    public void First_hit_breaks_armor_for_the_later_hits()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 100 }, [StrikeSkill(HitsWithOnHit(3, ArmorBreak))], random);

        Assert.Equal(
            [CombatFormulas.Mitigate(100, 100, 0), CombatFormulas.Mitigate(100, 80, 0), CombatFormulas.Mitigate(100, 80, 0)],
            FirstRoundAttacksBy(outcome, CombatSide.Player).Select(hit => hit.Damage));
    }

    // 物理傷害 percent%、1 下，前面的出手全部命中才打
    private static SkillStrike WaitingHit(double percent) =>
        new(StrikeSource.PhysicalDamage, percent, 1, DamageType.Physical, JudgedAs: null) { When = StrikeWhen.AllPreviousStrikesHit };

    // 規格 skill-strikes「Thrown or skipped」：兩筆各 1 下、第三筆 75% 等前面全部命中；略過時不擲命中、不記攻擊事件。
    // 擲骰（備用 0.99）：先攻 → 發動 → 每下命中 0.0、暴擊 0.5、傷害（落空擲 0.99）→ 第三筆照樣
    [Theory]
    [InlineData(true, true, true)]
    [InlineData(true, false, false)]
    [InlineData(false, true, false)]
    public void Strike_entry_waits_for_every_earlier_hit(bool firstLands, bool secondLands, bool thirdThrown)
    {
        double[] Hit(bool lands) => lands ? [0.0, 0.5, 0.0] : [0.99];
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. Hit(firstLands), .. Hit(secondLands), .. Hit(true)]);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikesSkill([HitsWithOnHit(1), HitsWithOnHit(1), WaitingHit(75)])], random);

        var hits = FirstRoundAttacksBy(outcome, CombatSide.Player);
        Assert.Equal(thirdThrown ? 3 : 2, hits.Count);
        if (thirdThrown)
        {
            Assert.Equal(75, hits[2].Damage);
        }
    }

    // 規格 skill-strikes「A skipped entry does not break AllStrikesHit」：第二筆等第一筆；第一筆落空 → 第二筆略過、全部命中的回復不生效；
    // 兩筆都中 → 生效（缺 100 HP、回復最大 HP 1%）
    [Theory]
    [InlineData(false, 900)]
    [InlineData(true, 910)]
    public void Skipped_entry_does_not_break_all_strikes_hit(bool firstLands, int healthPoints)
    {
        // 第一筆落空時第二筆略過、不擲骰
        double[] hits = firstLands ? [0.0, 0.5, 0.0, 0.0, 0.5, 0.0] : [0.99];
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. hits]);

        var outcome = WogBattle.Run(Player(hp: 900), Monster(hp: 100_000),
            [StrikesSkill([HitsWithOnHit(1), WaitingHit(100)], RestorePercentOfMaximum(1) with { When = SkillEffectWhen.AllStrikesHit })], random);

        Assert.Equal(healthPoints, outcome.Player.HealthPoints);
        Assert.Equal(firstLands ? 2 : 1, FirstRoundAttacksBy(outcome, CombatSide.Player).Count);
    }

    // 對手物理護甲 -20%、1 回合（十字斬 Lv 5 起第一筆的命中後效果）
    private static readonly StatChangeEffect OneRoundArmorBreak = new(SkillTarget.Opponent, SkillStat.PhysicalArmor, Percent: -20, Amount: null, Scaling: null, Rounds: 1);

    // 規格 skill-strikes「Strike entries can carry effects on hit」：兩筆各 1 下、第一筆帶護甲 -20%；
    // 護甲 50 的對手 → 第一筆中時第二下用護甲 40，第一筆落空時第二下仍是 50。擲骰：先攻 → 發動 → 每下命中 0.0（落空 0.99）、暴擊 0.5、傷害
    [Theory]
    [InlineData(true, 40)]
    [InlineData(false, 50)]
    public void Earlier_entry_on_hit_applies_to_the_later_entries(bool firstLands, int secondArmor)
    {
        double[] first = firstLands ? [0.0, 0.5, 0.0] : [0.99];
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. first, 0.0, 0.5, 0.0]);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 50 },
            [StrikesSkill([HitsWithOnHit(1, OneRoundArmorBreak), HitsWithOnHit(1)])], random);

        var hits = FirstRoundAttacksBy(outcome, CombatSide.Player);
        if (firstLands)
        {
            Assert.Equal(CombatFormulas.Mitigate(100, 50, 0), hits[0].Damage);
        }

        Assert.Equal(CombatFormulas.Mitigate(100, secondArmor, 0), hits[1].Damage);
    }

    // 回復最大 HP 的 percent%（玩家最大 HP 1000）
    private static RestoreEffect RestorePercentOfMaximum(double percent) => new(SkillResource.HitPoints, Scaling: null, PercentOfDamage: null, Rounds: 0) { PercentOfMaximum = percent };

    // 規格 skill-strikes「Only the first landing hit triggers」：缺 100 HP、3 下第一下落空、後兩下打中（打倒 200 HP 的怪）→ 只回復一次 10。
    // 擲骰（備用 0.99）：先攻 → 發動 → 第一下命中 0.99 落空 → 後兩下命中、暴擊 0.5、傷害
    [Fact]
    public void Only_the_first_landing_hit_triggers()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(hp: 900), Monster(hp: 200), [StrikeSkill(HitsWithOnHit(3, RestorePercentOfMaximum(1)))], random);

        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.Equal(910, outcome.Player.HealthPoints);
    }

    // 規格 skill-strikes「No hit lands」：命中後暈眩 100%，唯一的一下落空 → 暈眩不生效，怪物照常出手（備用 0.0 會讓暈眩擲中）
    [Fact]
    public void No_hit_lands_no_trigger()
    {
        var random = new ScriptedRandom(0.0, 0.0, 0.0, 0.99);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(HitsWithOnHit(1, new StunEffect(100, Rounds: 3)))], random);

        Assert.False(AttacksBy(outcome, CombatSide.Monster)[0].Stunned);
    }

    // 規格 skill-strikes「Each entry triggers its own effects」：第一筆（護甲 -20%）落空、第二筆（護甲 -50%、2 下）打中 →
    // 第二筆的第二下用護甲 50（兩筆都生效會是 30）。擲骰（備用 0.99）：先攻 → 發動 → 落空 → 兩下命中、暴擊 0.5、傷害
    [Fact]
    public void Each_entry_triggers_its_own_effects()
    {
        var halfArmor = ArmorBreak with { Percent = -50 };
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 100 },
            [StrikesSkill([HitsWithOnHit(1, ArmorBreak), HitsWithOnHit(2, halfArmor)])], random);

        Assert.Equal([0, CombatFormulas.Mitigate(100, 100, 0), CombatFormulas.Mitigate(100, 50, 0)], FirstRoundAttacksBy(outcome, CombatSide.Player).Select(hit => hit.Damage));
    }

    // 規格 skill-strikes「Restore by damage uses the triggering hit」：缺 1000 HP、打倒怪物的那一下 300 → 回復 150（打倒的那一下也觸發）
    [Fact]
    public void Restore_by_damage_uses_the_triggering_hit()
    {
        var strike = HitsWithOnHit(1, new RestoreEffect(SkillResource.HitPoints, Scaling: null, PercentOfDamage: 50, Rounds: 0)) with { Percent = 300 };
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(hp: 1000, hpMax: 2000), Monster(hp: 300), [StrikeSkill(strike)], random);

        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.Equal(1150, outcome.Player.HealthPoints);
    }

    // 規格 skill-strikes「A heal on hit is reported」：缺 1000 HP、那一下 300 → 回復 150，記一筆觸發的技能事件：
    // 緊接在那一下的攻擊事件之後、時間相同、沒有消耗
    [Fact]
    public void Heal_on_hit_is_reported_as_a_triggered_event()
    {
        var strike = HitsWithOnHit(1, new RestoreEffect(SkillResource.HitPoints, Scaling: null, PercentOfDamage: 50, Rounds: 0)) with { Percent = 300 };
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(hp: 1000, hpMax: 2000), Monster(hp: 100_000), [StrikeSkill(strike)], random);

        var events = outcome.Events.ToList();
        var attack = events.OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
        var triggered = Assert.IsType<SkillEvent>(events[events.IndexOf(attack) + 1]);
        Assert.Equal((attack.AtSeconds, "strike", 150, true), (triggered.AtSeconds, triggered.SkillId, triggered.Heal, triggered.Triggered));
        Assert.Equal((0, 0, 0), (triggered.HealthPointsCost, triggered.ManaPointsCost, triggered.MoneyCost));
    }

    // 規格 skill-strikes「Nothing to restore」：滿 HP 時命中後回復沒有量 → 這一回合只有發動那一筆技能事件
    [Fact]
    public void Trigger_with_nothing_to_restore_records_no_event()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(HitsWithOnHit(1, RestorePercentOfMaximum(1)))], random);

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<SkillEvent>();
        Assert.False(Assert.Single(firstRound).Triggered);
    }

    // 規格 skill-strikes「Activation events are not triggered」
    [Fact]
    public void Activation_events_are_not_triggered()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(hp: 900), Monster(hp: 100_000), [StrikeSkill(HitsWithOnHit(1, RestorePercentOfMaximum(1)))], random);

        var casts = outcome.Events.OfType<SkillEvent>().Take(2).ToList();
        Assert.Equal([false, true], casts.Select(cast => cast.Triggered));
    }

    // 等出手打完的效果結算時記在打出的最後一下：2 下第二下落空、任一下命中後回復最大 HP 1%（缺 100 HP）→ 回復 10，時間是第二下
    [Fact]
    public void Waiting_heal_is_reported_at_the_last_hit()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0, 0.99]);

        var outcome = WogBattle.Run(Player(hp: 900), Monster(hp: 100_000),
            [StrikeSkill(HitsWithOnHit(2), RestorePercentOfMaximum(1) with { When = SkillEffectWhen.AnyStrikeHit })], random);

        var hits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).Take(2).ToList();
        var triggered = outcome.Events.OfType<SkillEvent>().Single(cast => cast.Triggered);
        Assert.Equal((hits[1].AtSeconds, 10), (triggered.AtSeconds, triggered.Heal));
    }

    // 規格 skill-strikes「Level effects can wait for the strikes」：對手中途倒下，等出手打完的效果仍然結算。
    // 2 下、任一下命中後回復最大 HP 1%（缺 100 HP）；第一下 100 打倒 100 HP 的怪物 → 回復 10。擲骰：先攻 → 發動 → 命中、暴擊 0.5、傷害
    [Fact]
    public void Waiting_restore_still_resolves_when_the_defender_falls()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(hp: 900), Monster(hp: 100),
            [StrikeSkill(HitsWithOnHit(2), RestorePercentOfMaximum(1) with { When = SkillEffectWhen.AnyStrikeHit })], random);

        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.Equal(2, AttacksBy(outcome, CombatSide.Player).Count);
        Assert.Equal(910, outcome.Player.HealthPoints);
    }

    // 等出手打完的效果自己的機率擲不中就不生效：同 Waiting_effect_chance_is_rolled_after_the_hits，機率擲 0.99 → 第 2 回合仍是 100
    [Fact]
    public void Triggered_effect_chance_can_miss()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.99, 0.99, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000),
            [StrikeSkill(HitsWithOnHit(1), DamageUpWhen(SkillEffectWhen.AnyStrikeHit) with { Chance = 50 })], random);

        Assert.Equal([100, 100], AttacksBy(outcome, CombatSide.Player).Take(2).Select(attack => attack.Damage));
    }

    // 命中後的效果自己的機率在觸發時擲：2 下、命中後機率 50 的物理傷害 +100% → 擲中第二下 200、擲不中 100。
    // 擲骰：先攻 → 發動 → 命中、暴擊 0.5、傷害 → 機率 → 命中、暴擊 0.5、傷害
    [Theory]
    [InlineData(0.0, 200)]
    [InlineData(0.99, 100)]
    public void On_hit_effect_rolls_its_own_chance(double chanceRoll, int secondHit)
    {
        var buff = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 100, Amount: null, Scaling: null, Rounds: 1) { Chance = 50 };
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, chanceRoll, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(HitsWithOnHit(2, buff))], random);

        Assert.Equal([100, secondHit], AttacksBy(outcome, CombatSide.Player).Take(2).Select(attack => attack.Damage));
    }

    // 每回合都發動的怪物技能（機率 100、效果 0 回合）
    private static EquippedSkill MonsterRoar() =>
        new(new SkillDefinition("roar", "咆哮", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 0)])]), 1, 1);

    // 命中後的封鎖在觸發時擲（機率 100 被抵抗 30% → 70）：擲中時怪物第 2 回合不施放，擲不中照樣施放。
    // 擲骰（備用 0.99）：怪物施放 → 先攻 → 發動 → 命中、暴擊 0.5、傷害 → 封鎖 → 怪物命中 0.99 落空 → 第 2 回合怪物施放（擲 0.99 仍成立）
    [Theory]
    [InlineData(0.0, false)]
    [InlineData(0.99, true)]
    public void Triggered_silence_is_rolled_on_trigger(double silenceRoll, bool monsterCastsAgain)
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.0, 0.5, 0.0, silenceRoll);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(HitsWithOnHit(1, new SilenceEffect(100, 2)))], null, random, null,
            monsterSkills: [MonsterRoar()]);

        var secondRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 })
            .TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 3 }).OfType<SkillEvent>();
        Assert.Equal(monsterCastsAgain, secondRound.Any(cast => cast.Caster == CombatSide.Monster));
    }

    // 觸發的百分比傷害記一筆事件，打倒對手後整次打完就結束戰鬥：1000 HP 的怪物挨第一下 100 → 900，命中後削減目前 HP 100% → 0，第二下照打。
    // 擲骰：先攻 → 發動 → 命中、暴擊 0.5、傷害
    [Fact]
    public void Triggered_percent_damage_is_reported()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 1000), [StrikeSkill(HitsWithOnHit(2, new PercentDamageEffect(100, 0)))], random);

        var triggered = outcome.Events.OfType<SkillEvent>().Single(cast => cast.Triggered);
        Assert.Equal((900, (int?)0), (triggered.Damage, triggered.OpponentHealthPointsAfter));
        Assert.Equal(2, AttacksBy(outcome, CombatSide.Player).Count);
        Assert.Equal(CombatSide.Player, outcome.Winner);
        Assert.IsType<DefeatEvent>(outcome.Events[^1]);
    }

    // 觸發的削減 SP 記一筆事件：命中後怪物 SP −10
    [Fact]
    public void Triggered_skill_point_drain_is_reported()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { ManaPoints = 50, MaxManaPoints = 50 },
            [StrikeSkill(HitsWithOnHit(1, new ReduceSkillPointsEffect(10, null, 0)))], random);

        Assert.Equal(10, outcome.Events.OfType<SkillEvent>().Single(cast => cast.Triggered).OpponentManaPointsLoss);
    }

    // 傷害倍率只乘那一筆的傷害範圍，不乘追加傷害：100 ×200% + 力量 100 ×0.5 = 250（一起乘是 300）
    [Fact]
    public void Bonus_damage_is_not_multiplied()
    {
        var doubled = HitsWithOnHit(1) with { Modifiers = [new StrikeModifier(StrikeModifierKind.DamageMultiplier, Percent: 200, Amount: null, Chance: null)] };
        var bonus = new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.Strength, 0.5)], Rounds: 1);
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(doubled, bonus)], random);

        Assert.Equal(250, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 較短的觸發效果先失效：命中後自己物理傷害 +100% 1 回合、任一下命中後怪物物理傷害 −50% 3 回合。
    // 全部擲 0.5（怪物先攻、都命中、不暴擊）：第 2 回合玩家普通攻擊回到 100，怪物仍只打 50
    [Fact]
    public void Shorter_triggered_effect_ends_first()
    {
        var buff = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 100, Amount: null, Scaling: null, Rounds: 1);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100),
            [StrikeSkill(HitsWithOnHit(1, buff), WeakenWhen(SkillEffectWhen.AnyStrikeHit))], new ScriptedRandom(0.5));

        var secondRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 })
            .TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 3 }).OfType<AttackEvent>().ToList();
        Assert.Equal(100, secondRound.Single(attack => attack.Attacker == CombatSide.Player).Damage);
        Assert.Equal(50, secondRound.Single(attack => attack.Attacker == CombatSide.Monster).Damage);
    }

    // 整次出手打中的傷害總和用 long 累加：20 下、每下 20 億（一下的傷害可以超過對手剩下的 HP），前兩下打中、其餘落空，總和 40 億；
    // 任一下命中後回復傷害的 50% → 補滿缺的 500，不會因溢位變成負的。擲骰：先攻 → 發動 → 每下命中、暴擊 0.5、傷害
    [Fact]
    public void Restore_by_the_whole_action_does_not_overflow()
    {
        var player = Player(hp: 500) with { PhysicalDamage = Damage.Fixed(2_000_000_000) };
        var restore = new RestoreEffect(SkillResource.HitPoints, Scaling: null, PercentOfDamage: 50, Rounds: 0) { When = SkillEffectWhen.AnyStrikeHit };
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0]);

        var outcome = WogBattle.Run(player, Monster(hp: int.MaxValue), [StrikeSkill(HitsWithOnHit(20), restore)], random);

        Assert.Equal(2, AttacksBy(outcome, CombatSide.Player).Count(hit => hit.Damage > 0));
        Assert.Equal(1000, outcome.Player.HealthPoints);
    }

    // 規格 skill-strikes：觸發在攻擊事件之後、命中後技能之前。缺 10 HP、命中後回復 5、嗜血 lv5 回復傷害 100 的 10% →
    // 先觸發時嗜血只補得到 5（反過來嗜血會補 10）
    [Fact]
    public void Trigger_comes_before_the_after_hit_skill()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(hp: 990), Monster(hp: 100_000),
            [StrikeSkill(HitsWithOnHit(1, RestorePercentOfMaximum(0.5))), Equip(Bloodthirst, level: 5, slot: 4)], random);

        var bloodthirst = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "bloodthirst");
        Assert.Equal(5, bloodthirst.Heal);
    }

    // 自己的物理傷害 +50% 3 回合，等出手打完
    private static StatChangeEffect DamageUpWhen(SkillEffectWhen when) =>
        new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, Percent: 50, Amount: null, Scaling: null, Rounds: 3) { When = when };

    // 規格 skill-strikes「A buff after every hit landed」：2 下、全部命中後物理傷害 +50%。同一級另有全部命中後回復最大 HP 1%（缺 100 HP），
    // 用來看打倒對手那一列的結果（兩個效果的條件相同）。擲骰（備用 0.99）：先攻 → 發動 → 第一下命中、暴擊 0.5、傷害 → 第二下 →
    // 怪物命中 0.99 落空 → 第 2 回合先攻 → 普通攻擊命中、暴擊 0.5、傷害
    [Theory]
    [InlineData(true, 100_000, true)]
    [InlineData(false, 100_000, false)]
    [InlineData(true, 100, true)]
    public void Buff_after_every_hit_landed(bool secondLands, int monsterHealthPoints, bool inForce)
    {
        double[] secondHit = secondLands ? [0.0, 0.5, 0.0] : [0.99];
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0, .. secondHit, 0.99, 0.0, 0.0, 0.5, 0.0]);

        var outcome = WogBattle.Run(Player(hp: 900), Monster(hp: monsterHealthPoints),
            [StrikeSkill(HitsWithOnHit(2), DamageUpWhen(SkillEffectWhen.AllStrikesHit), RestorePercentOfMaximum(1) with { When = SkillEffectWhen.AllStrikesHit })], random);

        Assert.Equal(inForce ? 910 : 900, outcome.Player.HealthPoints);
        if (monsterHealthPoints > 100)
        {
            var secondRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>().First(attack => attack.Attacker == CombatSide.Player);
            Assert.Equal(inForce ? 150 : 100, secondRound.Damage);
        }
    }

    // 對手的物理傷害 -50% 3 回合，等出手打完
    private static StatChangeEffect WeakenWhen(SkillEffectWhen when) =>
        new StatChangeEffect(SkillTarget.Opponent, SkillStat.PhysicalDamage, Percent: -50, Amount: null, Scaling: null, Rounds: 3) { When = when };

    // 規格 skill-strikes「Any hit is enough」：3 下前兩下落空、第三下打中 → 任一下命中後的減傷生效，怪物這一回合的攻擊 100 → 50。
    // 擲骰（備用 0.99）：先攻 → 發動 → 落空、落空 → 命中、暴擊 0.5、傷害 → 怪物命中、暴擊 0.5、傷害
    [Fact]
    public void Any_hit_is_enough()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.99, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100), [StrikeSkill(HitsWithOnHit(3), WeakenWhen(SkillEffectWhen.AnyStrikeHit))], random);

        Assert.Equal(50, AttacksBy(outcome, CombatSide.Monster)[0].Damage);
    }

    // 規格 skill-strikes「No hit lands」（等出手打完）：機率 50 的減傷、2 下都落空 → 不生效、不擲機率。
    // 擲骰：先攻 → 發動 → 落空、落空 → 怪物命中 0.0、暴擊 0.5、傷害 → 100；多擲一次機率時怪物會吃到 0.5 命中、0.0 暴擊
    [Fact]
    public void Waiting_effect_needs_a_hit()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.99, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 100),
            [StrikeSkill(HitsWithOnHit(2), WeakenWhen(SkillEffectWhen.AnyStrikeHit) with { Chance = 50 })], random);

        var monsterAttack = AttacksBy(outcome, CombatSide.Monster)[0];
        Assert.Equal((100, false), (monsterAttack.Damage, monsterAttack.Parts[0].Critical));
    }

    // 規格 skill-strikes「The effect's own chance is rolled after the hits」：1 下、機率 50 的物理傷害 +50%（任一下命中後）。
    // 擲骰：先攻 → 發動 → 命中 0.0、暴擊 0.5、傷害 → 機率 0.0（擲中）→ 怪物 0.99 落空 → 第 2 回合先攻 → 普通攻擊命中、暴擊 0.5、傷害 → 150。
    // 機率擲在命中之前時，第一下會吃到 0.5 命中、0.0 暴擊
    [Fact]
    public void Waiting_effect_chance_is_rolled_after_the_hits()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.99, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000),
            [StrikeSkill(HitsWithOnHit(1), DamageUpWhen(SkillEffectWhen.AnyStrikeHit) with { Chance = 50 })], random);

        var attacks = AttacksBy(outcome, CombatSide.Player);
        Assert.Equal((100, false), (attacks[0].Damage, attacks[0].Parts[0].Critical));
        Assert.Equal(150, attacks[1].Damage);
    }

    // 規格 skill-strikes「The waiting effect does not count for its own action」：2 下、任一下命中後物理傷害 +50% → 兩下都是 100
    [Fact]
    public void Waiting_effect_does_not_count_for_its_own_action()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(HitsWithOnHit(2), DamageUpWhen(SkillEffectWhen.AnyStrikeHit))], random);

        Assert.Equal([100, 100], FirstRoundAttacksBy(outcome, CombatSide.Player).Select(hit => hit.Damage));
    }

    // 規格 skill-strikes「Restore by damage uses the whole action」：200、落空、300 → 打中的傷害總和 500 的 10% → 回復 50。
    // 之後雙方都落空（冷卻結束再發動時三下都落空，不再回復）
    [Fact]
    public void Restore_by_damage_uses_the_whole_action()
    {
        var restore = new RestoreEffect(SkillResource.HitPoints, Scaling: null, PercentOfDamage: 10, Rounds: 0) { When = SkillEffectWhen.AnyStrikeHit };
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.99, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(hp: 1000, hpMax: 2000), Monster(hp: 100_000),
            [StrikesSkill([HitsWithOnHit(1) with { Percent = 200 }, HitsWithOnHit(1), HitsWithOnHit(1) with { Percent = 300 }], restore)], random);

        Assert.Equal([200, 0, 300], FirstRoundAttacksBy(outcome, CombatSide.Player).Select(hit => hit.Damage));
        Assert.Equal(1050, outcome.Player.HealthPoints);
    }

    // 先攻的玩家每回合：先攻 0.0 → 命中 0.0、暴擊 0.5、傷害 0.0 → 怪物命中 0.99 落空
    private static readonly double[] PlayerHitsMonsterMisses = [0.0, 0.0, 0.5, 0.0, 0.99];

    // 規格 skill-strikes「A buff from an attack skill outlives the action」：第 1 回合打中、任一下命中後物理傷害 +50% 3 回合 →
    // 第 2、3 回合的普通攻擊 150，第 4 回合 100。第 1 回合多擲一次發動
    [Fact]
    public void Buff_from_an_attack_skill_outlives_the_action()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0, 0.99, .. PlayerHitsMonsterMisses, .. PlayerHitsMonsterMisses, .. PlayerHitsMonsterMisses]);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(HitsWithOnHit(1), DamageUpWhen(SkillEffectWhen.AnyStrikeHit))], random);

        Assert.Equal([100, 150, 150, 100], AttacksBy(outcome, CombatSide.Player).Take(4).Select(attack => attack.Damage));
    }

    // 規格 skill-strikes「An armor break lasts its rounds」：第 1 回合打中、護甲 -20% 2 回合 → 第 2 回合用護甲 80，第 3 回合回到 100
    [Fact]
    public void Armor_break_lasts_its_rounds()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0, 0.99, .. PlayerHitsMonsterMisses, .. PlayerHitsMonsterMisses]);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 100 }, [StrikeSkill(HitsWithOnHit(1, ArmorBreak with { Rounds = 2 }))], random);

        Assert.Equal(
            [CombatFormulas.Mitigate(100, 100, 0), CombatFormulas.Mitigate(100, 80, 0), CombatFormulas.Mitigate(100, 100, 0)],
            AttacksBy(outcome, CombatSide.Player).Take(3).Select(attack => attack.Damage));
    }

    // 規格 skill-strikes「Not activated again while lasting」：冷卻 1、命中後效果 3 回合、每一下都落空（全部擲 0.99：發動 100 ≤ 100 照樣發動）→
    // 第 2、3 回合不發動，第 4 回合發動
    [Fact]
    public void Not_activated_again_while_lasting()
    {
        var skill = new EquippedSkill(new SkillDefinition("strike", "強擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 1, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = [HitsWithOnHit(1, ArmorBreak)] }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [skill], new ScriptedRandom(0.99));

        var round = 0;
        var activationRounds = new List<int>();
        foreach (var battleEvent in outcome.Events)
        {
            round = battleEvent is RoundEvent roundEvent ? roundEvent.Round : round;
            if (battleEvent is SkillEvent)
            {
                activationRounds.Add(round);
            }
        }

        Assert.Equal([1, 4], activationRounds.Take(2));
    }

    // 規格 skill-strikes「Adjustments stay on their own entry」：80%×2 帶 ×150，後面 200% 真實不帶 → 120、120、200。
    // 擲骰：先攻 → 發動 → 每下命中、暴擊 0.5（不暴擊）、傷害
    [Fact]
    public void Modifiers_stay_on_their_own_entry()
    {
        var multiplied = LightHits with { Modifiers = [new StrikeModifier(StrikeModifierKind.DamageMultiplier, Percent: 150, Amount: null, Chance: null)] };
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0, 0.0, 0.5, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikesSkill([multiplied, TrueHit])], random);

        Assert.Equal([120, 120, 200], FirstRoundAttacksBy(outcome, CombatSide.Player).Select(hit => hit.Damage));
    }

    // 規格 skill-strikes「A list without modifiers is unchanged」：80%×2 物理再 200% 真實、沒有調整，整場的事件與耗用的亂數
    // 與這次變更前相同（記錄自加上調整之前的程式；critical-curve-and-both-strikes 命中率改兩段直線後重新記錄，雙方命中 70%）。
    // 事件寫成 回合 R、技能 S、攻擊 出手方首字＋傷害（暴擊加 !）
    [Fact]
    public void Strikes_without_modifiers_are_unchanged()
    {
        var skill = new EquippedSkill(new SkillDefinition("strike", "強擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 2, [new SkillCondition(SkillConditionKind.Chance, 60)], [], []) { Strikes = [LightHits, TrueHit] }]) { Role = SkillRole.Attack }, 1, 1);
        var player = new CombatantState(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: new DamageRange(80, 120), MagicDamage: null,
            PhysicalArmor: 20, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, 100, 20);
        var monster = new CombatantState(1500, 1500, 0, 0, new DamageRange(40, 60), null, PhysicalArmor: 30, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0,
            Strength: 50, Intelligence: 0);
        var random = new ScriptedRandom(0.37, 0.12, 0.83, 0.45, 0.91, 0.05, 0.66, 0.29, 0.74, 0.18, 0.52, 0.97, 0.33, 0.61, 0.08, 0.88, 0.41, 0.23, 0.79, 0.56,
            0.14, 0.69, 0.02, 0.95, 0.47);

        var outcome = WogBattle.Run(player, monster, [skill], random);

        var events = string.Join(" ", outcome.Events.Select(battleEvent => battleEvent switch
        {
            AttackEvent attack => $"{attack.Attacker.ToString()[0]}{attack.Damage}{(attack.Parts.Any(part => part.Critical) ? "!" : "")}",
            SkillEvent => "S",
            RoundEvent round => $"R{round.Round}",
            _ => battleEvent.GetType().Name,
        }));
        Assert.Equal(
            "R1 P60 M40 R2 S P0 P45 P0 M41 R3 M27 P0 R4 P72 M33 R5 S P54 P54 P189 M33 R6 P72 M33 R7 P72 M33 R8 S P54 P54 P189 M33 R9 P72 M33 " +
            "R10 P72 M33 R11 S P54 P54 P189 M33 R12 P72 M33 R13 P72 DefeatEvent",
            events);
        Assert.Equal(111, random.Consumed);
    }

    // 規格 skill-strikes「The hits go on after the defender falls」：第一下就打倒 → 後面的筆照打，打完戰鬥才結束
    [Fact]
    public void Later_entries_are_thrown_after_the_defender_falls()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 50), [StrikesSkill([LightHits, TrueHit])], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0));

        Assert.Equal(3, AttacksBy(outcome, CombatSide.Player).Count);
        Assert.IsType<DefeatEvent>(outcome.Events[^1]);
        Assert.Equal(CombatSide.Player, outcome.Winner);
    }

    // 規格 skill-strikes「Hit and critical follow the judged side」：先魔法、後物理各一筆 → 「物理命中後」只在第二下（物理）之後觸發一次；
    // 只看第一筆判定面的寫法會在第一下觸發或完全不觸發
    [Fact]
    public void After_hit_skill_is_decided_hit_by_hit()
    {
        var player = Player(hp: 500) with { MagicDamage = Damage.Fixed(100) };
        var strikes = StrikesSkill(
        [
            new SkillStrike(StrikeSource.MagicDamage, 100, 1, DamageType.Physical, JudgedAs: null),
            new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null),
        ]);
        var drain = new EquippedSkill(new SkillDefinition("drain", "吸血", SkillType.Passive, SkillTiming.AfterHit, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0)])]), 1, 4);

        var outcome = WogBattle.Run(player, Monster(hp: 100_000), [strikes, drain], new ScriptedRandom(0.0));

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        var drains = firstRound.OfType<SkillEvent>().Where(cast => cast.SkillName == "吸血").ToList();
        var attacks = firstRound.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Player).ToList();
        Assert.Equal(2, attacks.Count);
        Assert.NotEqual(attacks[0].AtSeconds, attacks[1].AtSeconds);
        Assert.Equal(attacks[1].AtSeconds, Assert.Single(drains).AtSeconds);
    }

    // 規格 skill-strikes「The hits go on after the defender falls」
    [Fact]
    public void Strike_goes_on_after_the_defender_falls()
    {
        var skill = StrikeSkill(new SkillStrike(StrikeSource.PhysicalDamage, 150, 3, DamageType.Physical, JudgedAs: null));

        var outcome = WogBattle.Run(Player(), Monster(hp: 150), [skill], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0));

        Assert.Equal([0, 0, 0], AttacksBy(outcome, CombatSide.Player).Select(hit => hit.TargetHealthPointsAfter));
        Assert.Equal(CombatSide.Player, outcome.Winner);
    }

    // 規格 skill-strikes「An attack skill without a strike keeps the normal attack」：吟遊詩人的攻擊技能只有不分種類的追加傷害 100 →
    // 普通攻擊的物理、魔法兩份各加 50（加乘 1：1）。智力 10 對精神 10，魔法暴擊率 20%。
    // 擲骰：先攻 → 發動 → 物理命中、暴擊、傷害 → 魔法暴擊、傷害、魔法抵抗
    [Fact]
    public void Attack_skill_without_a_strike_keeps_the_normal_attack()
    {
        var minstrel = Player(smart: 10) with { MagicDamage = Damage.Fixed(100), NormalAttack = EndlessBattle.Domain.Content.NormalAttack.Both };
        var bonus = StrikeSkill(strike: null, new BonusDamageEffect(SkillAttackKind.Any, [new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 1));

        var outcome = WogBattle.Run(minstrel, Monster(hp: 100_000), [bonus], new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.5, 0.0, 0.5, 0.0, 0.99));

        var attack = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player));
        Assert.Equal([(AttackKind.Physical, 150), (AttackKind.Magic, 150)], attack.Parts.Select(part => (part.Kind, part.Damage)));
    }

    // 規格 skill-strikes：「物理命中後」的技能只在判定面是物理的一下命中時觸發，跟造成的類型無關
    [Theory]
    [InlineData(StrikeSource.PhysicalDamage, DamageType.True, true)]
    [InlineData(StrikeSource.MagicDamage, DamageType.Physical, false)]
    public void After_hit_skill_triggers_on_a_physical_judged_strike_only(StrikeSource source, DamageType damageType, bool triggers)
    {
        var player = Player() with { MagicDamage = Damage.Fixed(100) };
        var strike = StrikeSkill(new SkillStrike(source, 100, 1, damageType, JudgedAs: null));
        var drain = new EquippedSkill(new SkillDefinition("drain", "吸血", SkillType.Passive, SkillTiming.AfterHit, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0)])]), 1, 4);

        var outcome = WogBattle.Run(player with { HealthPoints = 500 }, Monster(hp: 100_000), [strike, drain], new ScriptedRandom(0.0));

        var firstRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<SkillEvent>();
        Assert.Equal(triggers, firstRound.Any(cast => cast.SkillName == "吸血"));
    }

    // 規格 battle-turn-flow「Damage over time is settled when the next round begins」：第 1 回合上 3 回合的毒 →
    // 持續傷害只在第 2、3、4 回合的回合事件之後緊接著各一次（雙方攻擊都落空、怪物打不死）
    [Fact]
    public void Damage_over_time_is_settled_after_the_next_round_event()
    {
        var outcome = WogBattle.Run(Player(str: 1), Monster(hp: 100_000).WithoutStatusResistance(), [Poison(1)], new ScriptedRandom(0.99));

        var events = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 5 }).ToList();
        var lastingAfter = events.Select((battleEvent, index) => (battleEvent, index))
            .Where(entry => entry.battleEvent is SkillEvent { Lasting: true })
            .Select(entry => events[entry.index - 1] is RoundEvent round ? round.Round : 0);
        Assert.Equal([2, 3, 4], lastingAfter);
    }

    // 規格 battle-turn-flow「The monster's poison falls first」：雙方都中了會致命的毒 → 第 2 回合開頭怪物先倒、玩家沒受傷、玩家贏
    [Fact]
    public void Monster_falls_to_poison_before_the_player()
    {
        var outcome = WogBattle.Run(Player(hp: 50, str: 100).WithoutStatusResistance(), Monster(hp: 50, at: 100).WithoutStatusResistance(), [Poison(1)], null, new ScriptedRandom(0.99), null,
            monsterSkills: [Poison(1)]);

        Assert.Equal((CombatSide.Player, 2, 50), (outcome.Winner!.Value, outcome.Rounds, outcome.Player.HealthPoints));
        Assert.Equal(
            [typeof(RoundEvent), typeof(SkillEvent), typeof(DefeatEvent)],
            outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Select(battleEvent => battleEvent.GetType()));
    }

    // SP 4 < 爆氣 lv1 的 5：整場不發動、不扣 SP，也不擲發動骰，所以事件與耗用的亂數都和沒有技能時相同
    [Fact]
    public void Battle_SkipsSkillWhenSpInsufficient()
    {
        var player = Player(hp: 300, sp: 4);
        var monster = Monster(at: 60);
        EquippedSkill[] skills = [Equip(Burst, level: 1)];

        var withSkill = WogBattle.Run(player, monster, skills, new SeededRandom(7));
        var withoutSkill = WogBattle.Run(player, monster, new SeededRandom(7));

        Assert.Empty(withSkill.Events.OfType<SkillEvent>());
        Assert.Equal(withoutSkill.Events, withSkill.Events);
        Assert.Equal(4, withSkill.Player.ManaPoints);

        var scriptedWithSkill = new ScriptedRandom(0.5);
        var scriptedWithoutSkill = new ScriptedRandom(0.5);
        WogBattle.Run(player, monster, skills, scriptedWithSkill);
        WogBattle.Run(player, monster, scriptedWithoutSkill);
        Assert.Equal(scriptedWithoutSkill.Consumed, scriptedWithSkill.Consumed);
    }

    // 爆氣 lv5（sp 17、持續 3 回合、發動率 80）：物理 ×1.05 → 105；沒有爆氣時 100。
    // 每回合：[爆氣] 先攻 0.0 玩家先、命中 0.0、暴擊 0.99 不中、傷害 0.0；怪物命中 0.99 未命中。
    // 第 1 回合爆氣 0.0 → 1 ≤ 80 發動（SP 100 → 83）；第 2、3 回合持續中不擲（若擲了，0.0 會被當成發動骰、整串錯位）；
    // 第 4 回合開頭失效，發動骰 0.99 → 100 > 80 不發動，at 回到 100。之後全是 0.99：怪物先、雙方都未命中
    [Fact]
    public void Battle_BuffExpiresAndDoesNotStack()
    {
        var random = new ScriptedRandom(0.99,
            0.0, 0.0, 0.0, 0.99, 0.0, 0.99,
            0.0, 0.0, 0.99, 0.0, 0.99,
            0.0, 0.0, 0.99, 0.0, 0.99,
            0.99, 0.0, 0.0, 0.99, 0.0, 0.99);

        var outcome = WogBattle.Run(Player(), Monster(hp: 10000), [Equip(Burst, level: 5)], random);

        Assert.Equal([105, 105, 105, 100], AttacksBy(outcome, CombatSide.Player).Take(4).Select(attack => attack.Damage));
        Assert.Equal(new SkillEvent(1.0, CombatSide.Player, "burst", "爆氣", SkillRole.Support, Level: 5, ManaPointsAfter: 83, Heal: 0, ManaPointsCost: 17) { Slot = 1, CooldownRounds = 0 }, Assert.Single(outcome.Events.OfType<SkillEvent>()));
        Assert.Equal(83, outcome.Player.ManaPoints);
    }

    // 連擊 lv2（sp 8）：物理 3 下、每下 ×0.98 → 98；整次出手佔一個動作，技能 1.0 之後 3 下平均分在 1.5～2.0 之間：1.5、1.6667、1.8333，各自擲命中／暴擊／傷害。
    // 擲骰：連擊 0.0；先攻 0.0；第 1 下 命中 0.0、暴擊 0.99、傷害 0.0；第 2 下 命中 0.99 → 未命中；
    // 第 3 下 命中 0.0、暴擊 0.99、傷害 0.0；怪物命中 0.99 未命中
    [Fact]
    public void Battle_ComboHitsLevelPlusOneTimes()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.99, 0.0, 0.99, 0.0, 0.99, 0.0, 0.99);

        var outcome = WogBattle.Run(Player(), Monster(), [Equip(Combo, level: 2)], random);

        AssertEventsAt(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                new SkillEvent(1.0, CombatSide.Player, "combo", "連擊", SkillRole.Support, Level: 2, ManaPointsAfter: 92, Heal: 0, ManaPointsCost: 8) { Slot = 1, CooldownRounds = 0 },
                TestAttacks.One(1.5, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 98, elementMultiplier: 1.0, targetHealthPointsAfter: 902),
                TestAttacks.One(1.666667, CombatSide.Player, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 902),
                TestAttacks.One(1.833333, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 98, elementMultiplier: 1.0, targetHealthPointsAfter: 804),
                TestAttacks.One(2.0, CombatSide.Monster, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 1000),
            },
            outcome.Events.Take(6));
    }

    // 連擊 lv5 → 6 下，技能 1.0 之後整次出手一個動作，間隔 0.5 / 6 = 0.0833：最後一下 1.9167 仍早於怪物在 2.0 出手；第 2 回合從 2.5 開始。
    // 擲骰：連擊 0.0；先攻 0.0；6 下命中都擲 0.99 → 未命中（不再擲暴擊／傷害）；怪物命中 0.99 未命中
    [Fact]
    public void Battle_ComboHitsStayInsideOneAction()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Equip(Combo, level: 5)], new ScriptedRandom(0.99, 0.0, 0.0));

        var firstRound = outcome.Events.OfType<AttackEvent>().Where(attack => attack.AtSeconds < 2.5).ToList();
        var playerHits = firstRound.Where(attack => attack.Attacker == CombatSide.Player).Select(attack => attack.AtSeconds).ToList();
        Assert.Equal(6, playerHits.Count);
        foreach (var (expected, actual) in new[] { 1.5, 1.5 + 1 / 12.0, 1.5 + 2 / 12.0, 1.5 + 3 / 12.0, 1.5 + 4 / 12.0, 1.5 + 5 / 12.0 }.Zip(playerHits))
        {
            Assert.Equal(expected, actual, 6);
        }

        Assert.True(playerHits[^1] < 2.0);
        Assert.Equal(2.0, firstRound.Single(attack => attack.Attacker == CombatSide.Monster).AtSeconds);
    }

    // 同上的 98 點連打，怪物只有 196 血：第 2 下擊倒（1.6667 秒），第 3 下照打，之後才記倒下。
    // 擲骰：連擊 0.0；先攻 0.0；三下都是 命中 0.0、暴擊 0.99、傷害 0.0
    [Fact]
    public void Battle_ComboGoesOnAfterTheMonsterFalls()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.99, 0.0, 0.0, 0.99, 0.0, 0.0, 0.99, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 196), [Equip(Combo, level: 2)], random);

        AssertEventsAt(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                new SkillEvent(1.0, CombatSide.Player, "combo", "連擊", SkillRole.Support, Level: 2, ManaPointsAfter: 92, Heal: 0, ManaPointsCost: 8) { Slot = 1, CooldownRounds = 0 },
                TestAttacks.One(1.5, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 98, elementMultiplier: 1.0, targetHealthPointsAfter: 98),
                TestAttacks.One(1.666667, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 98, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                TestAttacks.One(1.833333, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 98, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                new DefeatEvent(1.833333, CombatSide.Monster),
            },
            outcome.Events);
    }

    // 治癒 lv3（sp 11）：round(smart 20 × (1 + 0.375·2)) = 35，不超過 HpMax 100（滿血不施放，見 Battle_HealSkipsAtFullHp）。
    // 擲骰：治癒 0.0；先攻 0.0；命中 0.0；暴擊 0.99；傷害 0.0 → 100 擊倒 100 血的怪物
    [Theory]
    [InlineData(50, 35, 85)]
    [InlineData(90, 10, 100)]
    public void Battle_HealCapsAtHpMax(int hp, int expectedHeal, int expectedHp)
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.99, 0.0);

        var outcome = WogBattle.Run(Player(hp: hp, hpMax: 100), Monster(hp: 100), [Equip(Heal, level: 3)], random);

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                new SkillEvent(1.0, CombatSide.Player, "heal", "治癒", SkillRole.Support, Level: 3, ManaPointsAfter: 89, expectedHeal, ManaPointsCost: 11) { Slot = 1, CooldownRounds = 0 },
                TestAttacks.One(1.5, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 0),
                new DefeatEvent(1.5, CombatSide.Monster),
            },
            outcome.Events);
        Assert.Equal(expectedHp, outcome.Player.HealthPoints);
    }

    // SP 只在住宿回復：滿血時治癒不擲骰、不扣 SP、不產生事件，事件與耗用的亂數都和沒有技能時相同
    [Fact]
    public void Battle_HealSkipsAtFullHp()
    {
        var player = Player(hp: 100, hpMax: 100);
        var withSkill = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.0);
        var withoutSkill = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.0);

        var outcome = WogBattle.Run(player, Monster(hp: 100), [Equip(Heal, level: 3)], withSkill);
        var baseline = WogBattle.Run(player, Monster(hp: 100), withoutSkill);

        Assert.Empty(outcome.Events.OfType<SkillEvent>());
        Assert.Equal(100, outcome.Player.ManaPoints);
        Assert.Equal(baseline.Events, outcome.Events);
        Assert.Equal(withoutSkill.Consumed, withSkill.Consumed);
    }

    // 嗜血同理：滿血（1000）命中後不擲骰。怪物 at 0、雙方各一下：先攻 0.0；命中 0.0、暴擊 0.99、傷害 0.0 → 100；怪物命中 0.99 未命中
    [Fact]
    public void Battle_BloodthirstSkipsAtFullHp()
    {
        var withSkill = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.0);
        var withoutSkill = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 150), [Equip(Bloodthirst, level: 5, slot: 4)], withSkill);
        var baseline = WogBattle.Run(Player(), Monster(hp: 150), withoutSkill);

        Assert.Empty(outcome.Events.OfType<SkillEvent>());
        Assert.Equal(100, outcome.Player.ManaPoints);
        Assert.Equal(baseline.Events, outcome.Events);
        Assert.Equal(withoutSkill.Consumed, withSkill.Consumed);
    }

    // 暈眩 lv5（持續 3 回合）：15% 乘（1−精神相同的抵抗率 30%）= 10.5%，發動時擲一次，擲中就暈滿 3 回合。怪物物理 100。
    // 第 1 回合：發動 0.0、暈眩骰 0.10 → 10 < 10.5 擲中；先攻 0.99 怪物先、跳過；玩家命中 0.99 未命中。
    // 第 2、3 回合：暈眩持續中不再擲；先攻 0.99、玩家 0.99 未命中。
    // 第 4 回合：暈眩過了，發動骰 0.99 沒發動；先攻 0.99 怪物先，出手：命中 0.0、暴擊 0.99、傷害 0.0 → 100
    [Fact]
    public void Battle_StunSkipsMonsterTurn()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.10, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.99, 0.0, 0.99, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(at: 100), [Equip(Stun, level: 5)], random);

        Assert.Equal(
            new[]
            {
                TestAttacks.Stunned(1.5, CombatSide.Monster, 1000),
                TestAttacks.Stunned(2.5, CombatSide.Monster, 1000),
                TestAttacks.Stunned(3.5, CombatSide.Monster, 1000),
                TestAttacks.One(4.5, CombatSide.Monster, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 900),
            },
            AttacksBy(outcome, CombatSide.Monster).Take(4));
    }

    // 暈眩 50% 對精神相同（10 對 10）的怪物：抵抗率 30% → 35%。
    // 擲骰：發動 0.0；暈眩骰 0.345 → 34.5 < 35 被暈眩，0.355 → 35.5 照常出手；先攻 0.99 怪物先
    [Theory]
    [InlineData(0.345, true)]
    [InlineData(0.355, false)]
    public void Stun_IsReducedByTheTargetsResistance(double roll, bool stunned)
    {
        var halfStun = new SkillDefinition("half-stun", "暈擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(50, 1)])]);

        var outcome = WogBattle.Run(Player(), Monster(at: 100), [Equip(halfStun, level: 1)], new ScriptedRandom(0.99, 0.0, roll));

        Assert.Equal(stunned, AttacksBy(outcome, CombatSide.Monster).First().Stunned);
    }

    // 規格「Spirit resists stun, silence and damage over time」：攻方那邊比的是精神本身（10），不是它的異常狀態抵抗（90）；
    // 結果跟上面相同（抵抗率仍是 30%），擲骰同上
    [Theory]
    [InlineData(0.345, true)]
    [InlineData(0.355, false)]
    public void Stun_ComparesTheCastersSpiritNotItsStatusResistance(double roll, bool stunned)
    {
        var halfStun = new SkillDefinition("half-stun", "暈擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StunEffect(50, 1)])]);
        var player = Player() with { EntryRatings = new BattleRatings(20, 20, 20, 10, 20, 10, 10, StatusResistance: 90) };

        var outcome = WogBattle.Run(player, Monster(at: 100), [Equip(halfStun, level: 1)], new ScriptedRandom(0.99, 0.0, roll));

        Assert.Equal((10, 90), (player.Spirit, player.StatusResistance));
        Assert.Equal(stunned, AttacksBy(outcome, CombatSide.Monster).First().Stunned);
    }

    // 被暈眩的那一次沒有任何一份、傷害 0。擲骰同 Battle_StunSkipsMonsterTurn
    [Fact]
    public void StunnedAttacker_HasNoParts()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.10);

        var outcome = WogBattle.Run(Player(), Monster(at: 100), [Equip(Stun, level: 5)], random);

        var stunned = AttacksBy(outcome, CombatSide.Monster).First();
        Assert.True(stunned.Stunned);
        Assert.Empty(stunned.Parts);
        Assert.Equal(0, stunned.Damage);
    }

    // 斯巴達（力量比對手高、Chance 40）：發動骰 0.29 → 30 ≤ 40 發動；暈眩骰 0.49 → 49 ≥ 12×70% = 8.4 沒上；先攻 0.99 怪物先、照常出手：
    // 命中 0.0、暴擊 0.99、傷害 0.0 → 100
    [Fact]
    public void Battle_StunRollMissesAfterActivation()
    {
        var sparta = new SkillDefinition("sparta", "斯巴達", SkillType.Active, SkillTiming.BeforeAttack, "",
        [
            new SkillLevel(1, 0, 0,
                [new SkillCondition(SkillConditionKind.StatAbove, 0) { Stat = SkillScalingBasis.Strength }, new SkillCondition(SkillConditionKind.Chance, 40)],
                [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalCriticalChance, null, 20, null, 1), new StunEffect(12, 1)]),
        ]);
        var random = new ScriptedRandom(0.99, 0.29, 0.49, 0.99, 0.0, 0.99, 0.0);

        var outcome = WogBattle.Run(Player(str: 150), Monster(at: 100), [Equip(sparta, level: 1)], random);

        Assert.Equal("sparta", outcome.Events.OfType<SkillEvent>().First().SkillId);
        Assert.Equal(
            TestAttacks.One(1.5, CombatSide.Monster, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 900),
            AttacksBy(outcome, CombatSide.Monster).First());
    }

    // 嗜血 lv5（被動、攻擊後）：常駐，物理命中後不擲骰、不扣 SP，回復 round(100 × 0.1) = 10，事件與那一下同時。
    // 第 1 回合：先攻 0.0；命中 0.0、暴擊 0.99、傷害 0.0 → 100；怪物命中 0.99 未命中。
    // 第 2 回合：先攻 0.0；命中 0.99 未命中 → 不回復；怪物 0.99 未命中。之後全是 0.99，雙方都未命中
    [Fact]
    public void Battle_BloodthirstHealsAfterPhysicalHit()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.0, 0.99, 0.0, 0.99, 0.99);

        var outcome = WogBattle.Run(Player(hp: 500), Monster(), [Equip(Bloodthirst, level: 5, slot: 4)], random);

        Assert.Equal(
            new BattleEvent[]
            {
                new RoundEvent(1.0, 1),
                TestAttacks.One(1.0, CombatSide.Player, AttackKind.Physical, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 900),
                new SkillEvent(1.0, CombatSide.Player, "bloodthirst", "嗜血", SkillRole.Support, Level: 5, ManaPointsAfter: 100, Heal: 10, Triggered: true),
                TestAttacks.One(1.5, CombatSide.Monster, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 510),
                new RoundEvent(2.0, 2),
                TestAttacks.One(2.0, CombatSide.Player, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 900),
                TestAttacks.One(2.5, CombatSide.Monster, AttackKind.Physical, hit: false, critical: false, damage: 0, elementMultiplier: 1.0, targetHealthPointsAfter: 510),
            },
            outcome.Events.Take(7));
        Assert.Single(outcome.Events.OfType<SkillEvent>());
        Assert.Equal(510, outcome.Player.HealthPoints);
    }

    // 反擊 lv5（被動、常駐不擲骰）：受物傷 ×(0.92 − 0.1) = 0.82。怪物物理 100 → 82。
    // 擲骰：先攻 0.99 怪物先；怪物命中 0.0、暴擊 0.99、傷害 0.0；玩家命中 0.99 未命中
    [Fact]
    public void Battle_CounterReducesPhysicalDamageTaken()
    {
        var random = new ScriptedRandom(0.99, 0.99, 0.0, 0.99, 0.0, 0.99);

        var outcome = WogBattle.Run(Player(), Monster(at: 100), [Equip(Counter, level: 5, slot: 4)], random);

        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Monster, AttackKind.Physical, hit: true, critical: false, damage: 82, elementMultiplier: 1.0, targetHealthPointsAfter: 918),
            AttacksBy(outcome, CombatSide.Monster)[0]);
    }

    // 戰神之怒 lv5：命中 −75 + 25 = −50 → 命中率 70 − 50 = 20（沒有技能時 70，20.5 也會命中）；
    // 物理加 round(力量 100 × 0.45) = 45 → 145。
    // 擲骰：戰神之怒 0.0；先攻 0.0；命中依參數（0.195 → 19.5 命中、0.205 → 20.5 未命中）；命中時暴擊 0.99、傷害 0.0
    [Theory]
    [InlineData(0.195, true, 145)]
    [InlineData(0.205, false, 0)]
    public void Battle_WarGodWrathLowersHitChance(double hitRoll, bool expectedHit, int expectedDamage)
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, hitRoll, 0.99, 0.0);

        var outcome = WogBattle.Run(Player(str: 100), Monster(), [Equip(WarGodWrath, level: 5)], random);

        Assert.Equal(
            TestAttacks.One(1.5, CombatSide.Player, AttackKind.Physical, hit: expectedHit, critical: false, damage: expectedDamage, elementMultiplier: 1.0, targetHealthPointsAfter: 1000 - expectedDamage),
            AttacksBy(outcome, CombatSide.Player)[0]);
    }

    // 減益 lv5：敵物理、魔法 ×0.9 → 90（沒有技能時 100）。
    // 擲骰：減益 0.0；先攻 0.99 怪物先；物理時命中 0.0／魔法時攻擊方式 0.0 → 0 < 80 魔法；暴擊 0.99；傷害 0.0；
    // 魔法時再擲魔法抵抗 0.99 不觸發；玩家命中 0.99 未命中
    [Theory]
    [InlineData(100, 0, AttackKind.Physical)]
    [InlineData(0, 100, AttackKind.Magic)]
    public void Battle_WeakenLowersMonsterAttack(int monsterAt, int monsterMat, AttackKind expectedKind)
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.99, 0.0, 0.99, 0.0, 0.99);

        var outcome = WogBattle.Run(Player(), Monster(at: monsterAt, mat: monsterMat), [Equip(Weaken, level: 5)], random);

        Assert.Equal(
            TestAttacks.One(1.5, CombatSide.Monster, expectedKind, hit: true, critical: false, damage: 90, elementMultiplier: 1.0, targetHealthPointsAfter: 910),
            AttacksBy(outcome, CombatSide.Monster)[0]);
    }

    // 物暴擊率 lv5（被動、常駐不擲骰）：物理暴擊率 +10。玩家敏捷 10 對力量 20 → 物理暴擊率 20−10×(2−1)＋10 = 20；魔法比智力 10 對精神 10 → 20。
    // 擲骰：先攻 0.0；物理時命中 0.0、暴擊 0.15 → 15 < 20 暴擊（沒有技能的 10% 不會暴擊）；魔法時暴擊 0.22 → 22 ≥ 20 不暴擊、傷害 0.0、抵抗 0.99。
    // 物理暴擊 100×150% = 150；魔法 100
    [Theory]
    [InlineData(AttackKind.Physical, true, 150)]
    [InlineData(AttackKind.Magic, false, 100)]
    public void Battle_KeenEdgeAffectsPhysicalCritOnly(AttackKind kind, bool expectedCritical, int expectedDamage)
    {
        var keenEdge = TestSkills.Battle("keen-edge", "物暴擊率", SkillPreset.CritChanceUp, SkillType.Passive);
        double[] rolls = kind == AttackKind.Physical ? [0.0, 0.0, 0.15] : [0.0, 0.22, 0.0];
        var player = kind == AttackKind.Physical
            ? Player() with { Agility = 10 }
            : Player() with { PhysicalDamage = null, MagicDamage = Damage.Fixed(100), Agility = 10, Intelligence = 10 };

        var outcome = WogBattle.Run(player, Monster(), [Equip(keenEdge, level: 5, slot: 4)], new ScriptedRandom(0.99, rolls));

        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Player, kind, hit: true, critical: expectedCritical, damage: expectedDamage, elementMultiplier: 1.0, targetHealthPointsAfter: 1000 - expectedDamage),
            AttacksBy(outcome, CombatSide.Player)[0]);
    }

    // 附加傷 lv5：round(au 10 × 0.4) = 4，物理與魔法每次命中都加；魔連擊 lv1 → 魔法 2 下（兩個技能 1.0、1.5 之後，一個動作內的 2.0、2.25 秒）。
    // 只有魔法那一份的玩家：100 + 4 = 104。擲骰：魔連擊 0.0、附加傷 0.0；先攻 0.0；
    // 兩下各 暴擊 0.99（精神相同，機率 20）、傷害 0.0、魔法抵抗 0.99；怪物命中 0.99 未命中
    [Fact]
    public void Battle_BonusDamageAddsToEveryMagicHit()
    {
        var magicCombo = TestSkills.Battle("magic-combo", "魔連擊", SkillPreset.MagicMultiHit);
        var bonusStrike = TestSkills.Battle("bonus-strike", "附加傷", SkillPreset.BonusDamage, rounds: 1);
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.99, 0.0, 0.99, 0.99, 0.0);
        var player = Player() with { PhysicalDamage = null, MagicDamage = Damage.Fixed(100) };

        var outcome = WogBattle.Run(player, Monster(), [Equip(magicCombo, level: 1), Equip(bonusStrike, level: 5, slot: 2)], random);

        AssertEventsAt(
            new[]
            {
                TestAttacks.One(2.0, CombatSide.Player, AttackKind.Magic, hit: true, critical: false, damage: 104, elementMultiplier: 1.0, targetHealthPointsAfter: 896),
                TestAttacks.One(2.25, CombatSide.Player, AttackKind.Magic, hit: true, critical: false, damage: 104, elementMultiplier: 1.0, targetHealthPointsAfter: 792),
            },
            AttacksBy(outcome, CombatSide.Player).Take(2));
    }

    // 規格技能效果表「bonus damage Any」：玩家一律照 物理加乘 ÷ (物理加乘＋魔法加乘) 分，沒出手的那一份不給。
    // 馴獸師（0.6／0.4）：附加傷 lv5 = round(精神 250 × 0.4) = 100 → 物理 60、魔法 40；連擊 lv1 → 物理 2 下、物理傷害 −1% → 99。
    // 擲骰：連擊 0.0、附加傷 0.0；先攻 0.0；第 1 下物理 命中 0.0、暴擊 0.99、傷害 0.0，魔法 暴擊 0.99、傷害 0.0、抵抗 0.99；
    // 第 2 下只有物理：命中 0.0、暴擊 0.99、傷害 0.0
    [Fact]
    public void Battle_AnyBonusDamageKeepsThePhysicalShareOnLaterPhysicalHits()
    {
        var multiHit = TestSkills.Battle("multi-hit", "連擊", SkillPreset.MultiHit);
        var bonusStrike = TestSkills.Battle("bonus-strike", "附加傷", SkillPreset.BonusDamage, rounds: 1);
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.0, 0.99, 0.0, 0.99, 0.0, 0.99, 0.0, 0.99, 0.0);
        var player = Player() with { MagicDamage = Damage.Fixed(100), Spirit = 250, PhysicalWeightTotal = 0.6, MagicWeightTotal = 0.4 };

        var outcome = WogBattle.Run(player, Monster(), [Equip(multiHit, level: 1), Equip(bonusStrike, level: 5, slot: 2)], random);

        var hits = AttacksBy(outcome, CombatSide.Player).Take(2).Select(attack => attack.Parts.Select(part => (part.Kind, part.Damage)).ToList()).ToList();
        Assert.Equal([(AttackKind.Physical, 159), (AttackKind.Magic, 140)], hits[0]);
        Assert.Equal([(AttackKind.Physical, 159)], hits[1]);
    }

    // 缺陷：兩面權重合計相等（0.3 與 0.1＋0.2）時，附加傷 lv5 = round(精神 3 × 0.4) = 1 因浮點誤差全給了魔法；一半進位應該給物理。
    // 擲骰：附加傷 0.0；先攻 0.0；物理 命中 0.0、暴擊 0.99、傷害 0.0；魔法 暴擊 0.99、傷害 0.0、抵抗 0.99
    [Fact]
    public void Battle_AnyBonusDamageOfEqualSidesRoundsUpForThePhysicalPart()
    {
        var bonusStrike = TestSkills.Battle("bonus-strike", "附加傷", SkillPreset.BonusDamage, rounds: 1);
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.0, 0.99, 0.0, 0.99, 0.0, 0.99);
        var player = Player() with { MagicDamage = Damage.Fixed(100), Spirit = 3, PhysicalWeightTotal = 0.3, MagicWeightTotal = 0.1 + 0.2 };

        var outcome = WogBattle.Run(player, Monster(), [Equip(bonusStrike, level: 5)], random);

        Assert.Equal([(AttackKind.Physical, 101), (AttackKind.Magic, 100)], AttacksBy(outcome, CombatSide.Player).First().Parts.Select(part => (part.Kind, part.Damage)));
    }

    // 嗜血是常駐被動：只在命中後觸發，而且不擲骰。怪物 100 血。
    // 第 1 回合：先攻 0.0；命中 0.99 未命中 → 不回復；怪物命中 0.99 未命中。
    // 第 2 回合：先攻 0.0；命中 0.0、暴擊 0.99、傷害 0.0 → 100 擊倒；嗜血不擲骰直接回復 10。共 3 + 4 = 7 顆
    [Fact]
    public void Battle_BloodthirstTriggersOnHitWithoutRoll()
    {
        var random = new ScriptedRandom(0.0, 0.0, 0.99, 0.99, 0.0, 0.0, 0.99, 0.0);

        var outcome = WogBattle.Run(Player(hp: 500), Monster(hp: 100), [Equip(Bloodthirst, level: 5, slot: 4)], random);

        Assert.Equal(7, random.Consumed);
        Assert.Equal(10, Assert.Single(outcome.Events.OfType<SkillEvent>()).Heal);
        Assert.Equal((CombatSide?)CombatSide.Player, outcome.Winner);
        Assert.Equal(2, outcome.Rounds);
        Assert.Equal((510, 100), (outcome.Player.HealthPoints, outcome.Player.ManaPoints));
    }

    // 治癒 lv3 = 35，以當下 HP 封頂（不是開戰時的 HP）。怪物物理 22。
    // 第 1 回合：滿血不擲治癒；先攻 0.99 怪物先；命中 0.0、暴擊 0.99、傷害 0.0 → 100 → 78；玩家命中 0.99 未命中。
    // 第 2 回合：治癒 0.0 → 發動，回復 min(35, 100 − 78) = 22。之後全是 0.99：治癒不發動、雙方都未命中
    [Fact]
    public void Battle_HealCapsAtCurrentHp()
    {
        var random = new ScriptedRandom(0.99, 0.99, 0.0, 0.99, 0.0, 0.99, 0.0);

        var outcome = WogBattle.Run(Player(hp: 100, hpMax: 100), Monster(at: 22), [Equip(Heal, level: 3)], random);

        Assert.Equal(new SkillEvent(2.0, CombatSide.Player, "heal", "治癒", SkillRole.Support, Level: 3, ManaPointsAfter: 89, Heal: 22, ManaPointsCost: 11) { Slot = 1, CooldownRounds = 0 }, Assert.Single(outcome.Events.OfType<SkillEvent>()));
        Assert.Equal(100, outcome.Player.HealthPoints);
    }

    // 反擊只減物理傷害。怪物魔法 100 > 物理 0，攻擊方式 0.0 → 0 < 80 魔法：100，不乘 0.82。
    // 擲骰：先攻 0.99 怪物先；攻擊方式 0.0；暴擊 0.99；傷害 0.0；魔法抵抗 0.99 不觸發；玩家命中 0.99 未命中
    [Fact]
    public void Battle_CounterDoesNotReduceMagicDamage()
    {
        var random = new ScriptedRandom(0.99, 0.99, 0.0, 0.99, 0.0, 0.99);

        var outcome = WogBattle.Run(Player(), Monster(mat: 100), [Equip(Counter, level: 5, slot: 4)], random);

        Assert.Equal(
            TestAttacks.One(1.0, CombatSide.Monster, AttackKind.Magic, hit: true, critical: false, damage: 100, elementMultiplier: 1.0, targetHealthPointsAfter: 900),
            AttacksBy(outcome, CombatSide.Monster)[0]);
    }

    // 規格 combat-stat-weights Scenario「Initiative ignores rating changes」：急影 lv5（被動、迴避 +5%）不改敏捷，
    // 敏捷 20 對 20 → 先攻率 50；擲 0.5 → 50 不小於 50，怪物先。
    // 技能確實生效：玩家迴避 20 → 21，怪物命中 70−20×(21÷20−1) = 69；擲 0.695 → 69.5 落空（沒有技能時 70 會打中）
    [Fact]
    public void Battle_FirstStrikeIgnoresRatingChanges()
    {
        var swiftShadow = TestSkills.Battle("swift-shadow", "急影", SkillPreset.EvasionRatingUp, SkillType.Passive);

        var outcome = WogBattle.Run(Player(), Monster(), [Equip(swiftShadow, level: 5, slot: 4)], new ScriptedRandom(0.99, 0.5, 0.695));
        var withoutSkill = WogBattle.Run(Player(), Monster(), [], new ScriptedRandom(0.99, 0.5, 0.695));

        var first = outcome.Events.OfType<AttackEvent>().First();
        Assert.Equal((CombatSide.Monster, false), (first.Attacker, first.Hit));
        Assert.True(withoutSkill.Events.OfType<AttackEvent>().First().Hit);
    }

    // 固定種子的整場戰鬥：兩個多載（不帶技能、帶空的技能清單）必須完全相同；數值是 critical-curve-and-both-strikes 暴擊率與命中率都改成兩段直線後跑出來的。
    // 戰鬥值直接給定（當時的預設權重：敏捷與精神），預設權重之後再改也不影響這份基準
    [Fact]
    public void Battle_WithoutSkills_IsUnchanged()
    {
        var player = new CombatantState(900, 900, 50, 50, Damage.Fixed(40), Damage.Fixed(10), 20, 15, 18, 12, 1, Strength: 40, Intelligence: 10)
        {
            EntryRatings = new BattleRatings(18, 18, 18, 12, 18, 12, 12, 12),
        };
        var monster = new CombatantState(1500, 1500, 0, 0, Damage.Fixed(30), Damage.Fixed(35), 18, 12, 15, 10, 3, Strength: 30, Intelligence: 35)
        {
            EntryRatings = new BattleRatings(15, 15, 15, 10, 15, 10, 10, 10),
        };

        var legacy = WogBattle.Run(player, monster, new SeededRandom(20261021));
        var withEmptySkills = WogBattle.Run(player, monster, [], new SeededRandom(20261021));

        Assert.Equal(legacy.Events, withEmptySkills.Events);
        var attacks = legacy.Events.OfType<AttackEvent>().ToList();
        Assert.Equal(
            (118, (CombatSide?)CombatSide.Monster, 39, 1219, 0, 281, 50),
            (legacy.Events.Count, legacy.Winner, legacy.Rounds, legacy.DamageDealtToMonster, legacy.Player.HealthPoints, legacy.Monster.HealthPoints, legacy.Player.ManaPoints));
        Assert.Equal((78, 25, 2, 69), (attacks.Count, attacks.Count(attack => attack.Critical), attacks.Count(attack => !attack.Hit), attacks.Count(attack => attack.Parts.Any(part => part.Kind == AttackKind.Magic))));
        Assert.Equal(new DefeatEvent(attacks[^1].AtSeconds, CombatSide.Player), legacy.Events[^1]);
    }

    // 常駐的連擊 lv2（被動、沒有施放事件）→ 3 下，整次出手算一個動作：3 下平均分在 1.0～1.5 之間（1.0、1.167、1.333），怪物在 1.5。
    // 擲骰：先攻 0.0 玩家先；之後全是 0.99：3 下與怪物都未命中
    [Fact]
    public void A_multi_hit_attack_takes_half_a_second_in_all()
    {
        var steadyCombo = TestSkills.Battle("steady-combo", "連擊", SkillPreset.MultiHit, SkillType.Passive);

        var outcome = WogBattle.Run(Player(), Monster(), [Equip(steadyCombo, level: 2, slot: 4)], new ScriptedRandom(0.99, 0.0));

        Assert.Equal([1.0, 1.167, 1.333], AttacksBy(outcome, CombatSide.Player).Take(3).Select(attack => Math.Round(attack.AtSeconds, 3)));
        Assert.Equal(1.5, AttacksBy(outcome, CombatSide.Monster).First().AtSeconds);
    }

    // 被暈眩的那一次也佔一個動作，下一下晚 0.5 秒。擲骰同 Battle_StunSkipsMonsterTurn
    [Fact]
    public void A_stunned_attack_takes_half_a_second()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.10);

        var outcome = WogBattle.Run(Player(), Monster(at: 100), [Equip(Stun, level: 5)], random);

        var stunned = AttacksBy(outcome, CombatSide.Monster).First();
        Assert.True(stunned.Stunned);
        Assert.Equal(stunned.AtSeconds + BattleTiming.ActionSeconds, AttacksBy(outcome, CombatSide.Player).First().AtSeconds);
    }

    // 嗜血在命中的那一下觸發，不佔時間：和那一下同時，下一個動作仍只晚 0.5 秒。擲骰同 Battle_BloodthirstHealsAfterPhysicalHit
    [Fact]
    public void A_hit_triggered_skill_takes_no_time()
    {
        var random = new ScriptedRandom(0.99, 0.0, 0.0, 0.99, 0.0, 0.99, 0.0, 0.99, 0.99);

        var outcome = WogBattle.Run(Player(hp: 500), Monster(), [Equip(Bloodthirst, level: 5, slot: 4)], random);

        Assert.Equal(
            [(typeof(AttackEvent), 1.0), (typeof(SkillEvent), 1.0), (typeof(AttackEvent), 1.5)],
            outcome.Events.Skip(1).Take(3).Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
    }

    // 規格 battle-pacing「Damage over time at the start of a round」：第 1 回合上毒（1.0）、專注（1.5），雙方出手 2.0、2.5 都落空；
    // 第 2 回合 3.0 開始，怪物身上的持續傷害 3.0，接著輔助技能專注 3.5（毒冷卻 10 不再放）
    [Fact]
    public void Damage_over_time_then_a_support_skill_at_the_start_of_round_two()
    {
        var focus = new SkillDefinition("focus", "專注", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 0)])]);

        var outcome = WogBattle.Run(Player(str: 1), Monster(hp: 100_000).WithoutStatusResistance(), [Poison(1), Equip(focus, level: 1, slot: 2)], new ScriptedRandom(0.99));

        Assert.Equal(
        [
            (typeof(RoundEvent), 3.0, false),
            (typeof(SkillEvent), 3.0, true),
            (typeof(SkillEvent), 3.5, false),
        ], outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Take(3)
            .Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds, battleEvent is SkillEvent { Lasting: true })));
    }

    // 規格 skill-effects「The threshold is crossed between two hits of one action」：320 HP 的玩家（最大 1000）有減傷 8% 與 HP 低於 30% 時再 8%；
    // 怪物一次出手打 2 下（擲 0.5：怪物先攻、兩下都中、不暴擊）。第一下 76×0.92 = 70 → 250 HP，第二下在門檻下 76×0.84 = 64
    [Fact]
    public void The_threshold_is_crossed_between_two_hits_of_one_action()
    {
        var ironWall = new EquippedSkill(new SkillDefinition("iron-wall", "鐵壁", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [],
                [new DamageReductionEffect(SkillAttackKind.Physical, 8, 0), new DamageReductionEffect(SkillAttackKind.Physical, 8, 0) { WhileHitPointsBelow = 30 }])]), 1, 1);

        var outcome = WogBattle.Run(Player(hp: 320), Monster(at: 76), [ironWall], supply: null, new ScriptedRandom(0.5), pet: null,
            monsterSkills: [Sure("double", SkillRole.Attack, 1, DoubleHit, cooldown: 4)]);

        Assert.Equal([(70, 250), (64, 186)], AttacksBy(outcome, CombatSide.Monster).Take(2).Select(attack => (attack.Damage, attack.TargetHealthPointsAfter)));
    }

    // 常駐：迴避後自己命中率 +20 到下一次出手結束（基準命中 70，擲 0.8 沒中；加 20 後 90 會中）
    private static EquippedSkill Shadow() =>
        new(new SkillDefinition("shadow", "急影", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRate, null, 20, null, Rounds: 0) { Trigger = SkillEffectTrigger.Evaded }])]), 1, 1);

    private static IEnumerable<bool> PlayerHits(BattleOutcome outcome) => AttacksBy(outcome, CombatSide.Player).Select(attack => attack.Parts[0].Hit);

    // 規格 skill-effects「The bonus covers the next action only」：第 1 回合怪物先攻（擲 0.8）落空 → 玩家這回合擲 0.8 打中；
    // 第 2 回合玩家先攻（擲 0.0）擲 0.8 落空，加成已在上一次出手結束時失效
    [Fact]
    public void An_evasion_before_acting_helps_that_action_only()
    {
        var random = new ScriptedRandom(0.8, 0.8, 0.8, 0.8, 0.8, 0.8, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [Shadow()], random);

        Assert.Equal([true, false], PlayerHits(outcome).Take(2));
    }

    // 規格 skill-effects「Evading after acting carries to the next round」：第 1 回合玩家先攻（擲 0.0）擲 0.8 落空，之後怪物落空；
    // 第 2 回合玩家先攻擲 0.8 打中
    [Fact]
    public void An_evasion_after_acting_carries_to_the_next_round()
    {
        var random = new ScriptedRandom(0.8, 0.0, 0.8, 0.8, 0.0);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [Shadow()], random);

        Assert.Equal([false, true], PlayerHits(outcome).Take(2));
    }

    // 機率 100、冷卻 4 的攻擊技能：物理傷害 100% 打 2 下，effects 是這一級的效果
    private static EquippedSkill TwoHitAttack(params SkillEffect[] effects) =>
        new(new SkillDefinition("flurry", "連擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects)
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, null)],
            }]) { Role = SkillRole.Attack }, 1, 1);

    // 第 1 回合玩家先攻（擲 0.1）、技能機率擲 0.1，接著兩下各自的擲骰；之後一律 0.5（命中、不暴擊）
    private static readonly double[][] FirstRoundStrikes =
    [
        [0.1, 0.1, 0.1, 0.5, 0.5, 0.1, 0.1],
        [0.1, 0.1, 0.1, 0.5, 0.5, 0.1, 0.5, 0.5],
        [0.1, 0.1, 0.97, 0.97],
    ];

    // 規格 skill-strikes「A critical hit is needed」的例子表：第一下沒暴擊、第二下暴擊 → 自己物理傷害 +50% 生效，第 2 回合普通攻擊 150；
    // 兩下都沒暴擊、兩下都沒中 → 不生效，100
    [Theory]
    [InlineData(0, 150)]
    [InlineData(1, 100)]
    [InlineData(2, 100)]
    public void A_critical_hit_is_needed(int row, int secondRoundDamage)
    {
        var buff = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 50, null, null, Rounds: 3) { When = SkillEffectWhen.AnyStrikeCritical };

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [TwoHitAttack(buff)], new ScriptedRandom(0.5, FirstRoundStrikes[row]));

        Assert.Equal(secondRoundDamage, AttacksBy(outcome, CombatSide.Player)[2].Damage);
    }

    // 玩家的攻擊技能在哪幾回合發動（觸發的技能事件不算）
    private static IEnumerable<int> RoundsUsed(BattleOutcome outcome, string skillId)
    {
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Player, Triggered: false } skill && skill.SkillId == skillId)
            {
                yield return round;
            }
        }
    }

    // 規格 skill-strikes「A critical hit keeps the skill ready」的例子表：冷卻 4，第 1 回合有一下暴擊 → 第 2 回合可以再選；
    // 兩下都沒暴擊、兩下都沒中 → 第 6 回合
    [Theory]
    [InlineData(0, 2)]
    [InlineData(1, 6)]
    [InlineData(2, 6)]
    public void A_critical_hit_keeps_the_skill_ready(int row, int nextRound)
    {
        var reset = new ResetCooldownEffect { When = SkillEffectWhen.AnyStrikeCritical };

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [TwoHitAttack(reset)], new ScriptedRandom(0.5, FirstRoundStrikes[row]));

        Assert.Equal([1, nextRound], RoundsUsed(outcome, "flurry").Take(2));
    }

    // 機率 100、不耗 SP、冷卻 cooldown 的技能
    private static EquippedSkill Sure(string id, SkillRole role, int slot, SkillEffect effect, int cooldown = 0, IReadOnlyList<SkillCost>? costs = null) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, cooldown, [new SkillCondition(SkillConditionKind.Chance, 100)], costs ?? [], [effect])]) { Role = role }, 1, slot);

    private static readonly SkillEffect PowerUp = new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 1, null, null, Rounds: 0);

    private static readonly SkillEffect DoubleHit = new MultiHitEffect(SkillAttackKind.Physical, 2, Rounds: 1);

    // 規格 battle-turn-flow「Support skills are all tried in the support phase」：攻擊技能不在輔助階段發動，
    // 而是緊接在玩家那一次出手之前，那次出手打 2 下（擲骰 0.99：怪物先攻、雙方都落空）
    [Fact]
    public void Attack_skills_are_not_cast_in_the_support_phase()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [Sure("strike", SkillRole.Attack, 1, DoubleHit, cooldown: 4), Sure("focus", SkillRole.Support, 2, PowerUp)],
            new ScriptedRandom(0.99));

        var round = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).ToList();
        Assert.Equal(
        [
            nameof(RoundEvent),
            "focus",
            nameof(CombatSide.Monster),
            "strike",
            nameof(CombatSide.Player),
            nameof(CombatSide.Player),
        ], round.Select(battleEvent => battleEvent switch
        {
            SkillEvent cast => cast.SkillId,
            AttackEvent attack => attack.Attacker.ToString(),
            _ => battleEvent.GetType().Name,
        }));
    }

    // 怪物第 1 回合在輔助階段對玩家施放（冷卻 10，整場只放一次）
    private static EquippedSkill MonsterOnce(string id, SkillEffect effect) => Sure(id, SkillRole.Support, 1, effect, cooldown: 10);

    private static List<SkillEvent> PlayerCastsIn(BattleOutcome outcome, int round) =>
        outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: var number } || number != round).Skip(1)
            .TakeWhile(battleEvent => battleEvent is not RoundEvent).OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Player).ToList();

    // 規格 battle-turn-flow「A stunned side casts no attack skill」：被暈的那次出手記成 stunned、沒有攻擊技能事件、技能沒進冷卻（第 2 回合照樣發動）。
    // 擲骰全 0.0：怪物的暈眩發動、玩家先攻、暈眩擲中；第 2 回合沒有暈眩
    [Fact]
    public void Stunned_side_does_not_try_attack_skills()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [Sure("strike", SkillRole.Attack, 1, DoubleHit, cooldown: 4)], null, new ScriptedRandom(0.0), null,
            monsterSkills: [MonsterOnce("stun", new StunEffect(100, Rounds: 1))]);

        Assert.True(AttacksBy(outcome, CombatSide.Player)[0].Stunned);
        Assert.Empty(PlayerCastsIn(outcome, round: 1));
        Assert.Equal(["strike"], PlayerCastsIn(outcome, round: 2).Select(cast => cast.SkillId));
    }

    // 被沉默的那一回合一招攻擊技能都不嘗試；沉默過了照樣發動
    [Fact]
    public void Silenced_side_tries_no_attack_skill()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [Sure("strike", SkillRole.Attack, 1, DoubleHit, cooldown: 4)], null, new ScriptedRandom(0.0), null,
            monsterSkills: [MonsterOnce("silence", new SilenceEffect(100, Rounds: 1))]);

        Assert.Empty(PlayerCastsIn(outcome, round: 1));
        Assert.Equal(["strike"], PlayerCastsIn(outcome, round: 2).Select(cast => cast.SkillId));
    }

    // 規格 battle-turn-flow「The effect lasts one attack」：連打 2、冷卻 4 的攻擊技能 → 第 1 回合 2 下、第 2 回合 1 下。
    // 連打故意寫成持續 3 回合（載入時會被擋）：作用在自己身上的效果不管回合數，出手結束就失效。擲骰全 0.99：怪物先攻、雙方都落空
    [Fact]
    public void Attack_skill_effects_last_one_attack()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000),
            [Sure("strike", SkillRole.Attack, 1, new MultiHitEffect(SkillAttackKind.Physical, 2, Rounds: 3), cooldown: 4)], new ScriptedRandom(0.99));

        int PlayerHitsIn(int round) => outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: var number } || number != round).Skip(1)
            .TakeWhile(battleEvent => battleEvent is not RoundEvent).OfType<AttackEvent>().Count(attack => attack.Attacker == CombatSide.Player);
        Assert.Equal((2, 1), (PlayerHitsIn(1), PlayerHitsIn(2)));
    }

    // 規格 battle-turn-flow「A cost on the caster does not carry to the opponent's attack」：先手用了「自己物理護甲 −50%」的攻擊技能，
    // 同一回合怪物打過來照沒降的護甲算——和只降魔法護甲（怪物只有物理）的同一招比，怪物那一下的傷害相同。
    // 擲骰全 0.0：發動、玩家先攻、雙方都命中
    [Fact]
    public void Attack_skill_cost_on_the_caster_does_not_reach_the_opponents_attack()
    {
        int MonsterDamage(SkillStat lowered)
        {
            var cost = new StatChangeEffect(SkillTarget.Caster, lowered, -50, null, null, Rounds: 1);
            var outcome = WogBattle.Run(Player() with { PhysicalArmor = 400, MagicArmor = 400 }, Monster(hp: 100_000, at: 300),
                [Sure("reckless", SkillRole.Attack, 1, cost, cooldown: 4)], new ScriptedRandom(0.0));
            return AttacksBy(outcome, CombatSide.Monster)[0].Damage;
        }

        Assert.Equal(MonsterDamage(SkillStat.MagicArmor), MonsterDamage(SkillStat.PhysicalArmor));
        Assert.True(MonsterDamage(SkillStat.MagicArmor) > 0);
    }

    // 規格 battle-turn-flow「At most one attack skill per action」：生效中的輔助增益（物理傷害 +100%）也加在攻擊技能的那一次出手上——
    // 連打的第一下：物理 100 ×2 ＝ 200，擲骰全 0.0 暴擊 ×1.5 → 300（沒有增益時是 150）。擲骰全 0.0：發動、玩家先攻、命中、暴擊
    [Fact]
    public void Support_effects_apply_to_an_attack_made_with_an_attack_skill()
    {
        var might = Sure("might", SkillRole.Support, 2, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 100, null, null, Rounds: 3));

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [Sure("strike", SkillRole.Attack, 1, DoubleHit, cooldown: 4), might], new ScriptedRandom(0.0));

        Assert.Equal(300, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 規格 battle-turn-flow「Two support skills in one round」：兩招機率 100 的輔助技能都在第一次出手前發動，依欄位順序
    [Fact]
    public void Two_support_skills_are_both_cast_before_the_first_attack()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000),
            [Sure("guard", SkillRole.Support, 2, new DamageReductionEffect(SkillAttackKind.Physical, 10, Rounds: 1)), Sure("focus", SkillRole.Support, 1, PowerUp)], new ScriptedRandom(0.99));

        Assert.Equal(["focus", "guard"], outcome.Events.TakeWhile(battleEvent => battleEvent is not AttackEvent).OfType<SkillEvent>()
            .Where(cast => cast.Caster == CombatSide.Player).Select(cast => cast.SkillId));
    }

    // 規格 battle-pacing「An attack skill and its attack are two actions」：玩家先攻、用攻擊技能、沒有輔助技能 → 技能 1.0、玩家出手 1.5、怪物 2.0。
    // 擲骰全 0.0：發動、玩家先攻、命中；攻擊技能只加傷害、不連打
    [Fact]
    public void Attack_skill_and_its_attack_are_two_actions()
    {
        var bonus = new BonusDamageEffect(SkillAttackKind.Physical, [new SkillScaling(SkillScalingBasis.Strength, 0.1)], Rounds: 1);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [Sure("strike", SkillRole.Attack, 1, bonus, cooldown: 4)], new ScriptedRandom(0.0));

        Assert.Equal(
        [
            (typeof(SkillEvent), 1.0),
            (typeof(AttackEvent), 1.5),
            (typeof(AttackEvent), 2.0),
        ], outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 1 }).Skip(1).Take(3)
            .Select(battleEvent => (battleEvent.GetType(), battleEvent.AtSeconds)));
    }

    // 魔法傷害 magic～magic 的術士；SP 上限 1000。智力 10 對怪物精神 10：魔法暴擊率 20%
    private static CombatantState Sorcerer(int sp, int magic = 200) =>
        new(1000, 1000, sp, MaxManaPoints: 1000, PhysicalDamage: null, MagicDamage: Damage.Fixed(magic), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 10, Intelligence: 10);

    // 消耗目前 SP 10%（最多 50）、一下 100% 魔法傷害、每消耗 1 SP 傷害 +1.4% 的攻擊技能
    private static SkillDefinition Overload(IReadOnlyList<SkillCost>? costs = null) =>
        new("overload", "魔力過載", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.Chance, 100)],
                costs ?? [new SkillCost(SkillCostKind.SkillPoints, 0) { PercentOfCurrent = 10, Maximum = 50 }], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 100, 1, DamageType.Magic, null)
                {
                    Modifiers = [new StrikeModifier(StrikeModifierKind.DamagePerSkillPointSpent, 1.4, null, null)],
                }],
            }]) { Role = SkillRole.Attack };

    // 規格 skill-strikes「The hit grows with the cost」的例子表：魔法傷害 200、對手魔法護甲 0，傷害就是防禦前的值
    [Theory]
    [InlineData(430, 320)]
    [InlineData(800, 340)]
    [InlineData(15, 206)]
    public void The_hit_grows_with_the_skill_points_spent(int skillPoints, int damage)
    {
        var outcome = WogBattle.Run(Sorcerer(skillPoints), Monster(hp: 100_000), [Equip(Overload(), 1)], new ScriptedRandom(0.5));

        Assert.Equal(damage, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 規格 skill-strikes「A weapon's copy has nothing to spend」：武器附帶的技能沒有 SP 消耗，倍率是 1
    [Fact]
    public void A_weapons_copy_has_nothing_to_spend()
    {
        var outcome = WogBattle.Run(Sorcerer(430), Monster(hp: 100_000), [Equip(Overload().WithoutSkillPointCosts(), 1)], new ScriptedRandom(0.5));

        Assert.Equal(200, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 規格 skill-strikes「Damage can grow with the skill points spent」：與傷害倍率相乘，200 × 1.5 × 1.602 = 480.6
    [Fact]
    public void The_growth_multiplies_with_the_damage_multiplier()
    {
        var overload = Overload();
        var level = overload.Levels[0];
        var strike = level.Strikes[0] with { Modifiers = [new StrikeModifier(StrikeModifierKind.DamageMultiplier, 150, null, null), .. level.Strikes[0].Modifiers] };
        var boosted = overload with { Levels = [level with { Strikes = [strike] }] };

        var outcome = WogBattle.Run(Sorcerer(430), Monster(hp: 100_000), [Equip(boosted, 1)], new ScriptedRandom(0.5));

        Assert.Equal(481, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 魔法命中後回復 SP 傷害×2% 的常駐技能；criticalMultiplier 是暴擊時的倍數
    private static EquippedSkill Absorb(double? criticalMultiplier = null, SkillTiming timing = SkillTiming.AfterMagicHit) =>
        new(new SkillDefinition("absorb", "魔力吸收", SkillType.Passive, timing, "",
            [new SkillLevel(1, 0, 0, [], [], [new RestoreEffect(SkillResource.SkillPoints, null, 2, Rounds: 0) { CriticalMultiplier = criticalMultiplier }])]), 1, 2);

    // 規格 skill-effects「A magic hit restores SP」：魔法命中 400、沒暴擊、少 100 SP → 回 8 SP，事件在那一下的時間
    [Fact]
    public void A_magic_hit_restores_skill_points()
    {
        var outcome = WogBattle.Run(Sorcerer(900, magic: 400), Monster(hp: 100_000), [Absorb()], new ScriptedRandom(0.5));

        var hit = AttacksBy(outcome, CombatSide.Player)[0];
        var absorb = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "absorb");
        Assert.Equal((400, 8, 908, hit.AtSeconds), (hit.Damage, absorb.ManaPointsGain, absorb.ManaPointsAfter, absorb.AtSeconds));
    }

    // 規格 battle-turn-flow「Skills triggered by a hit are reported as triggered」的「A passive that restores SP on a magic hit」：
    // 緊接在攻擊事件之後，triggered 是 true、沒有觸發種類，回復的 SP 照舊
    [Fact]
    public void A_passive_that_restores_SP_on_a_magic_hit()
    {
        var outcome = WogBattle.Run(Sorcerer(900, magic: 400), Monster(hp: 100_000), [Absorb()], new ScriptedRandom(0.5));

        var events = outcome.Events.ToList();
        var absorb = Assert.IsType<SkillEvent>(events[events.IndexOf(AttacksBy(outcome, CombatSide.Player)[0]) + 1]);
        Assert.Equal(("absorb", true, (SkillTriggerKind?)null, 8), (absorb.SkillId, absorb.Triggered, absorb.TriggerKind, absorb.ManaPointsGain));
    }

    // 一下魔法、必定暴擊的攻擊技能（hits 下）
    private static EquippedSkill MagicBolt(int hits = 1, bool critical = false) =>
        new(new SkillDefinition("bolt", "魔彈", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.MagicDamage, 100, hits, DamageType.Magic, null)
                {
                    Modifiers = critical ? [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)] : [],
                }],
            }]) { Role = SkillRole.Attack }, 1, 1);

    // 規格 skill-effects「A critical hit multiplies the restore」：魔法 308 的必定暴擊（×1.3）打出 400 → 回 400 × 2% × 2 = 16 SP
    [Fact]
    public void A_critical_hit_multiplies_the_restore()
    {
        var outcome = WogBattle.Run(Sorcerer(900, magic: 308), Monster(hp: 100_000), [MagicBolt(critical: true), Absorb(criticalMultiplier: 2)], new ScriptedRandom(0.5));

        var hit = AttacksBy(outcome, CombatSide.Player)[0];
        var absorb = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "absorb");
        Assert.Equal((400, true, 16), (hit.Damage, hit.Parts[0].Critical, absorb.ManaPointsGain));
    }

    // 規格 skill-effects「A physical hit does not trigger it」：物理普通攻擊打中，魔法命中後的技能不試
    [Fact]
    public void A_physical_hit_does_not_trigger_it()
    {
        var outcome = WogBattle.Run(Player(sp: 50), Monster(hp: 100_000), [Absorb()], new ScriptedRandom(0.5));

        Assert.True(AttacksBy(outcome, CombatSide.Player)[0].Parts[0].Hit);
        Assert.DoesNotContain(outcome.Events.OfType<SkillEvent>(), skill => skill.SkillId == "absorb");
    }

    // 規格 skill-effects「Each magic hit of a skill's strikes triggers it」：兩下魔法都打中 → 兩下之後各試一次
    [Fact]
    public void Each_magic_hit_of_a_skills_strikes_triggers_it()
    {
        var outcome = WogBattle.Run(Sorcerer(500), Monster(hp: 100_000), [MagicBolt(hits: 2), Absorb()], new ScriptedRandom(0.5));

        var firstRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not AttackEvent { Attacker: CombatSide.Player })
            .TakeWhile(battleEvent => battleEvent is not RoundEvent).ToList();
        Assert.Equal(
            [nameof(AttackEvent), "absorb", nameof(AttackEvent), "absorb"],
            firstRound.Where(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Player } or SkillEvent { SkillId: "absorb" })
                .Select(battleEvent => battleEvent is SkillEvent skill ? skill.SkillId : battleEvent.GetType().Name));
    }

    // 規格 skill-effects「Skills can follow the caster's magic hits」：criticalMultiplier 在物理命中後（AfterHit）一樣有效。
    // 物理 100 的必定暴擊（×1.5）打出 150 → 回 150 × 2% × 2 = 6 SP（沒有倍數時是 3）
    [Fact]
    public void A_critical_physical_hit_multiplies_the_restore_too()
    {
        var smash = new EquippedSkill(new SkillDefinition("smash", "重擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 4, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, null)
                {
                    Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysHit, null, null, null), new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)],
                }],
            }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = WogBattle.Run(Player(sp: 50), Monster(hp: 100_000), [smash, Absorb(criticalMultiplier: 2, timing: SkillTiming.AfterHit)], new ScriptedRandom(0.5));

        var hit = AttacksBy(outcome, CombatSide.Player)[0];
        var absorb = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "absorb");
        Assert.Equal((150, true, 6), (hit.Damage, hit.Parts[0].Critical, absorb.ManaPointsGain));
    }

    // 不耗 SP、沒有冷卻的每回合回復：basis × 0.30，持續 3 回合
    private static EquippedSkill Blessing(
        SkillResource resource = SkillResource.HitPoints, SkillScalingBasis basis = SkillScalingBasis.Spirit, int chance = 50) =>
        new(new SkillDefinition("blessing", "祝福", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, chance)], [],
                [new RestoreOverTimeEffect(resource, [new SkillScaling(basis, 0.3)], Rounds: 3)])]) { Role = SkillRole.Support }, 1, 1);

    // 怪物的持續傷害：機率 100、冷卻 10（整場一次），力量 × 1，持續 3 回合
    private static EquippedSkill MonsterPoison() =>
        new(new SkillDefinition("monster-poison", "毒霧", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new DamageOverTimeEffect([new SkillScaling(SkillScalingBasis.Strength, 1)], Rounds: 3)])]) { Role = SkillRole.Support }, 1, 1);

    // 第 1 回合：祝福沒擲中 → 先攻 → 雙方各一下落空；第 2 回合祝福擲中。之後一律 0.99（沒擲中、落空）
    private static ScriptedRandom BlessingInRoundTwo() => new(0.99, 0.99, 0.99, 0.99, 0.99, 0.0);

    // 每一筆技能事件在第幾回合
    private static List<(int Round, SkillEvent Event)> SkillEventsByRound(BattleOutcome outcome, string skillId)
    {
        var round = 0;
        var events = new List<(int, SkillEvent)>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent skill && skill.SkillId == skillId)
            {
                events.Add((round, skill));
            }
        }

        return events;
    }

    // 規格 skill-effects「Three rounds give three restores」：精神 100、HP 500／1000，第 2 回合發動，
    // 第 3、4、5 回合開頭各回 30（lasting、heal 30），第 6 回合沒有
    [Fact]
    public void A_restore_over_rounds_restores_at_the_start_of_the_next_rounds()
    {
        var outcome = WogBattle.Run(Player(hp: 500) with { Spirit = 100 }, Monster(), [Blessing()], BlessingInRoundTwo());

        var events = SkillEventsByRound(outcome, "blessing");
        Assert.Equal((2, false, 0), (events[0].Round, events[0].Event.Lasting, events[0].Event.Heal));
        Assert.Equal([(3, true, 30), (4, true, 30), (5, true, 30)], events.Skip(1).Select(entry => (entry.Round, entry.Event.Lasting, entry.Event.Heal)));
    }

    // 規格 skill-effects「Nothing is recorded at full HP」：HP 滿的時候不記事件、不佔時間（第 3 回合和效果結束後的第 7 回合一樣長）
    [Fact]
    public void A_restore_over_rounds_records_nothing_at_full_health()
    {
        var outcome = WogBattle.Run(Player() with { Spirit = 100 }, Monster(), [Blessing()], BlessingInRoundTwo());

        Assert.Equal([(2, false)], SkillEventsByRound(outcome, "blessing").Select(entry => (entry.Round, entry.Event.Lasting)));
        var rounds = outcome.Events.OfType<RoundEvent>().ToDictionary(round => round.Round, round => round.AtSeconds);
        Assert.Equal(rounds[8] - rounds[7], rounds[4] - rounds[3], 6);
    }

    // SP 也能每回合回復，最多補滿：SP 50／100，第 3 回合 +30、第 4 回合 +20，第 5 回合已滿不記
    [Fact]
    public void A_restore_over_rounds_of_skill_points_stops_at_the_maximum()
    {
        var outcome = WogBattle.Run(Player(sp: 50) with { Spirit = 100 }, Monster(), [Blessing(SkillResource.SkillPoints)], BlessingInRoundTwo());

        var restores = SkillEventsByRound(outcome, "blessing").Skip(1).ToList();
        Assert.Equal([(3, 30, 80), (4, 20, 100)], restores.Select(entry => (entry.Round, entry.Event.ManaPointsGain, entry.Event.ManaPointsAfter)));
    }

    // 同一招同時每回合回復 HP 與 SP：每回合合成一筆事件
    [Fact]
    public void A_skill_restoring_both_resources_over_rounds_records_one_event_a_round()
    {
        var both = new EquippedSkill(new SkillDefinition("blessing", "祝福", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 50)], [],
                [
                    new RestoreOverTimeEffect(SkillResource.HitPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.3)], Rounds: 3),
                    new RestoreOverTimeEffect(SkillResource.SkillPoints, [new SkillScaling(SkillScalingBasis.Spirit, 0.1)], Rounds: 3),
                ])]) { Role = SkillRole.Support }, 1, 1);

        var outcome = WogBattle.Run(Player(hp: 500, sp: 50) with { Spirit = 100 }, Monster(), [both], BlessingInRoundTwo());

        Assert.Equal([(3, 30, 10), (4, 30, 10), (5, 30, 10)],
            SkillEventsByRound(outcome, "blessing").Where(entry => entry.Event.Lasting).Select(entry => (entry.Round, entry.Event.Heal, entry.Event.ManaPointsGain)));
    }

    // 規格 battle-turn-flow「A restore over rounds comes after the damage over time」：HP 500／1000，第 1 回合雙方都發動；
    // 第 2 回合開頭先扣怪物的持續傷害 25（力量 25，玩家不抵抗），再回 30，HP 505
    [Fact]
    public void A_restore_over_rounds_comes_after_the_damage_over_time()
    {
        var outcome = WogBattle.Run(Player(hp: 500, smart: 100).WithoutStatusResistance(), Monster(str: 25), [Blessing(basis: SkillScalingBasis.Intelligence, chance: 100)], null,
            new ScriptedRandom(0.99), null, monsterSkills: [MonsterPoison()]);

        var roundTwo = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).Skip(1).Take(2).Cast<SkillEvent>().ToList();
        Assert.Equal(("monster-poison", 25, (int?)475), (roundTwo[0].SkillId, roundTwo[0].Damage, roundTwo[0].OpponentHealthPointsAfter));
        Assert.Equal(("blessing", true, 30), (roundTwo[1].SkillId, roundTwo[1].Lasting, roundTwo[1].Heal));
    }

    // 規格 skill-effects「Damage over time comes first」：HP 20，持續傷害 25 先讓玩家倒下，戰鬥結束、不回復
    [Fact]
    public void Damage_over_time_that_defeats_the_player_comes_before_the_restore()
    {
        var outcome = WogBattle.Run(Player(hp: 20, smart: 100).WithoutStatusResistance(), Monster(str: 25), [Blessing(basis: SkillScalingBasis.Intelligence, chance: 100)], null,
            new ScriptedRandom(0.99), null, monsterSkills: [MonsterPoison()]);

        Assert.Equal((CombatSide.Monster, 2, 0), (outcome.Winner, outcome.Rounds, outcome.Player.HealthPoints));
        Assert.DoesNotContain(outcome.Events.OfType<SkillEvent>(), skill => skill.SkillId == "blessing" && skill.Lasting);
    }

    private static readonly SkillStrike NormalAttackShare = new(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null);

    // 攻擊技能的一筆來源是普通攻擊：玩家物理傷害 100 → 20%，打 20。擲骰：先攻 0.99（怪物先，落空）→ 發動 → 命中、暴擊 0.99、傷害
    [Fact]
    public void A_players_normal_attack_strike_is_a_share_of_the_normal_attack()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(NormalAttackShare)], new ScriptedRandom(0.99, 0.99, 0.99, 0.0, 0.0, 0.99, 0.0));

        var part = Assert.Single(Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player)).Parts);
        Assert.Equal((AttackKind.Physical, DamageType.Physical, 20), (part.Kind, part.DamageType, part.Damage));
    }

    // 普通攻擊是物理＋魔法兩份的吟遊詩人，攻擊技能一筆來源普通攻擊 100%。擲骰一律 0.99：怪物先攻落空、技能發動，
    // 這一下物理那份落空、魔法那份打中 100（不暴擊、不抵抗）
    private static CombatantState Minstrel(int hp) =>
        Player(hp: hp) with { MagicDamage = Damage.Fixed(100), NormalAttack = EndlessBattle.Domain.Content.NormalAttack.Both };

    private static readonly SkillStrike WholeNormalAttack = new(StrikeSource.NormalAttack, 100, 1, DamageType: null, JudgedAs: null);

    private static AttackEvent EvadedPhysicalLandedMagic(BattleOutcome outcome)
    {
        var attack = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Player));
        Assert.Equal([(AttackKind.Physical, false), (AttackKind.Magic, true)], attack.Parts.Select(part => (part.Kind, part.Hit)));
        return attack;
    }

    // 缺陷：兩份的普通攻擊出手只要任一份打中就算打中：魔法那份打中 100，打完後的回復 50% 回 50
    [Fact]
    public void A_two_part_normal_attack_strike_lands_when_its_magic_part_hits()
    {
        var restore = new RestoreEffect(SkillResource.HitPoints, Scaling: null, PercentOfDamage: 50, Rounds: 0) { When = SkillEffectWhen.AnyStrikeHit };

        var outcome = WogBattle.Run(Minstrel(hp: 500), Monster(hp: 100_000), [StrikeSkill(WholeNormalAttack, restore)], new ScriptedRandom(0.99));

        var attack = EvadedPhysicalLandedMagic(outcome);
        Assert.Equal(100, attack.Damage);
        var triggered = outcome.Events.OfType<SkillEvent>().First(skill => skill.Triggered && skill.Caster == CombatSide.Player);
        Assert.Equal(50, triggered.Heal);
    }

    // 同上，那一筆的命中後效果也觸發：命中後回復 10% 最大 HP（100）
    [Fact]
    public void A_two_part_normal_attack_strike_triggers_its_on_hit_when_its_magic_part_hits()
    {
        var strike = WholeNormalAttack with { OnHit = [RestorePercentOfMaximum(10)] };

        var outcome = WogBattle.Run(Minstrel(hp: 500), Monster(hp: 100_000), [StrikeSkill(strike)], new ScriptedRandom(0.99));

        EvadedPhysicalLandedMagic(outcome);
        var triggered = outcome.Events.OfType<SkillEvent>().First(skill => skill.Triggered && skill.Caster == CombatSide.Player);
        Assert.Equal(100, triggered.Heal);
    }

    // 同上，必定暴擊：物理那份落空，打中的魔法那份暴擊就算「任一下暴擊」，打完後回復 50% 傷害
    [Fact]
    public void A_two_part_normal_attack_strike_is_critical_when_its_landed_part_is()
    {
        var strike = WholeNormalAttack with { Modifiers = [new StrikeModifier(StrikeModifierKind.AlwaysCritical, null, null, null)] };
        var restore = new RestoreEffect(SkillResource.HitPoints, Scaling: null, PercentOfDamage: 50, Rounds: 0) { When = SkillEffectWhen.AnyStrikeCritical };

        var outcome = WogBattle.Run(Minstrel(hp: 500), Monster(hp: 100_000), [StrikeSkill(strike, restore)], new ScriptedRandom(0.99));

        var attack = EvadedPhysicalLandedMagic(outcome);
        Assert.True(attack.Parts[1].Critical);
        var triggered = outcome.Events.OfType<SkillEvent>().First(skill => skill.Triggered && skill.Caster == CombatSide.Player);
        Assert.Equal(attack.Damage / 2, triggered.Heal);
    }

    // 怪物的攻擊技能也可以：怪物物理 100（物理上限 ≥ 魔法上限，不擲面）→ 20%，打 20。擲骰一律 0.5：命中、不暴擊
    [Fact]
    public void A_monsters_normal_attack_strike_is_a_share_of_the_normal_attack()
    {
        var outcome = WogBattle.Run(Player(), Monster(at: 100), [], null, new ScriptedRandom(0.5), null, monsterSkills: [StrikeSkill(NormalAttackShare)]);

        var part = Assert.Single(FirstRoundAttacksBy(outcome, CombatSide.Monster)[0].Parts);
        Assert.Equal((AttackKind.Physical, 20), (part.Kind, part.Damage));
    }

    // 普通攻擊命中後追加出手的常駐輔助技能：一筆來源普通攻擊 20%，onHit 是那一筆的命中後效果
    private static EquippedSkill Echo(params SkillEffect[] onHit) =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [NormalAttackShare with { OnHit = onHit }] }]) { Role = SkillRole.Support }, 1, 2);

    // 第 1 回合玩家這次出手的事件
    private static List<BattleEvent> FirstPlayerAction(BattleOutcome outcome) =>
        [.. outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 })
            .SkipWhile(battleEvent => battleEvent is not AttackEvent { Attacker: CombatSide.Player })
            .TakeWhile(battleEvent => battleEvent is not AttackEvent { Attacker: CombatSide.Monster })];

    // 規格 skill-strikes「One extra hit after a normal attack that lands」：物理傷害 100 的普通攻擊打中後，
    // 先記一筆 FollowUp 的技能事件（時間同普通攻擊），再一筆 20 物理傷害的攻擊事件。擲骰一律 0.5：怪物先攻、命中、不暴擊
    [Fact]
    public void A_normal_attack_that_lands_is_followed_by_one_more_hit()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [Echo()], new ScriptedRandom(0.5));

        var action = FirstPlayerAction(outcome);
        var normal = Assert.IsType<AttackEvent>(action[0]);
        var followUp = Assert.IsType<SkillEvent>(action[1]);
        var extra = Assert.IsType<AttackEvent>(action[2]);
        Assert.Equal(3, action.Count);
        Assert.Equal(100, normal.Damage);
        Assert.Equal(("echo", true, (SkillTriggerKind?)SkillTriggerKind.FollowUp, normal.AtSeconds), (followUp.SkillId, followUp.Triggered, followUp.TriggerKind, followUp.AtSeconds));
        Assert.Equal((DamageType.Physical, 20), (Assert.Single(extra.Parts).DamageType, extra.Damage));
    }

    // 規格 skill-strikes「A miss starts nothing」：普通攻擊落空時不試、不用亂數（擲骰一律 0.99：雙方都落空）
    [Fact]
    public void A_normal_attack_that_misses_starts_nothing()
    {
        var withEcho = new ScriptedRandom(0.99);
        var without = new ScriptedRandom(0.99);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [Echo()], withEcho);
        WogBattle.Run(Player(), Monster(hp: 100_000), [], without);

        Assert.DoesNotContain(outcome.Events.OfType<SkillEvent>(), skill => skill.SkillId == "echo");
        Assert.Equal(without.Consumed, withEcho.Consumed);
    }

    // 規格 skill-strikes「The extra hit rolls for itself」：普通攻擊暴擊，追加的一下自己擲暴擊沒中 → 不暴擊、20。
    // 擲骰：先攻 0.0（玩家先）→ 普通攻擊命中 0.0、暴擊 0.0 → 追加的一下之後一律 0.5
    [Fact]
    public void The_extra_hit_rolls_its_own_critical()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [Echo()], new ScriptedRandom(0.5, 0.0, 0.0, 0.0));

        var attacks = FirstPlayerAction(outcome).OfType<AttackEvent>().ToList();
        Assert.Equal([(true, 150), (false, 20)], attacks.Select(attack => (attack.Parts[0].Critical, attack.Damage)));
    }

    // 規格 skill-strikes「An attack skill is not followed」：這次出手是攻擊技能（有或沒有出手清單）時，打中也不追加
    [Fact]
    public void An_attack_skill_is_not_followed()
    {
        var withStrikes = WogBattle.Run(Player(), Monster(hp: 100_000), [StrikeSkill(LightHits), Echo()], new ScriptedRandom(0.5, 0.0));
        var withoutStrikes = WogBattle.Run(Player(), Monster(hp: 100_000), [Sure("double", SkillRole.Attack, 1, DoubleHit, cooldown: 4), Echo()], new ScriptedRandom(0.5, 0.0));

        Assert.Equal(2, FirstPlayerAction(withStrikes).OfType<AttackEvent>().Count(attack => attack.Damage > 0));
        Assert.Equal(2, FirstPlayerAction(withoutStrikes).OfType<AttackEvent>().Count(attack => attack.Damage > 0));
        Assert.DoesNotContain(FirstPlayerAction(withStrikes).Concat(FirstPlayerAction(withoutStrikes)).OfType<SkillEvent>(), skill => skill.SkillId == "echo");
    }

    // 規格 skill-strikes「Skills can follow the caster's normal attack」：追加的一下也試命中後的技能——SP 50 的玩家物理命中後回傷害的 2%：
    // 普通攻擊 100 → 2、追加的 20 → 0.4 → 0（沒有事件）；改成 50% 追加 50 → 1
    [Fact]
    public void The_extra_hit_tries_the_after_hit_skills()
    {
        var echo = new EquippedSkill(Echo().Skill with
        {
            Levels = [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [NormalAttackShare with { Percent = 50 }] }],
        }, 1, 3);

        var outcome = WogBattle.Run(Player(sp: 50), Monster(hp: 100_000), [Absorb(timing: SkillTiming.AfterHit), echo], new ScriptedRandom(0.5));

        var action = FirstPlayerAction(outcome);
        Assert.Equal([2, 1], action.OfType<SkillEvent>().Where(skill => skill.SkillId == "absorb").Select(skill => skill.ManaPointsGain));
    }

    // 規格 skill-strikes「A stun from the extra hit」：追加的一下帶命中後效果暈眩 50%、1 回合，玩家先出手且打中 →
    // 打中時擲暈眩（50 ×（1 − 抵抗 30%）= 35）：擲 0.0 擲中，怪物同一回合還沒出手、這回合就不出手。擲骰：先攻 0.0 → 兩下各命中、暴擊、傷害 0.5 → 怪物暈眩 0.0
    [Fact]
    public void A_stun_from_the_extra_hit_stops_the_opponent_that_round()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [Echo(new StunEffect(50, Rounds: 1))],
            new ScriptedRandom(0.5, 0.0, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 0.0));

        var monsterAttacks = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).OfType<AttackEvent>()
            .Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.True(Assert.Single(monsterAttacks).Stunned);
        var secondRound = outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 }).TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 3 });
        Assert.Contains(secondRound.OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Monster && !attack.Stunned);
    }

    // 怪物也能追加出手：怪物物理 100 的普通攻擊打中後，記一筆怪物的 FollowUp 技能事件，再打 20。擲骰一律 0.5
    [Fact]
    public void A_monsters_normal_attack_is_followed_too()
    {
        var outcome = WogBattle.Run(Player(), Monster(at: 100), [], null, new ScriptedRandom(0.5), null, monsterSkills: [Echo()]);

        var monsterRound = outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 })
            .SkipWhile(battleEvent => battleEvent is not AttackEvent { Attacker: CombatSide.Monster }).Take(3).ToList();
        Assert.Equal(100, Assert.IsType<AttackEvent>(monsterRound[0]).Damage);
        Assert.Equal((CombatSide.Monster, (SkillTriggerKind?)SkillTriggerKind.FollowUp), (Assert.IsType<SkillEvent>(monsterRound[1]).Caster, ((SkillEvent)monsterRound[1]).TriggerKind));
        Assert.Equal(20, Assert.IsType<AttackEvent>(monsterRound[2]).Damage);
    }

    // 常駐的撐住，每場 uses 次
    private static EquippedSkill Unyielding(int uses = 1) =>
        new(new SkillDefinition("unyielding", "不屈", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new EndureEffect(uses)])]), 1, 2);

    // 規格 skill-effects「One use per battle」：50 HP 的玩家吃 300 → 剩 1 HP，緊接一筆 Endured 技能事件；之後再吃一下就倒下。擲骰一律 0.5（怪物先攻、都打中）
    [Fact]
    public void An_endure_leaves_one_health_point_once_per_battle()
    {
        var outcome = WogBattle.Run(Player(hp: 50), Monster(hp: 100_000, at: 300), [Unyielding()], new ScriptedRandom(0.5));

        var events = outcome.Events.ToList();
        var monsterHits = events.Select((battleEvent, index) => (battleEvent, index)).Where(entry => entry.battleEvent is AttackEvent { Attacker: CombatSide.Monster }).ToList();
        var first = (AttackEvent)monsterHits[0].battleEvent;
        Assert.Equal(1, first.TargetHealthPointsAfter);
        var endured = Assert.IsType<SkillEvent>(events[monsterHits[0].index + 1]);
        Assert.Equal(("unyielding", CombatSide.Player, true, (SkillTriggerKind?)SkillTriggerKind.Endured, first.AtSeconds),
            (endured.SkillId, endured.Caster, endured.Triggered, endured.TriggerKind, endured.AtSeconds));
        Assert.Equal(0, ((AttackEvent)monsterHits[1].battleEvent).TargetHealthPointsAfter);
        Assert.Equal(CombatSide.Monster, outcome.Winner);
    }

    // 怪物的攻擊技能：一筆物理 100%、打 2 下
    private static EquippedSkill MonsterDoubleStrike() =>
        new(new SkillDefinition("double", "雙擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 2, DamageType.Physical, null)],
            }]) { Role = SkillRole.Attack }, 1, 1);

    // 規格 skill-effects「Two hits of one action」：怪物一次出手兩下都會致命，第一下剩 1 HP、第二下倒下
    [Fact]
    public void An_endure_holds_only_the_first_of_two_lethal_hits()
    {
        var outcome = WogBattle.Run(Player(hp: 50), Monster(hp: 100_000, at: 300), [Unyielding()], null, new ScriptedRandom(0.5), null, monsterSkills: [MonsterDoubleStrike()]);

        var monsterHits = outcome.Events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).ToList();
        Assert.Equal([1, 0], monsterHits.Select(attack => attack.TargetHealthPointsAfter));
        Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.Endured);
    }

    // 規格 skill-effects「A new battle starts fresh」：同一招在下一場又能撐住一次
    [Fact]
    public void An_endure_is_counted_again_in_a_new_battle()
    {
        var unyielding = Unyielding();

        var battles = Enumerable.Range(0, 2).Select(_ => WogBattle.Run(Player(hp: 50), Monster(hp: 100_000, at: 300), [unyielding], new ScriptedRandom(0.5))).ToList();

        Assert.All(battles, outcome => Assert.Single(outcome.Events.OfType<SkillEvent>(), skill => skill.TriggerKind == SkillTriggerKind.Endured));
    }

    // 規格 skill-effects「Enduring a lethal blow」：持續傷害也算；撐住的事件接在那一跳持續傷害之後，下一跳倒下。擲骰一律 0.99（出手都落空）
    [Fact]
    public void An_endure_holds_damage_over_time()
    {
        var outcome = WogBattle.Run(Player(hp: 5).WithoutStatusResistance(), Monster(hp: 100_000, at: 30), [Unyielding()], null, new ScriptedRandom(0.99), null, monsterSkills: [MonsterPoison()]);

        var events = outcome.Events.ToList();
        var ticks = events.Select((battleEvent, index) => (battleEvent, index)).Where(entry => entry.battleEvent is SkillEvent { Lasting: true, Caster: CombatSide.Monster }).ToList();
        Assert.Equal([1, 0], ticks.Select(entry => ((SkillEvent)entry.battleEvent).OpponentHealthPointsAfter));
        Assert.Equal(SkillTriggerKind.Endured, Assert.IsType<SkillEvent>(events[ticks[0].index + 1]).TriggerKind);
        Assert.Equal(CombatSide.Monster, outcome.Winner);
    }

    // 規格 skill-effects「Enduring a lethal blow」：技能削減目前 HP 也算（削 100%）
    [Fact]
    public void An_endure_holds_a_cut_of_current_health_points()
    {
        var cut = Sure("cut", SkillRole.Support, 1, new PercentDamageEffect(100, Rounds: 0), cooldown: 10);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [Unyielding()], null, new ScriptedRandom(0.99), null, monsterSkills: [cut]);

        var events = outcome.Events.ToList();
        var index = events.FindIndex(battleEvent => battleEvent is SkillEvent { SkillId: "cut" });
        Assert.Equal(1, ((SkillEvent)events[index]).OpponentHealthPointsAfter);
        Assert.Equal(SkillTriggerKind.Endured, Assert.IsType<SkillEvent>(events[index + 1]).TriggerKind);
    }

    // 普通攻擊命中後、機率 100、消耗 10 SP、冷卻 10 的追加出手：普通攻擊 100%、每消耗 1 SP 傷害 +5%
    private static EquippedSkill PaidEcho() =>
        new(new SkillDefinition("paid-echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [new SkillCost(SkillCostKind.SkillPoints, 10)], [])
            {
                Strikes = [NormalAttackShare with { Percent = 100, Modifiers = [new StrikeModifier(StrikeModifierKind.DamagePerSkillPointSpent, 5, null, null)] }],
            }]) { Role = SkillRole.Support }, 1, 4);

    // 缺陷：有 SP 消耗的追加出手照這次發動算出的消耗量加傷害：普通攻擊 100 打中後追加一下 100 ×（1 + 10 × 5%）= 150。擲骰一律 0.5
    [Fact]
    public void A_follow_up_grows_with_the_skill_points_it_spent()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [PaidEcho()], new ScriptedRandom(0.5));

        var action = FirstPlayerAction(outcome);
        Assert.Equal(10, Assert.IsType<SkillEvent>(action[1]).ManaPointsCost);
        Assert.Equal(150, Assert.IsType<AttackEvent>(action[2]).Damage);
    }

    // 同上，不耗 SP 生效中：不扣 SP，消耗量照算，追加的一下仍是 150
    [Fact]
    public void A_free_follow_up_still_grows_with_the_skill_points_it_would_spend()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [ManaFlow(), PaidEcho()], new ScriptedRandom(0.5));

        var action = FirstPlayerAction(outcome);
        var echo = Assert.IsType<SkillEvent>(action[1]);
        Assert.Equal(("paid-echo", 0), (echo.SkillId, echo.ManaPointsCost));
        Assert.Equal(150, Assert.IsType<AttackEvent>(action[2]).Damage);
    }

    // 機率 100、冷卻 10 的輔助技能：rounds 回合內技能不消耗 SP；costs 是它自己的消耗
    private static EquippedSkill ManaFlow(int rounds = 3, IReadOnlyList<SkillCost>? costs = null) =>
        Sure("flow", SkillRole.Support, 1, new FreeSkillPointsEffect(rounds), cooldown: 10, costs: costs);

    // 機率 100、消耗 8 SP、冷卻 1（隔一回合能再用）、一下物理 100% 的攻擊技能
    private static EquippedSkill CheapStrike() =>
        new(new SkillDefinition("heavy", "重斬", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 1, [new SkillCondition(SkillConditionKind.Chance, 100)], [new SkillCost(SkillCostKind.SkillPoints, 8)], [])
            {
                Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, null)],
            }]) { Role = SkillRole.Attack }, 1, 2);

    // 玩家某招每次發動的（回合, SP 消耗）
    private static List<(int Round, int Cost)> CastCosts(BattleOutcome outcome, string skillId)
    {
        var casts = new List<(int, int)>();
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Player, Triggered: false, Lasting: false } skill && skill.SkillId == skillId)
            {
                casts.Add((round, skill.ManaPointsCost));
            }
        }

        return casts;
    }

    // 規格 skill-effects「Skills cost no SP for three rounds」：第 1 回合發動 3 回合的不耗 SP（它自己照付 10），
    // 攻擊技能第 1、3 回合 0 SP，第 5 回合 8 SP。擲骰一律 0.5
    [Fact]
    public void Skills_cost_no_skill_points_while_free()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000), [ManaFlow(costs: [new SkillCost(SkillCostKind.SkillPoints, 10)]), CheapStrike()], new ScriptedRandom(0.5));

        Assert.Equal([(1, 10)], CastCosts(outcome, "flow").Take(1));
        Assert.Equal([(1, 0), (3, 0), (5, 8)], CastCosts(outcome, "heavy").Take(3));
    }

    // 規格 skill-effects「A share of the current SP still scales the hit」：430 SP、不耗 SP 生效中，消耗目前 10% 的魔力過載不扣 SP，
    // 這一下照算出的 43 乘 1.602：200 → 320（design.md「魔力奔流期間，魔力過載照原本會消耗的量加傷害」）
    [Fact]
    public void A_share_of_the_current_skill_points_still_scales_the_hit_while_free()
    {
        var outcome = WogBattle.Run(Sorcerer(430), Monster(hp: 100_000), [ManaFlow(), Equip(Overload(), 1, slot: 2)], new ScriptedRandom(0.5));

        var overload = outcome.Events.OfType<SkillEvent>().First(skill => skill.SkillId == "overload");
        Assert.Equal((0, 430), (overload.ManaPointsCost, overload.ManaPointsAfter));
        Assert.Equal(320, AttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 規格 skill-effects「Free skill point costs」：SP 不夠時照樣發動；目前值的比例算出 0 時仍不發動
    [Theory]
    [InlineData(5, true)]
    [InlineData(0, false)]
    public void Free_skill_points_pass_the_skill_point_check(int skillPoints, bool overloads)
    {
        var heavy = WogBattle.Run(Player(sp: skillPoints), Monster(hp: 100_000), [ManaFlow(), CheapStrike()], new ScriptedRandom(0.5));
        var overload = WogBattle.Run(Sorcerer(skillPoints), Monster(hp: 100_000), [ManaFlow(), Equip(Overload(), 1, slot: 2)], new ScriptedRandom(0.5));

        Assert.Equal((1, 0), CastCosts(heavy, "heavy").First());
        Assert.Equal(overloads, CastCosts(overload, "overload").Count > 0);
    }

    // 常駐的必定先手
    private static EquippedSkill Initiative(string id = "initiative") =>
        new(new SkillDefinition(id, "先機", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], [new ActsFirstEffect()])]), 1, 3);

    // 每回合誰先出手
    private static List<CombatSide> FirstAttackers(BattleOutcome outcome)
    {
        var firsts = new List<CombatSide>();
        var waiting = false;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent)
            {
                waiting = true;
            }
            else if (waiting && battleEvent is AttackEvent attack)
            {
                firsts.Add(attack.Attacker);
                waiting = false;
            }
        }

        return firsts;
    }

    // 規格 skill-effects「The slower side acts first」：敏捷 10 對 500，只有玩家有必定先手 → 每回合玩家先攻，而且不擲先攻（40 回合少用 40 個亂數）。
    // 擲骰一律 0.99：雙方都落空，打滿 40 回合
    [Fact]
    public void The_slower_side_acts_first_without_a_roll()
    {
        var withEffect = new ScriptedRandom(0.99);
        var without = new ScriptedRandom(0.99);

        var outcome = WogBattle.Run(Player() with { Agility = 10 }, Monster(hp: 100_000) with { Agility = 500 }, [Initiative()], withEffect);
        var baseline = WogBattle.Run(Player() with { Agility = 10 }, Monster(hp: 100_000) with { Agility = 500 }, [], without);

        Assert.Equal(WogBattle.MaxRounds, outcome.Rounds);
        Assert.All(FirstAttackers(outcome), side => Assert.Equal(CombatSide.Player, side));
        Assert.Contains(CombatSide.Monster, FirstAttackers(baseline));
        Assert.Equal(without.Consumed - WogBattle.MaxRounds, withEffect.Consumed);
    }

    // 規格 skill-effects「Both sides have it」：雙方都有必定先手時，先攻照敏捷擲，結果與耗用的亂數和都沒有時相同
    [Fact]
    public void Both_sides_acting_first_roll_as_before()
    {
        var withEffect = new SeededRandom(7);
        var without = new SeededRandom(7);

        var both = WogBattle.Run(Player(), Monster(hp: 3000, at: 60), [Initiative()], null, withEffect, null, monsterSkills: [Initiative("monster-initiative")]);
        var neither = WogBattle.Run(Player(), Monster(hp: 3000, at: 60), [], null, without, null);

        Assert.Equal(neither.Events, both.Events);
        Assert.Equal(without.NextDouble(), withEffect.NextDouble());
    }

    // 只有怪物有必定先手時怪物每回合先攻
    [Fact]
    public void A_monster_acting_first_goes_first()
    {
        var outcome = WogBattle.Run(Player() with { Agility = 500 }, Monster(hp: 100_000) with { Agility = 10 }, [], null, new ScriptedRandom(0.0), null,
            monsterSkills: [Initiative("monster-initiative")]);

        Assert.All(FirstAttackers(outcome), side => Assert.Equal(CombatSide.Monster, side));
    }

    // 常駐的無視護甲（斬鐵）；裝在被動欄
    private static EquippedSkill ArmorPiercing(params ArmorIgnoreEffect[] effects) =>
        new(new SkillDefinition("armor-piercing", "斬鐵", SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, 4);

    private static readonly ArmorIgnoreEffect TwoPercentLayers = new(2) { Stacking = new EffectStacking(EffectStackingTrigger.AttackHit, Maximum: 5) };

    // 規格 skill-effects「A share of the armor is ignored」「Adds to the strike adjustment」：常駐無視 25%、對手物理護甲 80 →
    // 普通攻擊照護甲 60 算；出手帶 IgnoreArmor 30 時合計 55%，照護甲 36 算。擲骰：先攻 → （發動）→ 命中、暴擊、傷害
    [Theory]
    [InlineData(false, 60)]
    [InlineData(true, 36)]
    public void Armor_ignore_reduces_the_defender_armor(bool strikeIgnoresArmor, int armor)
    {
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)
            { Modifiers = [new StrikeModifier(StrikeModifierKind.IgnoreArmor, 30, Amount: null, Chance: null)] };
        double[] activation = strikeIgnoresArmor ? [0.0] : [];
        var random = new ScriptedRandom(0.99, [0.0, .. activation, 0.0, 0.5, 0.0]);
        EquippedSkill[] skills = strikeIgnoresArmor ? [StrikeSkill(strike), ArmorPiercing(new ArmorIgnoreEffect(25))] : [ArmorPiercing(new ArmorIgnoreEffect(25))];

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 80 }, skills, random);

        Assert.Equal(CombatFormulas.Mitigate(100, armor, 0), FirstRoundAttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 兩者相加最多 100：無視 80 加上出手的 IgnoreArmor 30 → 護甲 0
    [Fact]
    public void Armor_ignore_and_the_strike_adjustment_add_up_to_at_most_all_the_armor()
    {
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)
            { Modifiers = [new StrikeModifier(StrikeModifierKind.IgnoreArmor, 30, Amount: null, Chance: null)] };
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0]);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 80 }, [StrikeSkill(strike), ArmorPiercing(new ArmorIgnoreEffect(80))], random);

        Assert.Equal(CombatFormulas.Mitigate(100, 0, 0), FirstRoundAttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 真實傷害本來就不過護甲，無視護甲不改變它
    [Fact]
    public void Armor_ignore_leaves_true_damage_alone()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0]);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 80 }, [StrikeSkill(TrueHit), ArmorPiercing(new ArmorIgnoreEffect(25))], random);

        Assert.Equal(200, FirstRoundAttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 無視 2% 累加、最多 5 層，護甲 100 的對手吃一筆出手，lands 是每一下中或不中；回傳打出的每一下傷害（落空是 0）
    private static List<int> LayeredHits(bool[] lands)
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. lands.SelectMany(land => land ? new[] { 0.0, 0.5, 0.0 } : [0.99])]);
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, lands.Length, DamageType.Physical, JudgedAs: null);
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 100 }, [StrikeSkill(strike), ArmorPiercing(TwoPercentLayers)], random);
        return FirstRoundAttacksBy(outcome, CombatSide.Player).Select(hit => hit.Damage).ToList();
    }

    // 規格 skill-effects「Layers」的例表：這一下之前打中幾下 → 這一下無視幾 %（這一下自己不吃新的一層）
    [Theory]
    [InlineData(0, 0)]
    [InlineData(1, 2)]
    [InlineData(5, 10)]
    [InlineData(8, 10)]
    public void Armor_ignore_layers_grow_with_the_landed_hits(int landedBefore, int ignored)
    {
        var hits = LayeredHits(Enumerable.Repeat(true, landedBefore + 1).ToArray());

        Assert.Equal(CombatFormulas.Mitigate(100, 100 - ignored, 0), hits[^1]);
    }

    // 落空不加層：中、落空、中 → 第三下之前只打中 1 下，無視 2%
    [Fact]
    public void A_missed_hit_adds_no_layer()
    {
        var hits = LayeredHits([true, false, true]);

        Assert.Equal([CombatFormulas.Mitigate(100, 100, 0), 0, CombatFormulas.Mitigate(100, 98, 0)], hits);
    }

    // 每場重來：上一場累到的層數不帶進下一場
    [Fact]
    public void Armor_ignore_layers_start_again_in_every_battle()
    {
        var piercing = ArmorPiercing(TwoPercentLayers);
        WogBattle.Run(Player(), Monster(hp: 500) with { PhysicalArmor = 100 }, [piercing], new ScriptedRandom(0.0));

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000) with { PhysicalArmor = 100 }, [piercing], new ScriptedRandom(0.99, [0.0, 0.0, 0.5, 0.0]));

        Assert.Equal(CombatFormulas.Mitigate(100, 100, 0), FirstRoundAttacksBy(outcome, CombatSide.Player)[0].Damage);
    }

    // 劍意：常駐、普通攻擊命中時攻擊技能冷卻 -amount；裝在被動欄
    private static EquippedSkill SwordIntent(int amount = 1) =>
        new(new SkillDefinition("sword-intent", "劍意", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ReduceCooldownEffect(SkillRole.Attack, amount) { Trigger = SkillEffectTrigger.NormalAttackHit }])]), 1, 5);

    // 玩家的技能觸發（triggered 的技能事件）各在第幾回合
    private static List<int> TriggeredRounds(BattleOutcome outcome, string skillId)
    {
        var round = 0;
        var rounds = new List<int>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Player, Triggered: true } skill && skill.SkillId == skillId)
            {
                rounds.Add(round);
            }
        }

        return rounds;
    }

    // 規格 skill-effects「Only the named role」：攻擊、輔助技能都冷卻 3，第 1 回合都發動；之後每回合普通攻擊打中，攻擊技能的冷卻多扣 1 →
    // 第 4 回合就能再發動，輔助技能照常第 5 回合。擲骰一律 0.0（玩家先攻、每下都中）
    [Fact]
    public void Reduce_cooldown_only_shortens_the_named_role()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10),
            [Sure("strike", SkillRole.Attack, 1, PowerUp, cooldown: 3), Sure("focus", SkillRole.Support, 2, PowerUp, cooldown: 3), SwordIntent()], new ScriptedRandom(0.0));

        Assert.Equal([1, 4, 7], RoundsUsed(outcome, "strike").Take(3));
        Assert.Equal([1, 5, 9], RoundsUsed(outcome, "focus").Take(3));
    }

    // 規格 skill-effects「What does not count」：第 1 回合是攻擊技能的出手、不算；之後每回合普通攻擊打中算一次，
    // 跟著的追加出手（迴響）打中不算。每次生效記一筆 triggered 的技能事件
    [Fact]
    public void Reduce_cooldown_counts_only_landed_normal_attacks()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [StrikeSkill(LightHits), Echo(), SwordIntent()], new ScriptedRandom(0.0));

        Assert.Equal([2, 3, 4], TriggeredRounds(outcome, "sword-intent").TakeWhile(round => round <= 4));
    }

    // 規格 skill-effects「Silenced caster」：怪物第 1 回合開頭就封鎖玩家 3 回合（第 1～3 回合），這幾回合普通攻擊打中也不減冷卻、不記事件。
    // 冷卻 3 的攻擊技能第 4 回合才發動，之後第 5、6 回合的普通攻擊各減 1 → 第 7 回合再發動（不減是第 8 回合）
    [Fact]
    public void Silenced_caster_does_not_reduce_cooldowns()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [Sure("strike", SkillRole.Attack, 1, PowerUp, cooldown: 3), SwordIntent()],
            null, new ScriptedRandom(0.0), null, monsterSkills: [MonsterOnce("silence", new SilenceEffect(100, Rounds: 3))]);

        Assert.Equal([5, 6], TriggeredRounds(outcome, "sword-intent").Take(2));
        Assert.Equal([4, 7], RoundsUsed(outcome, "strike").Take(2));
    }

    // 普通攻擊落空不算（擲骰一律 0.99：雙方都落空）
    [Fact]
    public void Reduce_cooldown_ignores_missed_normal_attacks()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [SwordIntent()], new ScriptedRandom(0.99));

        Assert.Empty(TriggeredRounds(outcome, "sword-intent"));
    }

    // 物理魔法兩面的普通攻擊算一次
    [Fact]
    public void A_two_sided_normal_attack_reduces_cooldown_once()
    {
        var outcome = WogBattle.Run(PhysicalCasterWithMagic() with { NormalAttack = EndlessBattle.Domain.Content.NormalAttack.Both }, Monster(hp: 100_000, at: 10),
            [SwordIntent()], new ScriptedRandom(0.0));

        Assert.Equal([1, 2, 3], TriggeredRounds(outcome, "sword-intent").TakeWhile(round => round <= 3));
    }

    // 規格 skill-effects「Not below zero」：一次減 5，冷卻 3 的攻擊技能第 2 回合就清空，第 3 回合再發動，之後也不會變成負的冷卻
    [Fact]
    public void Reduce_cooldown_stops_at_zero()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [Sure("strike", SkillRole.Attack, 1, PowerUp, cooldown: 3), SwordIntent(amount: 5)],
            new ScriptedRandom(0.0));

        Assert.Equal([1, 3, 5], RoundsUsed(outcome, "strike").Take(3));
    }

    // 戰吼：機率 100、沒有冷卻的輔助技能，自己物理傷害 +100%、4 回合，攻擊技能命中時 +1 回合、最多 +2
    private static EquippedSkill Roar() =>
        Sure("roar", SkillRole.Support, 2, new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 100, null, null, Rounds: 4)
            { Extension = new EffectExtension(EffectExtensionTrigger.AttackSkillHit, Rounds: 1, Maximum: 2) });

    // 玩家每一回合第一下攻擊的傷害（第 1 回合起）
    private static List<int> FirstPlayerDamageByRound(BattleOutcome outcome)
    {
        var round = 0;
        var damages = new List<int>();
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is AttackEvent { Attacker: CombatSide.Player } attack && damages.Count < round)
            {
                damages.Add(attack.Damage);
            }
        }

        return damages;
    }

    // 規格 skill-effects「Extended up to the maximum」：第 1 回合戰吼發動後，5 下的攻擊技能打中 landed 下 → 戰吼多持續 added 回合，
    // 持續期間不能再發動，所以下一次在第 5 + added 回合；延長的最後一回合普通攻擊仍吃到加成。
    // 擲骰：先攻 → 戰吼 → 攻擊技能 → 每下命中、暴擊、傷害（落空 0.99）；之後一律 0.0
    [Theory]
    [InlineData(0, 0)]
    [InlineData(1, 1)]
    [InlineData(2, 2)]
    [InlineData(5, 2)]
    public void Attack_skill_hits_extend_a_lasting_effect(int landed, int added)
    {
        var hits = Enumerable.Range(0, 5).SelectMany(hit => hit < landed ? new[] { 0.0, 0.5, 0.0 } : [0.99]);
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 5, DamageType.Physical, JudgedAs: null);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [StrikesSkill([strike]), Roar()], new ScriptedRandom(0.0, [0.0, 0.0, 0.0, .. hits]));

        Assert.Equal([1, 5 + added], RoundsUsed(outcome, "roar").Take(2));
        var damages = FirstPlayerDamageByRound(outcome);
        Assert.Equal(damages[1], damages[3 + added]);
    }

    // 同一招兩個效果都有延長設定：4 回合的物理傷害與物理護甲都多 2 回合，第 6 回合都還在、第 7 回合都結束
    [Fact]
    public void Attack_skill_hits_extend_every_extendable_effect_of_a_skill()
    {
        static StatChangeEffect Extended(SkillStat stat, double? percent, int? amount) => new(SkillTarget.Caster, stat, percent, amount, null, Rounds: 4)
            { Extension = new EffectExtension(EffectExtensionTrigger.AttackSkillHit, Rounds: 1, Maximum: 2) };
        var roar = new EquippedSkill(new SkillDefinition("roar", "戰吼", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [Extended(SkillStat.PhysicalDamage, 100, null), Extended(SkillStat.PhysicalArmor, null, 100)])]) { Role = SkillRole.Support }, 1, 2);
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 5, DamageType.Physical, JudgedAs: null);

        var outcome = WogBattle.Run(Player(hp: 100_000, hpMax: 100_000), Monster(hp: 100_000, at: 100), [StrikesSkill([strike]), roar], new ScriptedRandom(0.0));

        var dealt = FirstPlayerDamageByRound(outcome);
        var taken = AttacksBy(outcome, CombatSide.Monster).Select(attack => attack.Damage).ToList();
        Assert.Equal((dealt[1], taken[1]), (dealt[5], taken[5]));
        Assert.True(dealt[6] < dealt[5]);
        Assert.True(taken[6] > taken[5]);
    }

    // 規格 skill-effects「A normal attack does not extend」：普通攻擊與追加出手打中都不延長
    [Fact]
    public void Normal_attacks_and_follow_ups_do_not_extend()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [Roar(), Echo()], new ScriptedRandom(0.0));

        Assert.Equal([1, 5], RoundsUsed(outcome, "roar").Take(2));
    }

    // 怪物的技能在哪幾回合發動（觸發的技能事件不算）
    private static IEnumerable<int> MonsterRoundsUsed(BattleOutcome outcome, string skillId)
    {
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Caster: CombatSide.Monster, Triggered: false } skill && skill.SkillId == skillId)
            {
                yield return round;
            }
        }
    }

    // 規格 skill-effects「A monster ignores armor」：怪物常駐無視 25%、玩家物理護甲 80 → 怪物的一下和打護甲 60 的玩家一樣。
    // 常駐不擲骰，所以同一串擲骰下兩場的每一下對得上
    [Fact]
    public void A_monster_ignores_armor()
    {
        var random = () => new ScriptedRandom(0.5);
        var monster = Monster(hp: 100_000, at: 100);

        var ignoring = AttacksBy(WogBattle.Run(Player() with { PhysicalArmor = 80 }, monster, [], null, random(), null, monsterSkills: [ArmorPiercing(new ArmorIgnoreEffect(25))]), CombatSide.Monster)[0].Damage;

        Assert.NotEqual(0, ignoring);
        Assert.Equal(AttacksBy(WogBattle.Run(Player() with { PhysicalArmor = 60 }, monster, [], random()), CombatSide.Monster)[0].Damage, ignoring);
        Assert.NotEqual(AttacksBy(WogBattle.Run(Player() with { PhysicalArmor = 80 }, monster, [], random()), CombatSide.Monster)[0].Damage, ignoring);
    }

    // 怪物的累加：第 k 下（從 0 起）和打護甲 100 − 2k 的玩家一樣
    [Fact]
    public void A_monster_stacks_armor_ignore()
    {
        var random = () => new ScriptedRandom(0.5);
        var monster = Monster(hp: 100_000, at: 300);

        var hits = AttacksBy(WogBattle.Run(Player(hp: 100_000, hpMax: 100_000) with { PhysicalArmor = 100 }, monster, [], null, random(), null, monsterSkills: [ArmorPiercing(TwoPercentLayers)]), CombatSide.Monster);

        foreach (var hit in Enumerable.Range(0, 3))
        {
            var reference = AttacksBy(WogBattle.Run(Player(hp: 100_000, hpMax: 100_000) with { PhysicalArmor = 100 - 2 * hit }, monster, [], random()), CombatSide.Monster);
            Assert.NotEqual(0, hits[hit].Damage);
            Assert.Equal(reference[hit].Damage, hits[hit].Damage);
        }
    }

    // 怪物的劍意：同玩家，冷卻 3 的攻擊技能第 4 回合就能再發動，每次生效記一筆怪物的觸發事件
    [Fact]
    public void A_monster_reduces_cooldowns_on_normal_attack_hits()
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [], null, new ScriptedRandom(0.0), null,
            monsterSkills: [Sure("monster-strike", SkillRole.Attack, 1, PowerUp, cooldown: 3), SwordIntent()]);

        Assert.Equal([1, 4, 7], MonsterRoundsUsed(outcome, "monster-strike").Take(3));
        Assert.Contains(outcome.Events, battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, Triggered: true, SkillId: "sword-intent" });
    }

    // 怪物的延長：5 下全中 → 戰吼多持續 2 回合，第 7 回合才再發動
    [Fact]
    public void A_monster_extends_a_lasting_effect()
    {
        var strike = new SkillStrike(StrikeSource.PhysicalDamage, 100, 5, DamageType.Physical, JudgedAs: null);

        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [], null, new ScriptedRandom(0.0), null, monsterSkills: [StrikesSkill([strike]), Roar()]);

        Assert.Equal([1, 7], MonsterRoundsUsed(outcome, "roar").Take(2));
    }

    // 怪物的出手等前面全部命中：一律 0.0 時三筆都打，一律 0.99（都落空）時第三筆略過
    [Theory]
    [InlineData(0.0, 3)]
    [InlineData(0.99, 2)]
    public void A_monster_strike_entry_waits_for_the_earlier_hits(double roll, int thrown)
    {
        var outcome = WogBattle.Run(Player(), Monster(hp: 100_000, at: 10), [], null, new ScriptedRandom(roll), null,
            monsterSkills: [StrikesSkill([HitsWithOnHit(1), HitsWithOnHit(1), WaitingHit(75)])]);

        Assert.Equal(thrown, FirstRoundAttacksBy(outcome, CombatSide.Monster).Count);
    }
}
