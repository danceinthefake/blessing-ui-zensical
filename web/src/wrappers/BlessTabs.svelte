<script lang="ts">
  import type { Snippet } from 'svelte'
  import Tabs from 'blessing-ui/components/BlessTabs'
  let {items, children, ...props}: {
    items: {label: string, content: string}[], children?: Snippet,
    activation?: 'automatic' | 'manual', label?: string
  } = $props()
  const tabs = $derived(items.map(({label}, i) => ({label, value: String(i)})))
</script>

{@render children?.()}
<Tabs {tabs} {...props}>
  {#snippet children({tab})}{items[Number(tab.value)].content}{/snippet}
</Tabs>
