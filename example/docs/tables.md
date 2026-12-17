# Tables

Try a narrow width. Only the wide table should scroll horizontally. Compare it with the regular Markdown table at the bottom.

<div class="preview-tools"></div>

## Search and sort

Sort by **Pages** to compare 9, 12 and 105. Go to the next page, then search for `Mira`. Try `zzz` to see the empty state and clear the search to recover the rows.

:::bless BlessDataTable {"caption":"Reading list","columns":[{"key":"title","label":"Title","sortable":true},{"key":"author","label":"Author","sortable":true},{"key":"pages","label":"Pages","sortable":true}],"rowKey":"id","pageSize":3,"searchable":true,"rows":[{"id":1,"title":"Winter","author":"Mira","pages":105},{"id":2,"title":"Dawn","author":"Raka","pages":9},{"id":3,"title":"After rain","author":"Aya","pages":24},{"id":4,"title":"Midnight","author":"Mira","pages":12},{"id":5,"title":"海辺","author":"Aya","pages":62},{"id":6,"title":"Tea & ink","author":"Raka","pages":24},{"id":7,"title":"A long way home","author":"Mira","pages":180}]}
:::

## Wide inventory

Hide a column, then restore it. Searching here should leave the reading list unchanged.

:::bless BlessDataTable {"caption":"Edition inventory","columns":[{"key":"code","label":"Reference code","sortable":true},{"key":"language","label":"Language","sortable":true},{"key":"edition","label":"Edition"},{"key":"reviewer","label":"Assigned reviewer"},{"key":"date","label":"Last revised","sortable":true}],"rowKey":"code","searchable":true,"rows":[{"code":"PRINT-2026-EN-000001","language":"English","edition":"Second edition","reviewer":"Léa","date":"2026-03-04"},{"code":"WEB-2026-JA-000024","language":"日本語","edition":"First edition","reviewer":"彩","date":"2026-02-20"},{"code":"WEB-2026-ID-000102","language":"Indonesia","edition":"Revised edition with additional notes","reviewer":"Raka","date":"2026-03-08"}]}
:::

## No records

The caption and column headings should still be visible.

:::bless BlessDataTable {"caption":"Unassigned reviews","columns":[{"key":"id","label":"Review"},{"key":"status","label":"Status"}],"rowKey":"id","rows":[]}
:::

## Plain Markdown

| Edition | Reviews | Open |
| --- | ---: | ---: |
| Print | 4 | 0 |
| Web | 8 | 2 |

[Return to the reading examples](reading.md)
