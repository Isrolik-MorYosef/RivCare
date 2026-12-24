import type { CareData } from '../domain/types'
import { createDemoData, createEmptyData } from './demo'

export type Scenario = 'demo' | 'empty' | 'error' | 'loading'

/** `?scenario=empty|error|loading` previews the matching state of every screen. */
export function readScenario(): Scenario {
  const value = new URLSearchParams(window.location.search).get('scenario')
  return value === 'empty' || value === 'error' || value === 'loading' ? value : 'demo'
}

/** The only place that knows where data comes from. Replace with real requests later. */
export async function loadCareData(scenario: Scenario): Promise<CareData> {
  if (scenario === 'loading') return new Promise(() => {})
  await new Promise((resolve) => setTimeout(resolve, 350))
  if (scenario === 'error') throw new Error('Demo scenario: loading failed')
  return scenario === 'empty' ? createEmptyData() : createDemoData()
}
