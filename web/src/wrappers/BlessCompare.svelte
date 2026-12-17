<script lang="ts">
  import Compare from 'blessing-ui/components/BlessCompare'

  let { before: original, after: replacement, ...props }: {
    before: string
    after: string
    label?: string
    value?: number
    orientation?: 'horizontal' | 'vertical'
  } = $props()
</script>

<Compare {...props}>
  {#snippet before()}<div>{original}</div>{/snippet}
  {#snippet after()}<div class="after">{replacement}</div>{/snippet}
</Compare>

<style>
  /* The after layer is revealed from the inline start, or from the top. */
  div {
    display: grid;
    align-items: center;
    height: 100%;
    padding: var(--bless-space-8) var(--bless-space-4);
    text-align: end;
    background: var(--bless-color-surface);
  }
  .after {
    text-align: start;
    background: var(--bless-color-text);
    color: var(--bless-color-bg);
  }
  :global(.bless-compare--vertical) div {
    min-height: var(--bless-space-16);
    padding-block: var(--bless-space-4) var(--bless-space-12);
    text-align: center;
  }
  :global(.bless-compare--vertical) div:not(.after) {
    padding-block: var(--bless-space-12) var(--bless-space-4);
  }
</style>
