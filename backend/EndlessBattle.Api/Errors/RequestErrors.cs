using EndlessBattle.Application.Common;
using EndlessBattle.Domain;

namespace EndlessBattle.Api.Errors;

// 請求不完整或讀不懂（缺欄位、不是正確的 JSON）一律 REQUEST_INVALID；缺哪個欄位只留在例外訊息
public static class RequestErrors
{
    public static InputValidationException Invalid(string message) => new(message, [ErrorCodes.RequestInvalid]);

    // JSON 的數字會直接轉成 enum，沒有定義的值也轉得過，要另外擋
    public static T Defined<T>(T? value, string message) where T : struct, Enum =>
        value is { } given && Enum.IsDefined(given) ? given : throw Invalid(message);
}
