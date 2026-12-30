using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Tests.Support;

// 結算讀完角色、開始模擬之前執行一次 OnCreate：用來在那個當下插進別的請求的寫入
public sealed class CallbackRandomFactory : IRandomSourceFactory
{
    public Action? OnCreate { get; set; }

    // 每次建立都呼叫，不會用完就清掉
    public Action? OnEachCreate { get; set; }

    public IRandomSource Create()
    {
        OnEachCreate?.Invoke();
        OnCreate?.Invoke();
        OnCreate = null;
        return new SeededRandom(42);
    }
}
