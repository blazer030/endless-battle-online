namespace EndlessBattle.Tests.Support;

public static class ContainerStartup
{
    // 每次嘗試都建立新的實例；逾時或失敗時先 dispose 再重試。最後一次是我們的逾時就丟 ContainerStartTimeoutException，
    // 否則原樣丟出 start 的例外（包括 start 自己丟的 TimeoutException）
    public static async Task<T> StartWithRetryAsync<T>(
        Func<T> create,
        Func<T, CancellationToken, Task> start,
        Func<T, ValueTask> dispose,
        TimeSpan timeout,
        int attempts)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(attempts);
        for (var attempt = 1; ; attempt++)
        {
            var instance = create();
            using var cancellation = new CancellationTokenSource(timeout);
            var timedOut = false;
            try
            {
                var starting = start(instance, cancellation.Token);
                // 另外計時：即使 start 不理會取消也會在逾時時返回
                if (await Task.WhenAny(starting, Task.Delay(timeout, CancellationToken.None)) != starting)
                {
                    timedOut = true;
                    throw new TimeoutException();
                }

                await starting;
                return instance;
            }
            catch (Exception exception)
            {
                await DisposeQuietlyAsync(instance, dispose);
                if (attempt >= attempts)
                {
                    // 我們的逾時：計時先到，或 start 照我們的 token 取消了；其他（含 start 自己的 TimeoutException）原樣丟出
                    if (timedOut || (exception is OperationCanceledException && cancellation.IsCancellationRequested))
                    {
                        throw new ContainerStartTimeoutException($"容器在 {timeout} 內沒有就緒", exception);
                    }

                    throw;
                }
            }
        }
    }

    private static async Task DisposeQuietlyAsync<T>(T instance, Func<T, ValueTask> dispose)
    {
        try
        {
            await dispose(instance);
        }
        catch
        {
            // 卡住的容器可能連 dispose 都失敗；不要蓋掉原本的錯誤
        }
    }
}

// 我們自己的啟動逾時（在 timeout 內沒有就緒）；start 自己丟的 TimeoutException 不會變成這個型別
public sealed class ContainerStartTimeoutException(string message, Exception innerException) : TimeoutException(message, innerException);
