<script lang="ts">
  import type { Snippet } from 'svelte'
  import Steps, {type BlessStepsProps} from 'blessing-ui/components/BlessSteps'
  let {children, ...props}: BlessStepsProps & {children?: Snippet} = $props()
</script>

{@render children?.()}
<Steps {...props} />
