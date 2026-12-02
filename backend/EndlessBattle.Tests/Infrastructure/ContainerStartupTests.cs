using EndlessBattle.Tests.Support;

namespace EndlessBattle.Tests.Infrastructure;

public class ContainerStartupTests
{
    private sealed class FakeContainer
    {
        public int DisposeCount { get; private set; }

        public void Dispose() => DisposeCount++;
    }

    private static readonly TimeSpan ShortTimeout = TimeSpan.FromMilliseconds(50);

    private static Task HangUntilCancelled(CancellationToken token) => Task.Delay(Timeout.Infinite, token);

    [Fact]
    public async Task StartWithRetry_RetriesAfterTimeout()
    {
        var created = new List<FakeContainer>();

        var result = await ContainerStartup.StartWithRetryAsync(
            () =>
            {
                var container = new FakeContainer();
                created.Add(container);
                return container;
            },
            (container, token) => created.Count == 1 ? HangUntilCancelled(token) : Task.CompletedTask,
            container =>
            {
                container.Dispose();
                return ValueTask.CompletedTask;
            },
            ShortTimeout,
            attempts: 2);

        Assert.Same(created[1], result);
        Assert.Equal(1, created[0].DisposeCount);
        Assert.Equal(0, created[1].DisposeCount);
    }

    [Fact]
    public async Task StartWithRetry_ThrowsTimeoutAfterLastAttempt()
    {
        var created = new List<FakeContainer>();

        await Assert.ThrowsAsync<ContainerStartTimeoutException>(() => ContainerStartup.StartWithRetryAsync(
            () =>
            {
                var container = new FakeContainer();
                created.Add(container);
                return container;
            },
            (_, token) => HangUntilCancelled(token),
            container =>
            {
                container.Dispose();
                return ValueTask.CompletedTask;
            },
            ShortTimeout,
            attempts: 2));

        Assert.Equal(2, created.Count);
        Assert.All(created, container => Assert.Equal(1, container.DisposeCount));
    }

    [Fact]
    public async Task StartWithRetry_DoesNotRetryAfterSuccess()
    {
        var createCount = 0;

        await ContainerStartup.StartWithRetryAsync(
            () =>
            {
                createCount++;
                return new FakeContainer();
            },
            (_, _) => Task.CompletedTask,
            _ => ValueTask.CompletedTask,
            ShortTimeout,
            attempts: 2);

        Assert.Equal(1, createCount);
    }

    [Fact]
    public async Task StartWithRetry_RethrowsOriginalExceptionAfterLastAttempt()
    {
        var created = new List<FakeContainer>();

        var exception = await Assert.ThrowsAsync<InvalidOperationException>(() => ContainerStartup.StartWithRetryAsync(
            () =>
            {
                var container = new FakeContainer();
                created.Add(container);
                return container;
            },
            (_, _) => throw new InvalidOperationException("boom"),
            container =>
            {
                container.Dispose();
                return ValueTask.CompletedTask;
            },
            ShortTimeout,
            attempts: 2));

        Assert.Equal("boom", exception.Message);
        Assert.Equal(2, created.Count);
        Assert.All(created, container => Assert.Equal(1, container.DisposeCount));
    }

    private static ValueTask DisposeFake(FakeContainer container)
    {
        container.Dispose();
        return ValueTask.CompletedTask;
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public async Task StartWithRetry_RejectsNonPositiveAttempts(int attempts)
    {
        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() => ContainerStartup.StartWithRetryAsync(
            () => new FakeContainer(), (_, _) => Task.CompletedTask, DisposeFake, ShortTimeout, attempts));
    }

    // start 自己丟的 TimeoutException（例如 Testcontainers 的等待逾時）不是我們的逾時：原樣傳出，不改寫成「沒有就緒」
    [Fact]
    public async Task StartWithRetry_KeepsTimeoutThrownByStart()
    {
        var exception = await Assert.ThrowsAsync<TimeoutException>(() => ContainerStartup.StartWithRetryAsync(
            () => new FakeContainer(), (_, _) => throw new TimeoutException("wait strategy"), DisposeFake, ShortTimeout, attempts: 2));

        Assert.Equal("wait strategy", exception.Message);
    }

    // start 完全不理 token：靠 WaitAsync 在逾時返回，丟掉這個實例後重試
    [Fact]
    public async Task StartWithRetry_ReturnsWhenStartIgnoresTheToken()
    {
        var created = new List<FakeContainer>();
        var hung = new TaskCompletionSource();

        var result = await ContainerStartup.StartWithRetryAsync(
            () =>
            {
                var container = new FakeContainer();
                created.Add(container);
                return container;
            },
            (_, _) => created.Count == 1 ? hung.Task : Task.CompletedTask,
            DisposeFake,
            ShortTimeout,
            attempts: 2);

        Assert.Same(created[1], result);
        Assert.Equal(1, created[0].DisposeCount);
    }

    [Fact]
    public async Task StartWithRetry_SucceedsAfterAFailedAttempt()
    {
        var created = new List<FakeContainer>();

        var result = await ContainerStartup.StartWithRetryAsync(
            () =>
            {
                var container = new FakeContainer();
                created.Add(container);
                return container;
            },
            (_, _) => created.Count == 1 ? throw new InvalidOperationException("boom") : Task.CompletedTask,
            DisposeFake,
            ShortTimeout,
            attempts: 2);

        Assert.Same(created[1], result);
        Assert.Equal((1, 0), (created[0].DisposeCount, created[1].DisposeCount));
    }

    // 卡住的容器連 dispose 都失敗：傳出的是 start 的原錯誤
    [Fact]
    public async Task StartWithRetry_DisposeFailureDoesNotHideTheError()
    {
        var exception = await Assert.ThrowsAsync<InvalidOperationException>(() => ContainerStartup.StartWithRetryAsync(
            () => new FakeContainer(),
            (_, _) => throw new InvalidOperationException("boom"),
            _ => throw new IOException("dispose failed"),
            ShortTimeout,
            attempts: 1));

        Assert.Equal("boom", exception.Message);
    }
}
