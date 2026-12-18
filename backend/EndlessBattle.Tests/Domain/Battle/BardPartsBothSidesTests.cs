using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 skill-effects「The bard parts work for both sides」：怪物與寵物的技能同樣成立。
// 三方命中值與迴避值 1000（命中率 70%）、其他評等 0（不暴擊、異常狀態抵抗 0），護甲 0；擲骰照各測試寫的值，都打中
public class BardPartsBothSidesTests
{
    private static readonly BattleRatings Ratings = BattleRatings.Zero with { Hit = 1000, Evasion = 1000 };

    private static CombatantState Hero(int at = 200, int hp = 10_000) =>
        new(hp, hp, 100, MaxManaPoints: 100, Damage.Fixed(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 20)
        {
            EntryRatings = Ratings,
        };

    private static CombatantState Monster(int at = 100, int hp = 100_000, int maxHp = 100_000, int agility = 20) =>
        new(hp, maxHp, 100, MaxManaPoints: 100, Damage.Fixed(at), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: agility, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10)
        {
            EntryRatings = Ratings,
        };

    private static BattlePet Pet(IReadOnlyList<EquippedSkill> skills, int hp = 1000) =>
        new("小白", new CombatantState(hp, hp, 100, MaxManaPoints: 100, Damage.Fixed(100), null, 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10)
            { EntryRatings = Ratings }, skills, EntryPercent: 100);

    private static readonly SkillCondition Always = new(SkillConditionKind.Chance, 100);

    private static EquippedSkill AlwaysOn(string id, int slot, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Passive, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 0, [], [], effects)]), 1, slot);

    private static EquippedSkill Support(string id, params SkillEffect[] effects) =>
        new(new SkillDefinition(id, id, SkillType.Active, SkillTiming.BeforeAttack, "", [new SkillLevel(1, 0, 10, [Always], [], effects)]) { Role = SkillRole.Support }, 1, 1);

    private static StatChangeEffect Raise(SkillTarget target, double percent) => new(target, SkillStat.PhysicalDamage, percent, null, null, Rounds: 3);

    private static List<BattleEvent> Round(BattleOutcome outcome, int round) =>
        [.. outcome.Events.SkipWhile(battleEvent => battleEvent is not RoundEvent { } start || start.Round != round).Skip(1).TakeWhile(battleEvent => battleEvent is not RoundEvent)];

    private static int DamageIn(BattleOutcome outcome, int round, CombatSide attacker) =>
        Round(outcome, round).OfType<AttackEvent>().Single(attack => attack.Attacker == attacker).Damage;

    // 規格「A monster's own side is itself」：怪物物理傷害 100、第 1 回合發動我方 +50%：怪物 150，主角 200、寵物 100 不變。擲 0.5
    [Fact]
    public void A_monsters_own_side_is_itself()
    {
        var outcome = WogBattle.Run(Hero(), Monster(), [], null, new ScriptedRandom(0.5), Pet([]), monsterSkills: [Support("war-song", Raise(SkillTarget.OwnSide, 50))]);

        Assert.Equal((150, 200, 100), (DamageIn(outcome, 1, CombatSide.Monster), DamageIn(outcome, 1, CombatSide.Player), DamageIn(outcome, 1, CombatSide.Pet)));
    }

    // 規格「A pet's effect reaches the hero」：寵物第 1 回合發動我方 +50%、3 回合，主角物理傷害 200 是 300；
    // 怪物敏捷最低、最後出手，第 1 回合一下 2000 打倒寵物（HP 1000），第 2 回合起主角是 200。擲 0.5
    [Fact]
    public void A_pets_effect_reaches_the_hero_until_the_pet_falls()
    {
        var outcome = WogBattle.Run(Hero(), Monster(at: 2000, agility: 1), [], null, new ScriptedRandom(0.5), Pet([Support("war-song", Raise(SkillTarget.OwnSide, 50))]));

        Assert.Equal(300, DamageIn(outcome, 1, CombatSide.Player));
        Assert.Contains(Round(outcome, 1), battleEvent => battleEvent is PetDefeatEvent);
        Assert.Equal(200, DamageIn(outcome, 2, CombatSide.Player));
    }

    // 規格「A monster restores while buffed」：最大 HP 1000、500 HP 的怪物，物理傷害 +20% 的輔助技能第 1 回合發動、持續 3 回合（第 2 回合結束時持續中）：
    // 第 3 回合開頭回復 2% = 20。主角物理傷害 1。擲 0.5
    [Fact]
    public void A_monster_restores_while_buffed()
    {
        var harmony = AlwaysOn("harmony", 9, new RestoreOverTimeEffect(SkillResource.HitPoints, null, Rounds: 0) { PercentOfMaximum = 2, WhileBuffed = true });

        var outcome = WogBattle.Run(Hero(at: 1), Monster(hp: 500, maxHp: 1000), [], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Support("war-song", Raise(SkillTarget.Caster, 20)), harmony]);

        var restore = Round(outcome, 3).OfType<SkillEvent>().Single(cast => cast.Caster == CombatSide.Monster && cast.SkillId == "harmony");
        Assert.Equal((true, 20), (restore.Lasting, restore.Heal));
    }

    // 規格「A monster silences a healthy character more often」：怪物的攻擊技能一筆出手 200，主角 1000 挨打剩 800，命中後封鎖機率 20、
    // 主角 HP 高於 50% 時 +15 → 35：擲 0.3499 中、0.35 不中（沒有加成時 0.3499 也不中）
    [Theory]
    [InlineData(0.3499, true)]
    [InlineData(0.35, false)]
    public void A_monster_silences_a_healthy_character_more_often(double roll, bool silenced)
    {
        var dirge = new EquippedSkill(new SkillDefinition("dirge", "葬心", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 6, [Always], [], [])
            {
                Strikes =
                [
                    new SkillStrike(StrikeSource.PhysicalDamage, 100, 1, DamageType.Physical, null)
                    {
                        OnHit = [new SilenceEffect(20, Rounds: 2) { ChanceBonus = new SilenceChanceBonus(50, 15) }],
                    },
                ],
            }]) { Role = SkillRole.Attack }, 1, 1);

        var outcome = WogBattle.Run(Hero(at: 1, hp: 1000), Monster(at: 200), [], null, new ScriptedRandom(roll), null, monsterSkills: [dirge]);

        var monsterCasts = Round(outcome, 1).OfType<SkillEvent>().Where(cast => cast.Caster == CombatSide.Monster).ToList();
        Assert.Contains(Round(outcome, 1).OfType<AttackEvent>(), attack => attack.Attacker == CombatSide.Monster && attack.TargetHealthPointsAfter == 800);
        Assert.Equal(silenced, monsterCasts.Any(cast => cast.SilenceRounds > 0));
    }

    // 規格「A monster's cast is amplified」：怪物常駐施放時放大機率 100、+100%，發動物理傷害 +20% 的輔助技能：物理傷害 100 → 140，記一筆怪物的 Amplified
    [Fact]
    public void A_monsters_cast_is_amplified()
    {
        var outcome = WogBattle.Run(Hero(), Monster(), [], null, new ScriptedRandom(0.5), null,
            monsterSkills: [Support("war-song", Raise(SkillTarget.Caster, 20)), AlwaysOn("encore", 9, new CastAmplifyEffect(100, 100))]);

        Assert.Equal(140, DamageIn(outcome, 1, CombatSide.Monster));
        Assert.Contains(Round(outcome, 1).OfType<SkillEvent>(), cast => cast.Caster == CombatSide.Monster && cast.SkillId == "encore" && cast.TriggerKind == SkillTriggerKind.Amplified);
    }
}
