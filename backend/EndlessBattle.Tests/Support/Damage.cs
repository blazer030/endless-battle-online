using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Tests.Support;

// 只看上限的戰鬥測試用：上下限相同
public static class Damage
{
    public static DamageRange Fixed(int value) => new(value, value);

    // 0 表示沒有這一份
    public static DamageRange? Part(int value) => value == 0 ? null : Fixed(value);
}
