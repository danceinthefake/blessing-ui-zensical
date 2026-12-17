# Theme

Use the header toggle to cycle through daylight (`default`), golden hour (`golden`) and night (`slate`). Set `blessing_palette` under `[project.extra]` to choose an accent.

<div class="palette-samples">
  <span data-palette="megumi">megumi</span>
  <span data-palette="utaha">utaha</span>
  <span data-palette="izumi">izumi</span>
  <span data-palette="michiru">michiru</span>
  <span data-palette="eriri">eriri</span>
  <span data-palette="tomoya">tomoya</span>
</div>

## Reading surfaces

!!! note "Paper and ink"
    Body text, links and borders follow the active mood.

| Surface | Use |
| --- | --- |
| Paper | Main text |
| Sheet | Code and tables |

```toml
[project.extra]
blessing_palette = "izumi"
```

[Try the interactive components](components.md)
