using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Tests.Support;

// 只有一份的攻擊事件，和被暈眩、沒有出手的事件
public static class TestAttacks
{
    public static AttackEvent One(
        double atSeconds, CombatSide attacker, AttackKind kind, bool hit, bool critical, int damage, double elementMultiplier, int targetHealthPointsAfter,
        bool resisted = false) =>
        new(atSeconds, attacker, [new StrikePart(kind, hit, critical, resisted, damage)], damage, elementMultiplier, targetHealthPointsAfter);

    public static AttackEvent Stunned(double atSeconds, CombatSide attacker, int targetHealthPointsAfter) =>
        new(atSeconds, attacker, [], Damage: 0, ElementMultiplier: 1.0, targetHealthPointsAfter, Stunned: true);
}

// 測試裡讀單份事件用：各份任一命中、任一暴擊；Kind 是唯一那一份的種類
public static class AttackEventTestExtensions
{
    extension(AttackEvent attack)
    {
        public AttackKind Kind => attack.Parts.Single().Kind;

        public bool Hit => attack.Parts.Any(part => part.Hit);

        public bool Critical => attack.Parts.Any(part => part.Critical);
    }
}
