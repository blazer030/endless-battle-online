using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;
using EndlessBattle.Domain.Skills;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 combat-formulas「Players and equipment have no element」的例子表：玩家經 CombatBridge 進戰鬥（角色原本存的是地屬性 1），
// 只有技能效果能給玩家屬性。擲骰全 0：玩家先攻、技能發動，玩家第一擊時效果已生效、怪物接著出手
public class WogBattleElementTests
{
    [Theory]
    [InlineData(null, 0, 0, 1.0, 1.0)]
    [InlineData(null, 0, 2, 1.0, 1.0)]
    [InlineData(null, 0, 6, 1.0, 1.0)]
    [InlineData("AttackElement", 1, 2, 1.2, 1.0)]
    [InlineData("AttackElement", 1, 6, 0.8, 1.0)]
    [InlineData("DefenseElement", 1, 6, 1.0, 1.2)]
    [InlineData("DefenseElement", 1, 2, 1.0, 0.8)]
    public void Element_multipliers_for_a_player_without_an_element(
        string? effect, int effectElement, int monsterElement, double playerAttacks, double monsterAttacks)
    {
        List<EquippedSkill> skills = effect switch
        {
            "AttackElement" => [ElementSkill(new AttackElementEffect(new FixedElement(effectElement), Rounds: 3))],
            "DefenseElement" => [ElementSkill(new DefenseElementEffect(new FixedElement(effectElement), Rounds: 3))],
            _ => [],
        };

        var outcome = WogBattle.Run(Player(), Monster(monsterElement), skills, new ScriptedRandom(0.0));

        Assert.Equal(playerAttacks, FirstAttackBy(outcome, CombatSide.Player).ElementMultiplier);
        Assert.Equal(monsterAttacks, FirstAttackBy(outcome, CombatSide.Monster).ElementMultiplier);
    }

    // 預設角色（建角時選了地屬性）HP 加大，兩邊都撐得過第一回合
    private static CombatantState Player()
    {
        var character = TestCharacters.Default(1, "測試者", 1, 1, DateTimeOffset.UnixEpoch) with { HealthPoints = 5000, BaseMaxHealthPoints = 5000 };
        return CombatBridge.ToCombatant(character, TestJobs.Warrior, [], EquipmentBonus.Zero);
    }

    private static CombatantState Monster(int element) =>
        new(100_000, 100_000, ManaPoints: 0, MaxManaPoints: 0, Damage.Fixed(10), MagicDamage: null, PhysicalArmor: 0, MagicArmor: 0, Agility: 12, Spirit: 10,
            Element: element, Strength: 10, Intelligence: 0);

    // 輔助技能：機率 100、攻擊前發動
    private static EquippedSkill ElementSkill(SkillEffect effect) =>
        new(new SkillDefinition("element", "屬性", SkillType.Active, SkillTiming.BeforeAttack, "",
            [new SkillLevel(1, 0, 0, [new SkillCondition(SkillConditionKind.Chance, 100)], [], [effect])]), 1, 1);

    private static AttackEvent FirstAttackBy(BattleOutcome outcome, CombatSide side) =>
        outcome.Events.OfType<AttackEvent>().First(attack => attack.Attacker == side);
}
