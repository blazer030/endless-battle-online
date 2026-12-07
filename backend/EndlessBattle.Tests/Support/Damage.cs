using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Tests.Support;

// 只看上限的舊戰鬥測試用：上下限相同
public static class Damage
{
    public static DamageRange Fixed(int value) => new(value, value);
}
