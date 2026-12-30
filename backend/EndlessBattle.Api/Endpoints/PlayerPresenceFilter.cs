using EndlessBattle.Api.Auth;
using EndlessBattle.Application.Characters;

namespace EndlessBattle.Api.Endpoints;

// 已登入的玩家送的每個遊戲請求都算在線，在處理請求之前記下；沒登入的請求（登入、註冊、公開資料）不管
public sealed class PlayerPresenceFilter(PlayerPresenceService presence) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var request = context.HttpContext;
        if (request.User.Identity?.IsAuthenticated == true)
        {
            await presence.SeenAsync(request.User.GetAccountId(), request.RequestAborted);
        }

        return await next(context);
    }
}
