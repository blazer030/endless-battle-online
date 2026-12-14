using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「The monster's target for a round is decided in the pet step」「A pet at 0 HP leaves the fight」。
// 寵物登場率 100：第 1 回合必登場、當回合有動。三方戰鬥值相同（命中 70、暴擊 20），擲 0.5：先攻擲不到（怪物敏捷高）、都打中、不暴擊
public class MonsterTargetTests
{
    private static CombatantState Hero(int hp = 10_000, int at = 10, int armor = 0) =>
        new(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, armor, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static readonly BattleRatings Ratings = new(10, 10, 10, 10, 10, 10, 10, 10);

    private static CombatantState Monster(int at = 20, int hp = 100_000, int maxHp = 100_000) =>
        new(hp, maxHp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, 0, 0, Agility: 100, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings };

    private static BattlePet Pet(int hp = 1000, int at = 10, int armor = 0) =>
        new("小白", new CombatantState(hp, hp, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(at), null, armor, 0, Agility: 10, Spirit: 10, Element: 0, Strength: at, Intelligence: 10) { EntryRatings = Ratings },
            [], EntryPercent: 100);

    // 機率 100、冷卻 10 的攻擊技能：照物理傷害打 hits 下
    private static EquippedSkill Strikes(int hits, params SkillEffect[] onHit) =>
        new(new SkillDefinition("flurry", "亂擊", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null) { OnHit = onHit }] }]) { Role = SkillRole.Attack }, 1, 1);

    private static BattleOutcome Run(CombatantState hero, CombatantState monster, BattlePet? pet, IReadOnlyList<EquippedSkill>? monsterSkills = null, ScriptedRandom? random = null) =>
        WogBattle.Run(hero, monster, [], null, random ?? new ScriptedRandom(0.5), monsterSkills: monsterSkills, pet: pet);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static IEnumerable<AttackEvent> MonsterHits(IEnumerable<BattleEvent> events) =>
        events.OfType<AttackEvent>().Where(attack => attack.Attacker == CombatSide.Monster);

    // 規格「A pet that acts takes every hit of the round」「The pet's own armor is used」：寵物用自己的護甲，主角不掉血。
    // 護甲減傷是 傷害²÷(傷害＋護甲)：200 的一下要護甲 200 才減半（規格的例子寫護甲 100，照公式會是 133）
    [Fact]
    public void Pet_that_acts_takes_every_hit_of_the_round_with_its_own_armor()
    {
        var outcome = Run(Hero(), Monster(at: 200), Pet(armor: 200), [Strikes(3)]);

        var hits = MonsterHits(Round(outcome, 1)).ToList();
        Assert.Equal(3, hits.Count);
        Assert.All(hits, hit => Assert.Equal((CombatSide.Pet, 100), (hit.Target, hit.Damage)));
        Assert.Equal([900, 800, 700], hits.Select(hit => hit.TargetHealthPointsAfter));
        Assert.DoesNotContain(Round(outcome, 1), battleEvent => battleEvent is AttackEvent { Target: CombatSide.Player });
    }

    // 規格「One vigor roll a round」：怪物先攻、三下都打在寵物身上，接著主角一擊打倒怪物（寵物來不及出手）。
    // 跟沒帶寵物時（三下打在主角身上）相比，只多寵物步驟那一次
    [Fact]
    public void One_vigor_roll_a_round_and_none_per_hit()
    {
        var without = new ScriptedRandom(0.5);
        var with = new ScriptedRandom(0.5);

        var plain = Run(Hero(at: 100), Monster(hp: 50), pet: null, [Strikes(3)], without);
        var withPet = Run(Hero(at: 100), Monster(hp: 50), Pet(), [Strikes(3)], with);

        Assert.Equal((CombatSide.Player, 1), (withPet.Winner, withPet.Rounds));
        Assert.Equal([CombatSide.Pet, CombatSide.Pet, CombatSide.Pet], MonsterHits(withPet.Events).Select(hit => hit.Target));
        Assert.Equal(3, MonsterHits(plain.Events).Count());
        Assert.Equal(without.Consumed + 1, with.Consumed);
    }

    // 規格「A skipped pet is not hit」：第 1 回合怪物一下 600 把寵物打到 40%；第 2 回合活力擲 0.5（50 ≥ 40）沒過 → 待機，怪物打主角
    [Fact]
    public void Skipped_pet_is_not_hit()
    {
        var outcome = Run(Hero(), Monster(at: 600), Pet());

        Assert.Equal(CombatSide.Pet, Assert.Single(MonsterHits(Round(outcome, 1))).Target);
        var second = Round(outcome, 2);
        Assert.Equal(new PetIdleEvent(second[0].AtSeconds, "小白", Stunned: false), second[0]);
        Assert.All(MonsterHits(second), hit => Assert.Equal(CombatSide.Player, hit.Target));
        Assert.NotEmpty(MonsterHits(second));
    }

    // 規格「The rest of the attack goes to the hero when the pet falls」：30 HP 的寵物吃第一下 80 倒下，後兩下打主角
    [Fact]
    public void Rest_of_the_attack_goes_to_the_hero_when_the_pet_falls()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 30), [Strikes(3)]);

        var round = Round(outcome, 1);
        Assert.Equal([CombatSide.Pet, CombatSide.Player, CombatSide.Player], MonsterHits(round).Select(hit => hit.Target));
        var firstHit = MonsterHits(round).First();
        Assert.Equal(new PetDefeatEvent(firstHit.AtSeconds, "小白"), round[round.IndexOf(firstHit) + 1]);
    }

    // 規格 skill-strikes「A hit on the pet triggers」：打在寵物身上的一下觸發命中後效果（回復那一下傷害的 50%）
    [Fact]
    public void Hit_on_the_pet_triggers_on_hit_effects()
    {
        var drain = new RestoreEffect(SkillResource.HitPoints, null, PercentOfDamage: 50, 0);

        var outcome = Run(Hero(), Monster(at: 100, hp: 50_000), Pet(), [Strikes(1, drain)]);

        var hit = MonsterHits(outcome.Events).First();
        Assert.Equal((CombatSide.Pet, 100), (hit.Target, hit.Damage));
        var triggered = outcome.Events.OfType<SkillEvent>().First(cast => cast.Triggered);
        Assert.Equal((CombatSide.Monster, 50, hit.AtSeconds), (triggered.Caster, triggered.Heal, triggered.AtSeconds));
    }

    // 規格「The pet falls and the fight goes on」：倒下之後不再擲登場與活力。怪物先攻一下打倒 30 HP 的寵物，主角兩回合打倒怪物；
    // 跟沒帶寵物時相比只多第 1 回合的登場那一次
    [Fact]
    public void Pet_at_zero_leaves_and_is_not_rolled_again()
    {
        var without = new ScriptedRandom(0.5);
        var with = new ScriptedRandom(0.5);

        var plain = Run(Hero(at: 100), Monster(at: 80, hp: 150), pet: null, random: without);
        var withPet = Run(Hero(at: 100), Monster(at: 80, hp: 150), Pet(hp: 30), random: with);

        Assert.Equal((CombatSide.Player, 2), (withPet.Winner, withPet.Rounds));
        Assert.Equal(plain.Rounds, withPet.Rounds);
        Assert.Single(withPet.Events.OfType<PetDefeatEvent>());
        Assert.DoesNotContain(Round(withPet, 2), battleEvent => battleEvent is PetEnterEvent or PetIdleEvent or AttackEvent { Attacker: CombatSide.Pet } or AttackEvent { Target: CombatSide.Pet });
        Assert.Equal(without.Consumed + 1, with.Consumed);
    }

    // 規格「The pet wins the fight」：主角打不動（傷害 0，最低 1），寵物 50 打倒只剩約 20 HP 的怪物 → 勝利，寵物的傷害計入累計傷害
    [Fact]
    public void Pet_kill_wins_the_fight()
    {
        var outcome = Run(Hero(at: 0), Monster(hp: 20, maxHp: 1000), Pet(at: 50));

        Assert.Equal(CombatSide.Player, outcome.Winner);
        var petHit = outcome.Events.OfType<AttackEvent>().Single(attack => attack.Attacker == CombatSide.Pet);
        Assert.Equal(0, petHit.TargetHealthPointsAfter);
        Assert.Equal(new DefeatEvent(petHit.AtSeconds, CombatSide.Monster), outcome.Events[^1]);
        Assert.Equal(outcome.Events.OfType<AttackEvent>().Where(attack => attack.Target == CombatSide.Monster).Sum(attack => attack.Damage), outcome.DamageDealtToMonster);
    }

    // 規格「The hero falls while the pet stands」：怪物的反射 300% 把主角打倒，滿 HP 的寵物還站著 → 戰敗
    [Fact]
    public void Hero_falls_while_pet_stands_loses()
    {
        var reflect = new EquippedSkill(new SkillDefinition("thorns", "荊棘", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 40, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new ReflectEffect(300, Rounds: 40)])]), 1, 1);

        var outcome = Run(Hero(hp: 50, at: 100), Monster(at: 0), Pet(), [reflect]);

        Assert.Equal(CombatSide.Monster, outcome.Winner);
        Assert.Empty(outcome.Events.OfType<PetDefeatEvent>());
    }

    // 發動時就削掉對手目前 HP percent% 的攻擊技能（沒有出手清單：發動後打普通攻擊）
    private static EquippedSkill Cutting(double percent) =>
        new(new SkillDefinition("cut", "斬魂", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new PercentDamageEffect(percent, 0)])]) { Role = SkillRole.Attack }, 1, 1);

    // 缺陷：攻擊技能發動時就把寵物打到 0 HP，戰鬥被當成主角戰敗。主角 HP 還很多，第 1 回合不該結束
    [Fact]
    public void Attack_skill_that_fells_the_pet_does_not_end_the_fight()
    {
        var outcome = Run(Hero(), Monster(), Pet(), [Cutting(100)]);

        Assert.True(outcome.Rounds > 1);
        Assert.DoesNotContain(Round(outcome, 1), battleEvent => battleEvent is DefeatEvent);
    }

    // 規格「The rest of the attack goes to the hero when the pet falls」：技能發動時寵物倒下，同一次出手的普通攻擊改打主角
    [Fact]
    public void Normal_attack_after_the_skill_fells_the_pet_hits_the_hero()
    {
        var outcome = Run(Hero(), Monster(), Pet(), [Cutting(100)]);

        var round = Round(outcome, 1);
        var cut = round.OfType<SkillEvent>().Single(cast => cast.Caster == CombatSide.Monster);
        Assert.Equal((CombatSide.Pet, 0), (cut.Opponent, cut.OpponentHealthPointsAfter));
        Assert.IsType<PetDefeatEvent>(round[round.IndexOf(cut) + 1]);
        Assert.Equal(CombatSide.Player, Assert.Single(MonsterHits(round)).Target);
    }

    // 普通攻擊打中後追加出手：照物理傷害打 hits 下
    private static EquippedSkill Echo(int hits) =>
        new(new SkillDefinition("echo", "迴響", SkillType.Passive, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 0, [], [], []) { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, hits, DamageType.Physical, JudgedAs: null)] }]) { Role = SkillRole.Support }, 1, 1);

    // 缺陷：追加出手的第一下打倒寵物，剩下的就不打了。主角這回合要吃到剩下兩下（各 80）
    [Fact]
    public void Follow_up_that_fells_the_pet_still_hurts_the_hero()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 100), [Echo(3)]);

        Assert.Equal(160, MonsterHits(Round(outcome, 1)).Where(hit => hit.Target == CombatSide.Player).Sum(hit => hit.Damage));
    }

    // 規格「The rest of the attack goes to the hero when the pet falls」：普通攻擊把寵物打到 20，追加出手第一下打倒牠，剩下兩下改打主角
    [Fact]
    public void Rest_of_the_follow_up_goes_to_the_hero_when_the_pet_falls()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 100), [Echo(3)]);

        Assert.Equal([CombatSide.Pet, CombatSide.Pet, CombatSide.Player, CombatSide.Player], MonsterHits(Round(outcome, 1)).Select(hit => hit.Target));
    }

    // 機率 100、冷卻 10 的攻擊技能：打 1 下，這一級另有等出手打完（有任何一下打中）才生效的效果
    private static EquippedSkill StrikeThen(SkillEffect waiting) =>
        new(new SkillDefinition("crush", "碾碎", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [waiting with { When = SkillEffectWhen.AnyStrikeHit }])
                { Strikes = [new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, JudgedAs: null)] }]) { Role = SkillRole.Attack }, 1, 1);

    // 缺陷：打倒寵物的那一下的命中後效果照倒下寵物的 HP 算（削 50% 變成 0）。牠倒下之後才開始的效果落在主角，照主角的 HP 算
    [Fact]
    public void On_hit_effect_after_the_pet_falls_cuts_the_hero()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 30), [Strikes(1, new PercentDamageEffect(50, 0))]);

        var cut = Assert.Single(Round(outcome, 1).OfType<SkillEvent>(), cast => cast.Triggered);
        Assert.Equal((CombatSide.Player, 5000, 5000), (cut.Opponent, cut.Damage, cut.OpponentHealthPointsAfter));
    }

    // 規格「The monster's effects on an opponent fall on its target of that round」：效果開始那一刻寵物已經倒下 → 記在寵物倒下之後
    [Fact]
    public void On_hit_effect_after_the_pet_falls_comes_after_its_defeat()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 30), [Strikes(1, new PercentDamageEffect(50, 0))]);

        var round = Round(outcome, 1);
        var cut = round.OfType<SkillEvent>().Single(cast => cast.Triggered);
        Assert.True(round.IndexOf(cut) > round.FindIndex(battleEvent => battleEvent is PetDefeatEvent));
    }

    // 等出手打完才生效的效果同理：出手的最後一下打倒寵物，效果照主角的 HP 算
    [Fact]
    public void Waiting_effect_after_the_pet_falls_cuts_the_hero()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 30), [StrikeThen(new PercentDamageEffect(50, 0))]);

        var cut = Assert.Single(Round(outcome, 1).OfType<SkillEvent>(), cast => cast.Triggered);
        Assert.Equal((CombatSide.Player, 5000), (cut.Opponent, cut.Damage));
    }

    // 輔助階段的技能：機率 100、冷卻 10，發動時削掉對手目前 HP percent%
    private static EquippedSkill SupportCut(string id, double percent) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new PercentDamageEffect(percent, 0)])]) { Role = SkillRole.Support }, 1, 1);

    // 缺陷：同一個時機的幾招先照寵物的 HP 一起算好，第一招打倒寵物後，第二招照寵物剩下的 0 HP 算、套到主角身上
    [Fact]
    public void Second_support_skill_after_the_pet_falls_cuts_the_hero()
    {
        var outcome = Run(Hero(), Monster(), Pet(), [SupportCut("cut-all", 100), SupportCut("cut-half", 50)]);

        var cut = Round(outcome, 1).OfType<SkillEvent>().Single(cast => cast.SkillId == "cut-half");
        Assert.Equal((CombatSide.Player, 5000, 5000), (cut.Opponent, cut.Damage, cut.OpponentHealthPointsAfter));
    }

    // 規格「The monster's effects on an opponent fall on its target of that round」：一招結算完才判下一招；第一招落在寵物、第二招落在主角
    [Fact]
    public void Support_skills_settle_one_at_a_time()
    {
        var outcome = Run(Hero(), Monster(), Pet(), [SupportCut("cut-all", 100), SupportCut("cut-half", 50)]);

        var round = Round(outcome, 1);
        Assert.Equal([(CombatSide.Pet, 1000), (CombatSide.Player, 5000)],
            round.OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Monster).Select(cast => (cast.Opponent!.Value, cast.Damage)));
        Assert.Equal(["cut-all", "PetDefeat", "cut-half"],
            round.Where(battleEvent => battleEvent is PetDefeatEvent or SkillEvent { Caster: CombatSide.Monster })
                .Select(battleEvent => battleEvent is SkillEvent cast ? cast.SkillId : "PetDefeat"));
    }

    // 普通攻擊打中後追加的輔助技能：機率 100、冷卻 10，發動時削掉對手目前 HP 的 percent%
    private static EquippedSkill FollowUpCut(double percent) =>
        new(new SkillDefinition("follow-cut", "斷魂", SkillType.Active, SkillTiming.AfterNormalAttackHit, "",
            [new SkillLevel(1, 0, 10, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [new PercentDamageEffect(percent, 0)])]) { Role = SkillRole.Support }, 1, 1);

    // 缺陷：同一下的幾招追加出手先照寵物一起算好；迴響打倒寵物（普攻 80 → 剩 20，再 80），斷魂照寵物的 20 HP 算、套到主角身上
    [Fact]
    public void Second_follow_up_after_the_pet_falls_cuts_the_hero()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 100), [Echo(1), FollowUpCut(50)]);

        var cut = Round(outcome, 1).OfType<SkillEvent>().Single(cast => cast.SkillId == "follow-cut");
        Assert.Equal((CombatSide.Player, 5000, 5000), (cut.Opponent, cut.Damage, cut.OpponentHealthPointsAfter));
    }

    // 規格「The rest of the attack goes to the hero when the pet falls」：追加出手一招判定、結算（含出手清單）完才判定下一招；斷魂記在寵物倒下之後
    [Fact]
    public void Follow_up_skills_settle_one_at_a_time()
    {
        var outcome = Run(Hero(), Monster(at: 80), Pet(hp: 100), [Echo(1), FollowUpCut(50)]);

        Assert.Equal(["echo:", "PetDefeat", "follow-cut:Player"],
            Round(outcome, 1).Where(battleEvent => battleEvent is PetDefeatEvent or SkillEvent { Caster: CombatSide.Monster })
                .Select(battleEvent => battleEvent is SkillEvent cast ? $"{cast.SkillId}:{cast.Opponent}" : "PetDefeat"));
    }
}
