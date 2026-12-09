using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Tests.Support;

// 每次建立用下一個種子：一次推進只開一場時，連續推進才不會每次都擲出同一場
public sealed class SequentialSeedRandomFactory(int firstSeed) : IRandomSourceFactory
{
    private int next = firstSeed;

    public IRandomSource Create() => new SeededRandom(Interlocked.Increment(ref next) - 1);
}
