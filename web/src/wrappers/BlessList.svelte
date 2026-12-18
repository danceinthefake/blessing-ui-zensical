<script lang="ts">
  import List from 'blessing-ui/components/BlessList'
  import ListItem from 'blessing-ui/components/BlessListItem'
  import Badge from 'blessing-ui/components/BlessBadge'
  import Dash from 'blessing-ui/components/BlessDash'

  type BadgeColor = 'badge' | 'accent' | 'danger' | 'warning' | 'success' | 'info' | 'text'

  interface Item {
    title: string
    href?: string
    meta?: string
    badge?: boolean | string
    badgeColor?: BadgeColor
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
    {#if item.badge && item.badgeColor}
      <li class="bless-list-item">
        {#if item.href}
          <a href={item.href} class="bless-list-item__row bless-list-item__row--link">
            <span class="bless-list-item__meta">
              {#if item.meta}{item.meta}{/if}<Dash /><Badge color={item.badgeColor} scaled>{item.badge === true ? 'NEW!' : item.badge}</Badge>
            </span>
            <span class="bless-list-item__title">
              <span class="bless-listitem-wrap">
                <span class="bless-listitem-title">{item.title}</span>
                {#if item.description}
                  <span class="bless-listitem-desc">{item.description}</span>
                {/if}
              </span>
            </span>
          </a>
        {:else}
          <div class="bless-list-item__row">
            <span class="bless-list-item__meta">
              {#if item.meta}{item.meta}{/if}<Dash /><Badge color={item.badgeColor} scaled>{item.badge === true ? 'NEW!' : item.badge}</Badge>
            </span>
            <span class="bless-list-item__title">
              <span class="bless-listitem-wrap">
                <span class="bless-listitem-title">{item.title}</span>
                {#if item.description}
                  <span class="bless-listitem-desc">{item.description}</span>
                {/if}
              </span>
            </span>
          </div>
        {/if}
      </li>
    {:else}
      <ListItem meta={item.meta} badge={item.badge} href={item.href}>
        <span class="bless-listitem-wrap">
          <span class="bless-listitem-title">{item.title}</span>
          {#if item.description}
            <span class="bless-listitem-desc">{item.description}</span>
          {/if}
        </span>
      </ListItem>
    {/if}
  {/each}
</List>
