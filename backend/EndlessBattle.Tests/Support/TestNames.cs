namespace EndlessBattle.Tests.Support;

// 測試建角用的名稱：前綴加整個測試程序遞增的序號，同一次測試共用一個資料庫，名稱不會重複。
// 前綴不要以數字結尾（否則「甲1」+「2」會和「甲12」撞）；名稱上限 12 個字，前綴留 6 個字以內
public static class TestNames
{
    private static long sequence;

    public static string Unique(string prefix) => $"{prefix}{Interlocked.Increment(ref sequence)}";
}
