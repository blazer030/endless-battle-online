using System;
using System.Collections.Generic;

namespace EndlessBattle.Infrastructure.Persistence.Models;

public partial class CharacterAreaStar
{
    public long CharacterId { get; set; }

    public string AreaId { get; set; } = null!;

    public int UnlockedStars { get; set; }

    public int SelectedStars { get; set; }

    public string LiberationProgress { get; set; } = null!;

    public virtual Character Character { get; set; } = null!;
}
