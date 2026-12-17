<script lang="ts">
  import List from 'blessing-ui/components/BlessList'
  import ListItem from 'blessing-ui/components/BlessListItem'

  interface Item {
    title: string
    href?: string
    meta?: string
    badge?: boolean | string
    description?: string
  }

  let {
    items,
    divided = true,
  }: {
    items: Item[]
    divided?: boolean
  } = $props()
</script>

<List {divided}>
  {#each items as item, i (i)}
    <ListItem meta={item.meta} badge={item.badge} href={item.href}>
      <span class="bless-listitem-wrap">
        <span class="bless-listitem-title">{item.title}</span>
        {#if item.description}
          <span class="bless-listitem-desc">{item.description}</span>
        {/if}
      </span>
    </ListItem>
  {/each}
</List>
