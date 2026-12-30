using System.Reflection;
using System.Text.Json.Serialization;
using EndlessBattle.Api.Auth;
using EndlessBattle.Api.Endpoints;
using EndlessBattle.Api.Endpoints.Admin;
using EndlessBattle.Api.Errors;
using EndlessBattle.Api.Settlement;
using EndlessBattle.Application;
using EndlessBattle.Application.Adventure;
using EndlessBattle.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

// dotnet build 產生 OpenAPI 文件時會啟動這支程式（只建立服務，不會開始接收請求）；
// 用 Development 設定，admin 路由才會註冊，連線字串與 JWT 金鑰也才有值
var generatingOpenApiDocuments = Assembly.GetEntryAssembly()?.GetName().Name == "GetDocument.Insider";
var builder = WebApplication.CreateBuilder(new WebApplicationOptions
{
    Args = args,
    EnvironmentName = generatingOpenApiDocuments ? Environments.Development : null,
});

builder.Services.AddApplication();
builder.Services.AddSingleton<ISettlementLog, SettlementLog>();
// 產生 OpenAPI 文件時不排程，那時沒有要結算的遊戲
if (!generatingOpenApiDocuments && builder.Configuration.GetValue<bool>(IdleSettlementSchedule.EnabledSetting))
{
    builder.Services.AddHostedService<IdleSettlementSchedule>();
}

builder.Services.AddInfrastructure(builder.Configuration, builder.Environment.ContentRootPath);

var jwtOptions = builder.Configuration.GetSection(JwtOptions.SectionName).Get<JwtOptions>() ?? new JwtOptions();
if (jwtOptions.SigningKey.Length < 32)
{
    throw new InvalidOperationException("Jwt:SigningKey 至少要 32 個字元");
}

builder.Services.Configure<JwtOptions>(builder.Configuration.GetSection(JwtOptions.SectionName));
builder.Services.AddSingleton(TimeProvider.System);
builder.Services.AddSingleton<JwtTokenIssuer>();
builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        // 保留原始的 claim 名稱（sub），不要轉成 .NET 的長名稱
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidIssuer = jwtOptions.Issuer,
            ValidAudience = jwtOptions.Audience,
            IssuerSigningKey = JwtTokenIssuer.CreateSigningKey(jwtOptions),
        };
        options.Events = new JwtBearerEvents { OnChallenge = AuthenticationChallenge.WriteAsync };
    });
builder.Services.AddAuthorization();

builder.Services.AddProblemDetails();
// 讀不懂的請求內容預設只有 Development 會丟例外；一律丟出才會經過 ApplicationExceptionHandler、帶 REQUEST_INVALID
builder.Services.Configure<RouteHandlerOptions>(options => options.ThrowOnBadRequest = true);
builder.Services.AddExceptionHandler<ApplicationExceptionHandler>();
// 遊戲用 v1、admin 用 admin，兩份文件互不包含對方的路徑
builder.Services.AddOpenApi(options => options.ShouldInclude = description => !AdminEndpoints.IsAdminPath(description.RelativePath));
builder.Services.AddOpenApi(
    AdminEndpoints.OpenApiDocument,
    options => options.ShouldInclude = description => AdminEndpoints.IsAdminPath(description.RelativePath));
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter());
    // 嚴格數字，OpenAPI 才會把數字欄位標成純 number
    options.SerializerOptions.NumberHandling = JsonNumberHandling.Strict;
});

var app = builder.Build();

app.UseExceptionHandler();
app.UseAuthentication();
app.UseAuthorization();

app.MapHealthEndpoints();
app.MapPublicEndpoints();
// 遊戲 API：已登入的請求都記下最後一次玩家請求的時刻
var game = app.MapGroup("").AddEndpointFilter<RouteGroupBuilder, PlayerPresenceFilter>();
game.MapAccountEndpoints();
game.MapCharacterEndpoints();
game.MapAdventureEndpoints();
game.MapSkillEndpoints();
game.MapJobEndpoints();
game.MapWorldEndpoints();
game.MapInventoryEndpoints();
game.MapShopEndpoints();
game.MapForgeEndpoints();
game.MapMissionEndpoints();
game.MapPetEndpoints();
game.MapMercenaryEndpoints();
game.MapHonourEndpoints();
game.MapInnEndpoints();
game.MapRebirthEndpoints();

if (builder.Configuration.GetValue<bool>(AdminEndpoints.EnabledSetting))
{
    app.MapAdminEndpoints();
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.Run();

// 讓測試專案的 WebApplicationFactory<Program> 可以存取
public partial class Program;
