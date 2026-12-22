using EndlessBattle.Application.Common;
using EndlessBattle.Domain.Randomness;

namespace EndlessBattle.Tests.Support;

// 結算讀完角色、開始模擬之前執行一次 OnCreate：用來在那個當下插進別的請求的寫入
public sealed class CallbackRandomFactory : IRandomSourceFactory
{
    public Action? OnCreate { get; set; }

    public IRandomSource Create()
    {
        OnCreate?.Invoke();
        OnCreate = null;
        return new SeededRandom(42);
    }
}
