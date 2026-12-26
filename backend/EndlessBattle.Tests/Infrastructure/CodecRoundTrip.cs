using EndlessBattle.Infrastructure.Content;

namespace EndlessBattle.Tests.Infrastructure;

// 測試內容（包含內容檔的每一種寫法）讀成紀錄再寫回：每個檔案都要逐字相同
public static class CodecRoundTrip
{
    private static readonly string TestContentDirectory = Path.Combine(AppContext.BaseDirectory, "TestContent");

    public static Dictionary<string, string> ReadFiles<TRecord>(string directory, IContentCodec<TRecord> codec) =>
        codec.FileNames.ToDictionary(name => name, name => File.ReadAllText(Path.Combine(directory, name)));

    public static void AssertByteIdentical<TRecord>(IContentCodec<TRecord> codec)
    {
        var files = ReadFiles(TestContentDirectory, codec);

        var written = codec.Write(codec.Read(files), files);

        Assert.Equal(files.Keys.Order(), written.Keys.Order());
        foreach (var (name, text) in files)
        {
            Assert.Equal(text, written[name]);
        }
    }
}
