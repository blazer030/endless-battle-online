namespace EndlessBattle.Domain.Missions;

// MinimumMonsterLevel：遇到時（含星數加級）至少要幾級才算，null 不限
public sealed record MissionTarget(string MonsterId, int Required, int Progress, int? MinimumMonsterLevel = null)
{
    public bool Full => Progress >= Required;
}

// 只放開放中的進行中任務（見 KillCounter.Track）；Targets 為空表示只交寵物；AcceptedAt 起（含）才計入擊殺；ExpiresAt 是每日任務週期結束的時刻，一般任務為 null；
// RequiresDelivery：目標另有交付道具或寵物，擊殺滿了還不能回報；SkillTooLow：已學等級低於 requiredSkill，擊殺滿了也還不能回報
public sealed record ActiveMission(
    string MissionId,
    string Title,
    IReadOnlyList<MissionTarget> Targets,
    DateTimeOffset AcceptedAt,
    DateTimeOffset? ExpiresAt,
    bool RequiresDelivery = false,
    bool SkillTooLow = false)
{
    // 只算在這些地點打的；null 是哪裡打都算（任務板的任務）
    public IReadOnlyList<int>? PlaceIds { get; init; }

    public bool TargetsFull => Targets.All(target => target.Full);
}
