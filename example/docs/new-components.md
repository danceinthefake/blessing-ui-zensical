# New components

This page previews the 12 new islands and the updated data table wrapper added on this branch.

:::bless BlessReadingProgress {"position":"sticky","minutes":true,"wpm":200}
:::

## Navigation and headers

:::bless BlessBreadcrumb {"label":"Site path","items":[{"label":"Home","href":"../"},{"label":"Components","href":"../components/"},{"label":"New components"}]}
:::

:::bless BlessRecordHeader {"title":"Custom theme and islands","code":"REL-02","status":"Draft","color":"warning","level":2,"facts":[{"label":"Branch","value":"feat/custom-theme-and-islands"},{"label":"New islands","value":"12"}]}
This preview page renders every island added on this branch.
:::

:::bless BlessDocumentStatus {"states":[{"id":"draft","label":"Draft","time":"Mon"},{"id":"review","label":"Review","time":"Tue"},{"id":"published","label":"Published"}],"value":"review"}
:::

## Metrics and progress

:::bless BlessStat {"label":"Registered islands","value":28,"delta":12,"goodWhen":"up","deltaUnit":" new"}
:::

:::bless BlessMeterGroup {"label":"Component breakdown","legend":true,"max":28,"segments":[{"label":"Core","value":16,"color":"accent"},{"label":"New","value":12,"color":"success"}]}
:::

## Structured content

### Descriptions

:::bless BlessDescriptions {"columns":2,"bordered":true,"items":[{"label":"Package","value":"blessing-ui-zensical"},{"label":"Status","badge":"Preview","badgeColor":"accent"},{"label":"Source","href":"../components/","value":"Components showcase"},{"label":"Pages","links":[{"label":"Reading","href":"../reading/"},{"label":"Tables","href":"../tables/"}]}]}
:::

### Feature grid

:::bless BlessFeatureGrid {"columns":3,"features":[{"title":"Theme hooks","text":"Add custom head markup and font declarations.","href":"../theme/"},{"title":"Mount adapters","text":"Register custom islands without Svelte.","href":"../controls/"},{"title":"Rich data tables","text":"Render links and badges inside cells.","href":"../tables/"}]}
:::

### List

:::bless BlessList {"divided":true,"items":[{"title":"BlessDescriptions","meta":"Wrapper","badge":"New","description":"Structured key and value details with links and badges."},{"title":"BlessList","meta":"Wrapper","badge":"New","description":"Divided list with metadata, badges, and descriptions."},{"title":"BlessDataTable","href":"../tables/","meta":"Updated","description":"Now supports link and badge cell objects."}]}
:::

### Updated data table

:::bless BlessDataTable {"caption":"Updated data table cells","columns":[{"key":"name","label":"Component","sortable":true},{"key":"status","label":"Status"},{"key":"page","label":"Page"}],"rows":[{"name":"BlessDescriptions","status":{"badge":"New","color":"success"},"page":{"label":"Descriptions","href":"#descriptions"}},{"name":"BlessList","status":{"badge":"New","color":"accent"},"page":{"label":"List","href":"#list"}},{"name":"BlessDataTable","status":{"badge":"Updated","color":"info"},"page":{"label":"Tables","href":"../tables/"}}],"rowKey":"name"}
:::

## Disclosure and states

:::bless BlessCollapsible {"title":"Inspect branch notes","open":false}
This section expands and collapses inside static Markdown content.
:::

:::bless BlessEmpty {"title":"No custom islands registered","description":"Register a custom mount adapter to display it here.","variant":"outline"}
Check the runtime documentation for custom island registration.
:::

:::bless BlessWatermark {"text":"PREVIEW","position":"bottom-end"}
:::
