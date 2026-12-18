<script lang="ts">
  import Descriptions from 'blessing-ui/components/BlessDescriptions'
  import Badge from 'blessing-ui/components/BlessBadge'

  interface LinkItem {
    label: string
    href: string
  }

  interface Item {
    label: string
    value?: string | number
    href?: string
    links?: LinkItem[]
    badge?: string
    badgeColor?: 'text' | 'accent' | 'danger' | 'warning' | 'success' | 'info' | 'badge'
  }

  let {
    items,
    columns = 1,
    bordered = false,
  }: {
    items: Item[]
    columns?: number
    bordered?: boolean
  } = $props()
</script>

<Descriptions {items} {columns} {bordered}>
  {#snippet value({ item, index })}
    {@const rich = items[index]}
    {#if rich?.links?.length}
      <span class="bless-desc-links">
        {#each rich.links as link, i (link.href + link.label)}
          {#if i > 0}<span aria-hidden="true"> · </span>{/if}
          <a href={link.href}>{link.label}</a>
        {/each}
      </span>
    {:else if rich?.href}
      <a href={rich.href}>{rich.value ?? rich.href}</a>
    {:else if rich?.badge}
      <Badge color={rich.badgeColor ?? 'text'} variant="soft">{rich.badge}</Badge>
      {#if rich.value}
        <span> {rich.value}</span>
      {/if}
    {:else}
      {item.value ?? ''}
    {/if}
  {/snippet}
</Descriptions>
