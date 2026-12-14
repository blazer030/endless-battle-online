using EndlessBattle.Domain.Battle;
using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Domain.Battle;

// 規格 pet-combat「Battle events report the pet」：攻擊事件帶攻方與被打的一方
public class BattleEventTests
{
    private static CombatantState Player() =>
        new(100, 100, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(100), Damage.Part(0), 0, 0, Agility: 20, Spirit: 10, Element: 0, Strength: 100, Intelligence: 10);

    private static CombatantState Monster() =>
        new(100, 100, ManaPoints: 0, MaxManaPoints: 0, Damage.Part(0), Damage.Part(0), 0, 0, Agility: 10, Spirit: 10, Element: 0, Strength: 20, Intelligence: 10);

    // 先攻 0.805 → 怪物先、擲 0.99 落空；玩家命中 0.0、暴擊 0.99 不中、傷害 0.5 → 100 擊倒
    [Fact]
    public void Player_and_monster_attacks_name_their_target()
    {
        var outcome = WogBattle.Run(Player(), Monster(), new ScriptedRandom(0.99, 0.805, 0.99, 0.0, 0.99, 0.5));

        var attacks = outcome.Events.OfType<AttackEvent>().Select(attack => (attack.Attacker, attack.Target)).ToList();
        Assert.Equal([(CombatSide.Monster, CombatSide.Player), (CombatSide.Player, CombatSide.Monster)], attacks);
    }
}
