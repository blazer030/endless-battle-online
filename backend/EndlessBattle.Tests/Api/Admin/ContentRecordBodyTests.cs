using System.Text;
using EndlessBattle.Api.Endpoints.Admin;
using EndlessBattle.Application.Admin.Content;
using Microsoft.AspNetCore.Http;

namespace EndlessBattle.Tests.Api.Admin;

public class ContentRecordBodyTests
{
    private static async Task<ContentRecordBody<TRecord>> Read<TRecord>(string json)
        where TRecord : class
    {
        var context = new DefaultHttpContext();
        context.Request.Body = new MemoryStream(Encoding.UTF8.GetBytes(json));
        return await ContentRecordBody.ReadAsync<TRecord>(context.Request, TestContext.Current.CancellationToken);
    }

    [Fact]
    public async Task MultiHit_effect_needs_hits()
    {
        var body = await Read<SkillEffectRecord>("""{"kind": "MultiHit", "attackKind": "Physical", "rounds": 1}""");

        Assert.Null(body.Record);
        Assert.Equal("hits", body.Error?.Field);
    }
}
