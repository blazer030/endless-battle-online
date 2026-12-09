namespace EndlessBattle.Domain.Battle;

public static class BattleTiming
{
    // 戰鬥裡每個動作佔的秒數，一個接一個
    public const double ActionSeconds = 0.5;

    // 遭遇後到第一回合的延遲，怪物先出現再開打
    public const double EncounterLeadSeconds = 1;

    public const double FightIntervalSeconds = 5;
    public const double RestWaitSeconds = 10;
    public const double RestWaitWhenDeadSeconds = 20;

    // 沒在看的時間，三種等待（場間、住宿、倒下後住宿）都乘這個倍率才開下一場
    public const double IdleWaitMultiplier = 1.5;
}
