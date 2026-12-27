using EndlessBattle.Domain.Battle;
using EndlessBattle.Domain.Characters;
using EndlessBattle.Domain.Content;

namespace EndlessBattle.Tests.Support;

internal static class CombatantStates
{
    // 異常狀態抵抗值 0（抵抗率 0）、其他戰鬥值不變：對它施加的暈眩、沉默、持續傷害照原本的機率
    public static CombatantState WithoutStatusResistance(this CombatantState state) =>
        state with
        {
            EntryRatings = (state.EntryRatings ?? BattleRatings.FromStats(new BaseStats(state.Strength, state.Intelligence, state.Agility, state.Spirit), CombatWeights.Default))
                with { StatusResistance = 0 },
        };
}
