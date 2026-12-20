using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Tests.Support;

// 屬性的擲骰是 PhpRandom.Between(1, 候選數)，也就是 NextInt(5 或 6)：照給的 k（第 k 個候選）依序回答並記下來；其餘的擲骰都回 fallback
public sealed class ElementRolls(double fallback, params int[] rolls) : IRandomSource
{
    private readonly Queue<int> scripted = new(rolls);

    public List<int> Candidates { get; } = [];

    // 每次擲骰的種類，依序："element" 或 "other"
    public List<string> Log { get; } = [];

    public int Consumed => Log.Count;

    public double NextDouble()
    {
        Log.Add("other");
        return fallback;
    }

    public int NextInt(int maxExclusive)
    {
        if (maxExclusive is not (5 or 6))
        {
            return (int)(NextDouble() * maxExclusive);
        }

        Log.Add("element");
        Candidates.Add(maxExclusive);
        return scripted.Count > 0 ? scripted.Dequeue() - 1 : (int)(fallback * maxExclusive);
    }
}
