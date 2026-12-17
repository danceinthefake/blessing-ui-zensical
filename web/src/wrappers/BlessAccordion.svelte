<script lang="ts">
  import type { Snippet } from 'svelte'
  import Accordion from 'blessing-ui/components/BlessAccordion'
  import Item from 'blessing-ui/components/BlessAccordionItem'
  let {items, children, type}: {
    items: {label: string, content: string}[], children?: Snippet, type?: 'single' | 'multiple'
  } = $props()
</script>

{@render children?.()}
<Accordion {type}>
  {#each items as item}
    <Item title={item.label}>{item.content}</Item>
  {/each}
</Accordion>
