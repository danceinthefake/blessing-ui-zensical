<script lang="ts">
  import DataTable from 'blessing-ui/components/BlessDataTable'
  import Badge from 'blessing-ui/components/BlessBadge'

  type LinkCell = { label: string; href: string }
  type BadgeCell = { badge: string; color?: 'text' | 'accent' | 'danger' | 'warning' | 'success' | 'info' | 'badge' }
  type CellValue = string | number | boolean | null | LinkCell | BadgeCell

  let {
    columns,
    rows,
    rowKey,
    caption,
    pageSize = 10,
    searchable = false,
  }: {
    columns: { key: string; label: string; sortable?: boolean }[]
    rows: Record<string, CellValue>[]
    rowKey: string
    caption?: string
    pageSize?: number
    searchable?: boolean
  } = $props()

  function isLink(v: unknown): v is LinkCell {
    return typeof v === 'object' && v !== null && 'href' in v && 'label' in v
  }

  function isBadge(v: unknown): v is BadgeCell {
    return typeof v === 'object' && v !== null && 'badge' in v
  }

  // Keep sorting and searching working on string labels while rendering rich cells.
  const normalizedRows = $derived(
    rows.map((row, idx) => {
      const copy: Record<string, unknown> = { __raw: row, __idx: idx }
      for (const [k, v] of Object.entries(row)) {
        if (isLink(v)) copy[k] = v.label
        else if (isBadge(v)) copy[k] = v.badge
        else copy[k] = v
      }
      return copy
    }),
  )
</script>

<DataTable
  {columns}
  rows={normalizedRows}
  {rowKey}
  {caption}
  {pageSize}
  {searchable}
>
  {#snippet cell({ row, key, value })}
    {@const raw = (row.__raw as Record<string, CellValue> | undefined)?.[key]}
    {#if isLink(raw)}
      <a href={raw.href}>{raw.label}</a>
    {:else if isBadge(raw)}
      <Badge color={raw.color ?? 'text'} variant="soft">{raw.badge}</Badge>
    {:else}
      {value ?? ''}
    {/if}
  {/snippet}
</DataTable>
