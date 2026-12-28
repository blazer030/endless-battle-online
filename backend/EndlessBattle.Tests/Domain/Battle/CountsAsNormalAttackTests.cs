using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-strikes「A strike entry can count as a normal attack」。
// 擲骰同 StrikeWhenCriticalTests：先攻（0.0 主角先）→ 發動 → 每下物理命中（0.0 中、0.99 落空）→ 暴擊（暴擊率 20%：0.5 沒暴擊）→ 傷害；
// 用完之後一律 0.99，主角與怪物都落空
public class CountsAsNormalAttackTests
{
    private static readonly double[] Plain = [0.0, 0.5, 0.0];
    private static readonly double[] Miss = [0.99];

    private static CombatantState Player() =>
        new(1000, 1000, 100, MaxManaPoints: 100, PhysicalDamage: Damage.Fixed(100), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, 100, 20);

    private static CombatantState Monster(int hp = 100_000) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(0), Damage.Part(0), PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    private static SkillStrike Physical(double percent, int hits, bool countsAsNormalAttack = true) =>
        new(StrikeSource.PhysicalDamage, percent, hits, DamageType.Physical, JudgedAs: null) { CountsAsNormalAttack = countsAsNormalAttack };

    // 機率 100、冷卻 10 的攻擊技能
    private static EquippedSkill StrikesSkill(IReadOnlyList<SkillStrike> strikes, params SkillEffect[] effects) =>
        new(new SkillDefinition("meteor-fist", "流星拳", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], effects) { Strikes = strikes }])
            { Role = SkillRole.Attack }, 1, 1);

    // 普通攻擊命中後追加出手的常駐輔助技能：一筆來源普通攻擊 20%
    private static EquippedSkill Echo() =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.NormalAttack, 20, 1, DamageType: null, JudgedAs: null)] }])
            { Role = SkillRole.Support }, 1, 2);

    // 第 1 回合主角發動技能之後、怪物出手之前的事件
    private static List<BattleEvent> AfterCast(BattleOutcome outcome) =>
        [.. outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 })
            .SkipWhile(battleEvent => battleEvent is not SkillEvent { SkillId: "meteor-fist", Triggered: false }).Skip(1)
            .TakeWhile(battleEvent => battleEvent is not AttackEvent { Attacker: CombatSide.Monster })];

    private static string Shape(BattleEvent battleEvent) => battleEvent switch
    {
        AttackEvent attack => $"attack {attack.Damage}",
        SkillEvent skill => $"{skill.SkillId} {skill.TriggerKind}",
        _ => battleEvent.GetType().Name,
    };

    // 規格「Each hit that lands is followed」：一筆 3 下 50% 帶標記，全中 → 三組「攻擊 50、FollowUp、攻擊 20」
    [Fact]
    public void CountsAsNormalAttack_EachLandedHitIsFollowed()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. Plain, .. Plain, .. Plain, .. Plain, .. Plain, .. Plain]);

        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(50, 3)]), Echo()], random);

        string[] triple = ["attack 50", "echo FollowUp", "attack 20"];
        Assert.Equal([.. triple, .. triple, .. triple], AfterCast(outcome).Select(Shape));
    }

    // 規格「A hit that misses is not followed」：第二下落空 → 追擊只在第一、三下之後；落空那一下之後沒有擲追擊的骰（後面的骰子照原本的順序對上）
    [Fact]
    public void A_hit_that_misses_is_not_followed()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. Plain, .. Plain, .. Miss, .. Plain, .. Plain]);

        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(50, 3)]), Echo()], random);

        Assert.Equal(["attack 50", "echo FollowUp", "attack 20", "attack 0", "attack 50", "echo FollowUp", "attack 20"], AfterCast(outcome).Select(Shape));
    }

    // 規格「Only the flagged entry counts」：兩筆各 1 下，只有第二筆帶標記 → 追擊只在第二下之後
    [Fact]
    public void Only_the_flagged_entry_counts()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. Plain, .. Plain, .. Plain]);

        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(50, 1, countsAsNormalAttack: false), Physical(50, 1)]), Echo()], random);

        Assert.Equal(["attack 50", "attack 50", "echo FollowUp", "attack 20"], AfterCast(outcome).Select(Shape));
    }

    // 普通攻擊命中時攻擊技能的剩餘冷卻減 1 的常駐技能（劍意）
    private static EquippedSkill SwordIntent() =>
        new(new SkillDefinition("intent", "劍意", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new ReduceCooldownEffect(SkillRole.Attack, 1) { Trigger = SkillEffectTrigger.NormalAttackHit }])]), 1, 3);

    // 規格「The follow-up hit starts nothing more」：帶標記的一下命中 → 先劍意、再追擊；追擊那一下命中不再追擊、也不觸發劍意
    [Fact]
    public void The_follow_up_hit_starts_nothing_more()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. Plain, .. Plain]);

        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(50, 1)]), Echo(), SwordIntent()], random);

        Assert.Equal(["attack 50", "intent ", "echo FollowUp", "attack 20"], AfterCast(outcome).Select(Shape));
    }

    // 規格「The follow-up hits do not count for the skill's own conditions」：第一筆 2 下帶標記、第二筆等前面全部命中；
    // 兩下之間的追擊落空 → 第二筆照打
    [Fact]
    public void The_follow_up_hits_do_not_count_for_the_skills_own_conditions()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. Plain, .. Miss, .. Plain, .. Plain, .. Plain]);
        var waiting = Physical(150, 1, countsAsNormalAttack: false) with { When = StrikeWhen.AllPreviousStrikesHit };

        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(50, 2), waiting]), Echo()], random);

        Assert.Equal(["attack 50", "echo FollowUp", "attack 0", "attack 50", "echo FollowUp", "attack 20", "attack 150"], AfterCast(outcome).Select(Shape));
    }

    // 規格「The follow-up hits do not count for a wait on criticals either」：第一筆 2 下帶標記都暴擊（50 × 150% = 75）、
    // 第二筆等前面全部暴擊；兩下之間的追擊命中但沒暴擊 → 第二筆照打。暴擊的一下擲命中、暴擊、傷害
    [Fact]
    public void The_follow_up_hits_do_not_count_for_a_wait_on_criticals_either()
    {
        double[] critical = [0.0, 0.0, 0.0];
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. critical, .. Plain, .. critical, .. Plain, .. Plain]);
        var waiting = Physical(150, 1, countsAsNormalAttack: false) with { When = StrikeWhen.AllPreviousStrikesCritical };

        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(50, 2), waiting]), Echo()], random);

        Assert.Equal(["attack 75", "echo FollowUp", "attack 20", "attack 75", "echo FollowUp", "attack 20", "attack 150"], AfterCast(outcome).Select(Shape));
    }

    // 規格「A follow-up that fells the defender does not end the action」：5 下帶標記，第二下之後的追擊打倒怪物（50 + 20 + 50 + 20 = 140）→ 第三～五下照打、照追擊
    [Fact]
    public void A_follow_up_that_fells_the_defender_does_not_end_the_action()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. Enumerable.Repeat(Plain, 10).SelectMany(rolls => rolls)]);

        var outcome = WogBattle.Run(Player(), Monster(hp: 140), [StrikesSkill([Physical(50, 5)]), Echo()], random);

        Assert.Equal([.. Enumerable.Repeat(new[] { "attack 50", "echo FollowUp", "attack 20" }, 5).SelectMany(shapes => shapes), "DefeatEvent"], AfterCast(outcome).Select(Shape));
        Assert.Equal(CombatSide.Player, outcome.Winner);
    }

    // 命中值 1000 的主角、迴避 1000 的怪物：命中率 70%；命中值降到 700 時是 70 − 20 ×（1000 ÷ 700 − 1）≈ 61.4%。雙方暴擊值 0（不暴擊）
    private static CombatantState Accurate() => Player() with
    {
        EntryRatings = new(Hit: 1000, Evasion: 100, PhysicalCritical: 0, MagicCritical: 0, PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100),
    };

    private static CombatantState Evasive() => Monster() with
    {
        EntryRatings = new(Hit: 0, Evasion: 1000, PhysicalCritical: 0, MagicCritical: 0, PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100),
    };

    // 規格「The follow-up is thrown under the skill's own effects」：攻擊技能讓自己的命中值 −30%（只算這次出手）→ 中途的追擊也用 700 判定：
    // 擲 0.65 在 70% 會中、在 61.4% 落空
    [Fact]
    public void The_follow_up_is_thrown_under_the_skills_own_effects()
    {
        var hitDown = new StatChangeEffect(SkillTarget.Caster, SkillStat.HitRating, Percent: -30, Amount: null, Scaling: null, Rounds: 1);
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0, 0.65]);

        var outcome = WogBattle.Run(Accurate(), Evasive(), [StrikesSkill([Physical(50, 1)], hitDown), Echo()], random);

        Assert.Equal(["attack 50", "echo FollowUp", "attack 0"], AfterCast(outcome).Select(Shape));
    }

    // 同上，沒有 −30% 時同一串骰子追擊會中（確認 0.65 落在兩個命中率之間）
    [Fact]
    public void The_same_follow_up_roll_lands_without_the_skills_own_effects()
    {
        var random = new ScriptedRandom(0.99, [0.0, 0.0, 0.0, 0.5, 0.0, 0.65]);

        var outcome = WogBattle.Run(Accurate(), Evasive(), [StrikesSkill([Physical(50, 1)]), Echo()], random);

        Assert.Equal(["attack 50", "echo FollowUp", "attack 20"], AfterCast(outcome).Select(Shape));
    }

    // 戰吼：機率 100、沒有冷卻的輔助技能，自己物理傷害 +100%、4 回合，攻擊技能命中時 +1 回合、最多 +2
    private static EquippedSkill Roar() =>
        new(new SkillDefinition("roar", "戰吼", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [],
                [new StatChangeEffect(SkillTarget.Caster, SkillStat.PhysicalDamage, 100, null, null, Rounds: 4) { Extension = new EffectExtension(EffectExtensionTrigger.AttackSkillHit, Rounds: 1, Maximum: 2) }])]), 1, 2);

    private static IEnumerable<int> RoundsUsed(BattleOutcome outcome, string skillId)
    {
        var round = 0;
        foreach (var battleEvent in outcome.Events)
        {
            if (battleEvent is RoundEvent roundEvent)
            {
                round = roundEvent.Round;
            }
            else if (battleEvent is SkillEvent { Triggered: false } skill && skill.SkillId == skillId)
            {
                yield return round;
            }
        }
    }

    // 規格「It is still a hit of an attack skill」：帶標記的一下命中照樣延長戰吼 1 回合 → 下一次在第 6 回合（沒延長是第 5 回合）。
    // 擲骰：先攻 → 戰吼 → 攻擊技能 → 一下命中；之後一律 0.0
    [Fact]
    public void A_flagged_hit_still_extends_like_an_attack_skill_hit()
    {
        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(50, 1)]), Roar()], new ScriptedRandom(0.0, [0.0, 0.0, 0.0, .. Plain]));

        Assert.Equal([1, 6], RoundsUsed(outcome, "roar").Take(2));
    }

    // 規格「The number of hits stays the entry's (provisional)」：普通攻擊連打 3 下生效中，一筆 2 下帶標記 → 打 2 下
    [Fact]
    public void The_number_of_hits_stays_the_entrys()
    {
        var multiHit = new EquippedSkill(new SkillDefinition("combo", "連擊", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new MultiHitEffect(SkillAttackKind.Physical, 3, Rounds: 0)])]), 1, 2);
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. Plain, .. Plain]);

        var outcome = WogBattle.Run(Player(), Monster(), [StrikesSkill([Physical(50, 2)]), multiHit], random);

        Assert.Equal(["attack 50", "attack 50"], AfterCast(outcome).Select(Shape));
    }

    // 冷卻 5 的攻擊技能：一筆 5 下 50% 帶標記
    private static EquippedSkill FiveHitFist() =>
        new(new SkillDefinition("meteor-fist", "流星拳", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 5, [new SkillCondition(SkillConditionKind.Chance, 100)], [], []) { Strikes = [Physical(50, 5)] }])
            { Role = SkillRole.Attack }, 1, 1);

    // 規格 skill-effects「Hits that count as normal attacks」：劍意（攻擊 1）＋ 冷卻 5、一筆 5 下帶標記，第 1 回合發動：
    // 中幾下就有幾筆劍意的觸發事件，冷卻減幾回合。擲骰：先攻 → 發動 → 五下（命中三骰、落空一骰）；之後一律 0.99（普通攻擊都落空，機率 100 的技能照樣發動）
    [Theory]
    [InlineData(0, 0, 7)]
    [InlineData(3, 3, 4)]
    [InlineData(5, 5, 2)]
    public void CountsAsNormalAttack_EachLandedHitReducesCooldown(int landed, int events, int again)
    {
        var hits = Enumerable.Range(0, 5).SelectMany(hit => hit < landed ? Plain : Miss);
        var random = new ScriptedRandom(0.99, [0.0, 0.0, .. hits]);

        var outcome = WogBattle.Run(Player(), Monster(), [FiveHitFist(), SwordIntent()], random);

        Assert.Equal(events, AfterCast(outcome).Count(battleEvent => battleEvent is SkillEvent { SkillId: "intent", Triggered: true }));
        Assert.Equal([1, again], RoundsUsed(outcome, "meteor-fist").Take(2));
    }

    // 怪物與寵物的戰鬥值：迴避 0（打它的物理一定中）、暴擊值 0（不暴擊）
    private static readonly BattleRatings Steady = new(Hit: 100, Evasion: 0, PhysicalCritical: 0, MagicCritical: 0,
        PhysicalCriticalResistance: 100, MagicCriticalResistance: 100, MagicResistance: 100, StatusResistance: 100);

    // 怪物：物理 physical、魔法 magic
    private static CombatantState Beast(int physical, int magic = 0, int hp = 100_000) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(physical), magic > 0 ? Damage.Fixed(magic) : null, PhysicalArmor: 0, MagicArmor: 0,
            Agility: 20, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10) { EntryRatings = Steady };

    // 一筆 hits 下、100% 物理傷害帶標記、機率 100、冷卻 10 的攻擊技能（怪物與寵物用）
    private static EquippedSkill FlaggedAttack(int hits) => StrikesSkill([Physical(100, hits)]);

    private static BattlePet Pet(int hp, int physical, params EquippedSkill[] skills) =>
        new("小白", new CombatantState(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(physical), null, 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: physical, Intelligence: 10)
            { EntryRatings = Steady }, skills, EntryPercent: 100);

    private static List<BattleEvent> FirstRound(BattleOutcome outcome) => [.. outcome.Events.TakeWhile(battleEvent => battleEvent is not RoundEvent { Round: 2 })];

    // 規格「A monster's flagged hits are followed」：怪物一筆 2 下帶標記，兩下都打中站著的主角 → 怪物兩筆 FollowUp。擲骰一律 0.5：命中、不暴擊
    [Fact]
    public void A_monsters_flagged_hits_are_followed()
    {
        var outcome = WogBattle.Run(Player(), Beast(100), [], null, new ScriptedRandom(0.5), null, monsterSkills: [FlaggedAttack(2), Echo()]);

        Assert.Equal(2, FirstRound(outcome).Count(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, TriggerKind: SkillTriggerKind.FollowUp }));
    }

    // 規格「A pet's flagged hits count for the pet only」：寵物帶標記的一下打中，主人的迴響不試——
    // 第 1 回合主人的 FollowUp 只有主人自己普通攻擊之後那一筆。擲骰一律 0.5
    [Fact]
    public void A_pets_flagged_hits_count_for_the_pet_only()
    {
        var outcome = WogBattle.Run(Player(), Beast(0), [Echo()], null, new ScriptedRandom(0.5), Pet(228, 15, FlaggedAttack(2)));

        var round = FirstRound(outcome);
        Assert.Equal(2, round.Count(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet, Damage: > 0 }));
        Assert.Single(round, battleEvent => battleEvent is SkillEvent { SkillId: "echo" });
    }

    // 規格「A monster's follow-up that fells the pet does not end the action」：怪物這回合打寵物（24 HP），一筆 3 下 20 帶標記；
    // 第一下 20、追擊 4 打倒寵物 → 第二、三下（各自也有追擊）照打寵物，最後才記寵物倒下。擲骰一律 0.5
    [Fact]
    public void A_monsters_follow_up_that_fells_the_pet_does_not_end_the_action()
    {
        var outcome = WogBattle.Run(Player(), Beast(20), [], null, new ScriptedRandom(0.5), Pet(24, 0), monsterSkills: [FlaggedAttack(3), Echo()]);

        var round = FirstRound(outcome);
        var monsterHits = round.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster).Select(attack => (attack.Target, attack.Damage)).ToList();
        Assert.Equal([(CombatSide.Pet, 20), (CombatSide.Pet, 4), (CombatSide.Pet, 20), (CombatSide.Pet, 4), (CombatSide.Pet, 20), (CombatSide.Pet, 4)], monsterHits);
        var defeat = round.FindIndex(battleEvent => battleEvent is PetDefeatEvent);
        Assert.True(defeat > round.FindLastIndex(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Monster }));
    }

    // 怪物身上整場生效的反射 100%
    private static EquippedSkill MonsterReflect() =>
        new(new SkillDefinition("thorns", "荊棘", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ReflectEffect(100, Rounds: 40)])]), 1, 2);

    // 規格「An attacker felled in its follow-up throws nothing more」：寵物（110 HP、物理 100）一筆 3 下帶標記、帶迴響，怪物反射 100%：
    // 第一下 100 反射 100（剩 10）、追擊 20 反射 20 打倒寵物 → 第二、三下不打也不擲骰：和只有 1 下的同一招，整場的事件數與用掉的亂數都相同。擲骰一律 0.5
    [Fact]
    public void An_attacker_felled_in_its_follow_up_throws_nothing_more()
    {
        var threeHits = new ScriptedRandom(0.5);
        var oneHit = new ScriptedRandom(0.5);

        var outcome = WogBattle.Run(Player(), Beast(0), [], null, threeHits, Pet(110, 100, FlaggedAttack(3), Echo()), monsterSkills: [MonsterReflect()]);
        var baseline = WogBattle.Run(Player(), Beast(0), [], null, oneHit, Pet(110, 100, FlaggedAttack(1), Echo()), monsterSkills: [MonsterReflect()]);

        Assert.Equal(2, FirstRound(outcome).Count(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet }));
        Assert.Contains(FirstRound(outcome), battleEvent => battleEvent is PetDefeatEvent);
        Assert.Equal((baseline.Events.Count, oneHit.Consumed), (outcome.Events.Count, threeHits.Consumed));
    }

    // 規格「A monster's follow-up uses the side that landed」：怪物物理 100、魔法 200（普通攻擊要擲面：0.5 會選到魔法），
    // 帶標記的一下打物理 → 追擊只有一份物理，沒有擲選面的骰。擲骰一律 0.5
    [Fact]
    public void A_monsters_follow_up_uses_the_side_that_landed()
    {
        var outcome = WogBattle.Run(Player(), Beast(100, magic: 200), [], null, new ScriptedRandom(0.5), null, monsterSkills: [FlaggedAttack(1), Echo()]);

        var round = FirstRound(outcome);
        var followUp = round.FindIndex(battleEvent => battleEvent is SkillEvent { Caster: CombatSide.Monster, TriggerKind: SkillTriggerKind.FollowUp });
        var extra = Assert.IsType<AttackEvent>(round[followUp + 1]);
        Assert.Equal(AttackKind.Physical, Assert.Single(extra.Parts).Kind);
    }

    // 設計「給主對話」最後一點：普通攻擊連打 3 下的寵物（110 HP、物理 100）帶迴響，第一下之後追擊的反射打倒牠 → 剩下兩下不打。
    // 和不連打的同一隻寵物，整場的事件數與用掉的亂數都相同。擲骰一律 0.5
    [Fact]
    public void A_multi_hit_pet_felled_in_its_follow_up_throws_nothing_more()
    {
        var combo = new EquippedSkill(new SkillDefinition("combo", "連擊", SkillType.Passive, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [], [], [new MultiHitEffect(SkillAttackKind.Physical, 3, Rounds: 0)])]), 1, 1);
        var threeHits = new ScriptedRandom(0.5);
        var oneHit = new ScriptedRandom(0.5);

        var outcome = WogBattle.Run(Player(), Beast(0), [], null, threeHits, Pet(110, 100, combo, Echo()), monsterSkills: [MonsterReflect()]);
        var baseline = WogBattle.Run(Player(), Beast(0), [], null, oneHit, Pet(110, 100, Echo()), monsterSkills: [MonsterReflect()]);

        Assert.Equal(2, FirstRound(outcome).Count(battleEvent => battleEvent is AttackEvent { Attacker: CombatSide.Pet }));
        Assert.Equal((baseline.Events.Count, oneHit.Consumed), (outcome.Events.Count, threeHits.Consumed));
    }
}
