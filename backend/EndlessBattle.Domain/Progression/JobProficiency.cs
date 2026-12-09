namespace EndlessBattle.Domain.Progression;

// 對應 WOG 的 ch_<job>（熟練度）
public sealed record JobProficiency(string JobId, long Proficiency);
