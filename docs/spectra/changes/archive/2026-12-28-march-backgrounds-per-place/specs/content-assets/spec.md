## ADDED Requirements

### Requirement: March background images

In addition to the categories of "Content image categories and output specifications", the import tool SHALL accept the category `march-backgrounds`, the three scrolling layers of a place's adventure stage. Its keys SHALL be `<place id>-far`, `<place id>-mid` and `<place id>-ground` for every place in `backend/content/world.json`.

The tool SHALL NOT convert, resize or re-encode a `march-backgrounds` source: the uploaded image SHALL be the source file's bytes unchanged, named by its content hash as "Immutable content-hashed upload" says, and the manifest entry's `file` and `original` SHALL name that same object. The tool SHALL reject the source, upload nothing and leave the manifest unchanged, when the source is not a WebP image, when its height is less than 821 or more than 823, when its width is less than 1024 or more than 2048, or when it is larger than 204800 bytes. A key that is not one of the expected keys SHALL be rejected, and with `--dry-run` SHALL only print a warning, as for the other categories.

The missing image report SHALL list `march-backgrounds` with its expected keys, three per place.

The game SHALL NOT have a placeholder image for this category: the adventure stage falls back to the generic layers bundled with the game (see the `adventure-screen` capability, "The stage background is three layers that scroll with the march").

#### Scenario: A layer is uploaded as it is

- **WHEN** a 1900×822 WebP of 150000 bytes is imported as `march-backgrounds` `7-far`
- **THEN** the uploaded object has exactly the source's bytes, and the manifest entry `march-backgrounds/7-far` names it as both `file` and `original`

#### Scenario: Sources that are rejected

##### Example: rejected sources

| Source | Reason |
| --- | --- |
| a 1900×822 PNG | not a WebP |
| a 1900×800 WebP | height is outside 821 to 823 |
| a 900×822 WebP | narrower than 1024 |
| a 1900×822 WebP of 250000 bytes | larger than 204800 bytes |

- **WHEN** that source is imported as `march-backgrounds` `7-far`
- **THEN** the tool reports the reason, uploads nothing and leaves the manifest unchanged

#### Scenario: Unknown key

- **WHEN** a valid source is imported as `march-backgrounds` `7-sky`, or as `99-far` when no place has id 99
- **THEN** the tool rejects it; with `--dry-run` it only prints a warning

#### Scenario: Missing report

- **WHEN** the manifest has `march-backgrounds/1-far` and `march-backgrounds/1-mid` only and `world.json` has places 1 and 2
- **THEN** the missing report for `march-backgrounds` lists `1-ground`, `2-far`, `2-mid` and `2-ground`
