using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;

namespace EndlessBattle.Tests.Support;

public static class ApiClientExtensions
{
    public static string NewUsername() => $"user_{Guid.NewGuid():N}"[..20];

    // 錯誤回應（ProblemDetails）的 reasons；沒有這個欄位時回空清單
    public static async Task<IReadOnlyList<string>> ReadReasonsAsync(this HttpResponseMessage response)
    {
        var body = await response.Content.ReadFromJsonAsync<JsonElement>(TestContext.Current.CancellationToken);
        return body.TryGetProperty("reasons", out var reasons)
            ? reasons.EnumerateArray().Select(reason => reason.GetString() ?? "").ToList()
            : [];
    }

    // 用隨機帳號註冊並登入，回傳已帶 Bearer token 的 client；主機可以是改過設定（例如內容資料夾）的 factory
    public static async Task<HttpClient> CreateAuthenticatedClientAsync(this WebApplicationFactory<Program> factory)
    {
        var cancellationToken = TestContext.Current.CancellationToken;
        var client = factory.CreateClient();
        var credentials = new { username = NewUsername(), password = "password123" };
        (await client.PostAsJsonAsync("/api/accounts/register", credentials, cancellationToken)).EnsureSuccessStatusCode();
        var login = await client.PostAsJsonAsync("/api/accounts/login", credentials, cancellationToken);
        login.EnsureSuccessStatusCode();
        var body = await login.Content.ReadFromJsonAsync<JsonElement>(cancellationToken);
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", body.GetProperty("accessToken").GetString());
        return client;
    }

    // 合法的創角 body（戰士）；可覆寫名字與職業
    public static object ValidCharacterBody(string name, string jobId = "warrior") => new
    {
        name,
        sex = 1,
        element = 3,
        birth = 1,
        jobId,
    };

    public static async Task<HttpResponseMessage> CreateCharacterAsync(this HttpClient client, object body) =>
        await client.PostAsJsonAsync("/api/characters", body, TestContext.Current.CancellationToken);

    // 第一次進冒險頁：新角色從這一刻開始算（之前的時間不結算），之後的請求照一般角色結算
    public static async Task EnterAdventureAsync(this HttpClient client) =>
        (await client.PostAsync("/api/adventure/offline", null, TestContext.Current.CancellationToken)).EnsureSuccessStatusCode();
}
