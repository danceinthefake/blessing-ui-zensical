import type manifest from '../../components.json'

// Literal specifiers let Rollup split each public entry point independently.
export const registry = {
  BlessAlert: () => import('blessing-ui/components/BlessAlert'),
  BlessBadge: () => import('blessing-ui/components/BlessBadge'),
  BlessCard: () => import('blessing-ui/components/BlessCard'),
  BlessEyecatch: () => import('blessing-ui/components/BlessEyecatch'),
  BlessNovelBox: () => import('blessing-ui/components/BlessNovelBox'),
  BlessSpoiler: () => import('blessing-ui/components/BlessSpoiler'),
  BlessGlossary: () => import('blessing-ui/components/BlessGlossary'),
  BlessReadMore: () => import('blessing-ui/components/BlessReadMore'),
  BlessTabs: () => import('./wrappers/BlessTabs.svelte'),
  BlessAccordion: () => import('./wrappers/BlessAccordion.svelte'),
  BlessCodeTabs: () => import('blessing-ui/components/BlessCodeTabs'),
  BlessCopyButton: () => import('blessing-ui/components/BlessCopyButton'),
  BlessSteps: () => import('./wrappers/BlessSteps.svelte'),
  BlessTimeline: () => import('blessing-ui/components/BlessTimeline'),
  BlessCompare: () => import('./wrappers/BlessCompare.svelte'),
  BlessDataTable: () => import('blessing-ui/components/BlessDataTable'),
} satisfies Record<keyof typeof manifest, () => Promise<unknown>>
