using EndlessBattle.Application.Adventure;
using EndlessBattle.Application.Characters;
using EndlessBattle.Domain.Adventure;
using EndlessBattle.Domain.Battle;

namespace EndlessBattle.Tests.Support;

// 看著冒險頁的玩家：每段等待一過就送 advance（看著的節奏）。回應依序收著，摘要與事件可以合計
public sealed class WatchedAdventure(IReadOnlyList<AdvanceResult> results)
{
    public IReadOnlyList<AdvanceResult> Results => results;

    public AdvanceResult Last => results[^1];

    // 每次回應的事件接在一起；事件的秒數各自從那次請求起算
    public IReadOnlyList<BattleEvent> Events => results.SelectMany(result => result.Events).ToList();

    public AdvanceSummary Summary => results.Select(result => result.Summary).Aggregate(AdvanceSummary.Empty, TestSummaries.Sum);

    // 從現在起 seconds 秒內：每次等待一過就推進，直到下一場能開打的時刻不早於結束；推進沒有改變結算點（開不了遭遇）時停下
    public static async Task<WatchedAdventure> RunAsync(
        AdventureService service, ICharacterRepository characters, FakeClock clock, long accountId, double seconds, CancellationToken cancellationToken)
    {
        var end = clock.UtcNow.AddSeconds(seconds);
        var results = new List<AdvanceResult>();
        while (true)
        {
            var settledAt = (await characters.FindByAccountAsync(accountId, cancellationToken))!.LastSettledAt;
            var now = clock.UtcNow;
            var at = settledAt > now ? settledAt : now;
            if (at >= end)
            {
                break;
            }

            clock.Advance(at - now);
            results.Add(await service.AdvanceAsync(accountId, cancellationToken));
            if ((await characters.FindByAccountAsync(accountId, cancellationToken))!.LastSettledAt == settledAt)
            {
                break;
            }
        }

        return new WatchedAdventure(results);
    }
}

public static class TestSummaries
{
    public static AdvanceSummary Sum(AdvanceSummary first, AdvanceSummary second) => new(
        first.Fights + second.Fights, first.Wins + second.Wins, first.Losses + second.Losses, first.Timeouts + second.Timeouts,
        first.Experience + second.Experience, first.Money + second.Money, first.Proficiency + second.Proficiency, first.LevelsGained + second.LevelsGained,
        first.SkillsCast + second.SkillsCast, first.Drops + second.Drops, first.PotionsUsed + second.PotionsUsed, first.MissionKills + second.MissionKills,
        first.PetsCaptured + second.PetsCaptured, first.Escapes + second.Escapes, first.Rests + second.Rests, first.RestCost + second.RestCost,
        first.RestPenalties + second.RestPenalties);
}
