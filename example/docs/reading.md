# Reading

Check the space around labels, nested lists and paragraphs. At narrow widths, each example should wrap inside its outline.

<div class="preview-tools"></div>

## Status messages

Dismiss the first notice. The second should stay in place and the next section should move up.

:::bless BlessAlert title="Two pages need a second review" color=warning dismissible=true
**Before publishing**, check the following pages.

- [Controls](controls.md) has keyboard shortcuts.
- [Tables](tables.md) contains a wide inventory.
:::

:::bless BlessAlert {"title":"Saved “Notes & changes”","color":"success","live":"none"}
All **12 revisions** are available in the archive.
:::

:::bless BlessAlert color=danger
The file `release-notes.md` still contains a **broken link**.
:::

### Badge variants

:::bless BlessBadge color=success variant=solid
Published
:::

:::bless BlessBadge color=warning variant=outline
Pending review
:::

:::bless BlessBadge color=info variant=soft scaled=true
更新済み · Updated
:::

## Markdown in a card

:::bless BlessCard label="Editorial checklist" bordered=true
**Start with the title.** Then work down the page.

1. Read the draft aloud.
    - Check the rhythm of long sentences.
    - Look for missing words.
2. Preview the final version on a phone.

> A good revision makes the reader's next step clear.

Compare `draft.md` with [the component guide](components.md).
:::

:::bless BlessCard label="Release matrix" surface=bg bordered=true
| Edition | Language | State |
| --- | --- | --- |
| Print | English | Ready |
| Web | 日本語 | In review |
:::

## Long titles and mixed scripts

:::bless BlessEyecatch {"kicker":"Chapter twelve","title":"The last train before the first snow","num":"12","headingLevel":3,"accent":true}
:::

:::bless BlessNovelBox name="Mira · 編集部" instant=true
「もう一度、読んでみよう。」 Let's read it **one more time**.
:::

:::bless BlessNovelBox name="Raka" instant=true interactive=false
Selamat pagi! Kita mulai dari halaman terakhir.

The last page is where the missing footnote turned up.
:::

:::bless BlessGlossary {"term":"Errata","definition":"Corrections published after printing. A single correction is called an erratum."}
What does *errata* mean?
:::

## Reveal and expand

Reveal the answer with the keyboard. Focus should move to the revealed text.

:::bless BlessSpoiler hint="Where was the ticket?" block=true
The ticket was **inside the book**, between pages 42 and 43.
:::

:::bless BlessSpoiler shown=true
This answer starts visible.
:::

The short note should fit without a toggle. Expand the longer note and then collapse it again.

:::bless BlessReadMore lines=3
A short note.
:::

:::bless BlessReadMore lines=2
When the last train stopped, Mira was still comparing the printed timetable with the announcement on the platform. The times matched, but the destination had changed.

She checked the departure board again. The train was going home after all.
:::

[Try keyboard controls next](controls.md)
