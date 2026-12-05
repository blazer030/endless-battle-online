using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Equipment;

namespace EndlessBattle.Domain.Rest;

// Defeated：住宿開始時已倒下（HP ≤ 0），等待較久
public sealed record HotelResult(Character Character, long Cost, bool ExperiencePenalty, double WaitSeconds, bool Defeated);

public static class Hotel
{
    public const int FreeLevelMax = 100;

    public static HotelResult Rest(Character c) => Rest(c, EquipmentBonus.Zero);

    // 自動住宿一次的最低費用（旅館畫面顯示用）：Lv 100 以下免費，以上至少 10 × Lv
    public static long MinimumCost(int level) => level <= FreeLevelMax ? 0 : 10L * level;

    // 回滿到含裝備的上限
    public static HotelResult Rest(Character c, EquipmentBonus equipment)
    {
        var stats = DerivedStats.From(c.Base, equipment);
        var defeated = c.HealthPoints <= 0;
        var wait = defeated ? BattleTiming.RestWaitWhenDeadSeconds : BattleTiming.RestWaitSeconds;
        var healed = c with { HealthPoints = stats.MaxHealthPoints, ManaPoints = stats.MaxManaPoints };

        if (c.Level <= FreeLevelMax)
        {
            return new HotelResult(healed, 0, false, wait, defeated);
        }

        // healthPoints 夾回上限，缺血比例才不會變負（不變量：係數 ≥ 0）
        var cost = Math.Max(
            (long)Math.Round(10.0 * c.Level * Coefficient(Math.Min(c.HealthPoints, stats.MaxHealthPoints), stats.MaxHealthPoints), MidpointRounding.AwayFromZero),
            MinimumCost(c.Level));

        return c.Money >= cost
            ? new HotelResult(healed with { Money = c.Money - cost }, cost, false, wait, defeated)
            : new HotelResult(healed with { Experience = (long)Math.Round(c.Experience * 0.8, MidpointRounding.AwayFromZero) }, 0, true, wait, defeated);
    }

    private static double Coefficient(int healthPoints, int maxHealthPoints)
    {
        if (healthPoints <= 0)
        {
            return 2.1;
        }

        return maxHealthPoints / 10.0 > healthPoints ? 1.8 : 1.4 * (maxHealthPoints - healthPoints) / maxHealthPoints;
    }
}
