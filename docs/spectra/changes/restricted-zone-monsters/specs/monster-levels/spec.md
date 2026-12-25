## REMOVED Requirements

### Requirement: Existing content keeps its strength

**Reason**: The requirement described how the monsters that existed before encounters got their own content file were converted: met at level 1 in the same places with the same values. The five areas have since been redesigned one by one, and with the `restricted-zone-monsters` capability the last of those monsters leaves the official content, so nothing is left for the requirement to hold.

**Migration**: None for players or saves. The tests of its scenarios (a converted monster, money as the removed formula's average, fights the same as before) are deleted; the levels and values of every monster are now stated by the capabilities of the five areas and by `monster-baseline`.
