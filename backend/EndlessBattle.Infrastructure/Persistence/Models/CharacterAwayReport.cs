using System;
using System.Collections.Generic;

namespace EndlessBattle.Infrastructure.Persistence.Models;

public partial class CharacterAwayReport
{
    public long CharacterId { get; set; }

    public DateTime StartedAt { get; set; }

    public int LevelBefore { get; set; }

    public string Gains { get; set; } = null!;

    public virtual Character Character { get; set; } = null!;
}
