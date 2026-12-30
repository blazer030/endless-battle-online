using EndlessBattle.Application.Adventure;

namespace EndlessBattle.Api.Settlement;

// 每個間隔叫一次排程結算；要結算誰、怎麼結算都在 Application 與 Domain
public sealed partial class IdleSettlementSchedule(
    IServiceScopeFactory scopes, TimeProvider timeProvider, IConfiguration configuration, ILogger<IdleSettlementSchedule> logger) : BackgroundService
{
    public const string EnabledSetting = "Adventure:IdleSettlement:Enabled";
    public const string IntervalSetting = "Adventure:IdleSettlement:IntervalSeconds";

    private const double DefaultIntervalSeconds = 300;

    private readonly TimeSpan interval = IntervalOf(configuration.GetValue<double?>(IntervalSetting));

    public static TimeSpan IntervalOf(double? seconds) => seconds is null or > 0
        ? TimeSpan.FromSeconds(seconds ?? DefaultIntervalSeconds)
        : throw new InvalidOperationException($"{IntervalSetting} 要大於 0");

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(interval, timeProvider);
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();
                await scope.ServiceProvider.GetRequiredService<IdleSettlementService>().SettleRoundAsync(stoppingToken);
            }
            catch (Exception exception) when (!stoppingToken.IsCancellationRequested)
            {
                // 例如資料庫暫時連不上：下一個間隔再試，排程不能因此停掉
                LogRoundFailed(logger, exception);
            }
        }
    }

    [LoggerMessage(LogLevel.Warning, "這一輪排程結算沒有完成，下一輪再試")]
    private static partial void LogRoundFailed(ILogger logger, Exception exception);
}
