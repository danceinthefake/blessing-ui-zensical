# Controls

Use Tab to enter each control. Check that the focus indicator stays visible as you move, especially at the edges.

<div class="preview-tools"></div>

## Two tab groups

In the first group, use the arrow keys to move focus and Enter to select. In the second, moving focus should also change the panel.

:::bless BlessTabs {"label":"Revision","activation":"manual","items":[{"label":"Draft","content":"The draft is waiting for comments."},{"label":"In review","content":"Two reviewers are reading the draft."},{"label":"Published","content":"The final copy is online."}]}
**Manual activation**
:::

:::bless BlessTabs {"label":"Language","activation":"automatic","items":[{"label":"English","content":"Good morning."},{"label":"日本語","content":"おはようございます。"},{"label":"Indonesia","content":"Selamat pagi."}]}
**Automatic activation**
:::

## Disclosures

Open both panels in each group. The first group keeps one panel open at a time. The second allows both.

:::bless BlessAccordion {"type":"single","items":[{"label":"How do I preview a draft before publishing it?","content":"Build the site locally and check the preview."},{"label":"Who can publish?","content":"The editor can publish a reviewed draft."}]}
**Single selection**
:::

:::bless BlessAccordion {"type":"multiple","items":[{"label":"Check spelling","content":"Read names and titles carefully."},{"label":"Check links","content":"Follow the links to confirm each destination."}]}
**Multiple selection**
:::

## Linked commands

Select npm in the first example. Both commands should switch together. Narrow the examples and scroll the long command without scrolling the page.

!!! note "Known issue in Blessing UI 0.15.0"
    The second command can stay on pnpm. This also happens with two standalone Svelte components. Select npm in the second group to change it manually.

:::bless BlessCodeTabs install="typescript prettier @playwright/test @axe-core/playwright" dev=true label="Install development tools"
:::

:::bless BlessCodeTabs run="test" label="Run the test suite"
:::

Copy the command below and paste it into a text editor. Check the quotes and ampersand.

`echo "Draft & review"`

:::bless BlessCopyButton {"value":"echo \"Draft & review\"","size":"lg","variant":"outline"}
:::

## Steps and dates

:::bless BlessSteps {"label":"Publishing process","orientation":"horizontal","steps":[{"label":"Write","description":"Prepare a draft."},{"label":"Review","description":"Resolve comments."},{"label":"Publish","description":"Check the live page."}]}
Use the same process for every release.
:::

:::bless BlessTimeline {"label":"Publication history","items":[{"title":"First draft","datetime":"2026-03-01","time":"1 March","description":"The complete text went to the editorial team."},{"title":"Corrections requested","datetime":"2026-03-04","time":"4 March","description":"Two links pointed to old editions.","color":"warning"},{"title":"Published","datetime":"2026-03-08","time":"8 March","color":"success"}]}
:::

## Comparison sliders

Use the arrow keys, Home and End. Check that the other slider keeps its position.

:::bless BlessCompare {"before":"Outline","after":"Article","label":"Draft progress","value":35}
:::

:::bless BlessCompare {"before":"Original","after":"Translated","label":"Translation progress","orientation":"vertical","value":50}
:::

[Try sorting and searching next](tables.md)
