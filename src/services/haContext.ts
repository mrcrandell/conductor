import { inject, type InjectionKey } from 'vue'
import type { Connection } from 'home-assistant-js-websocket'

export const haContext: InjectionKey<{
  connect: () => Promise<Connection>
  baseUrl: string
}> = Symbol('Home Assistant')

export function useHomeAssistant() {
  const context = inject(haContext)
  if (!context) throw new Error('Home Assistant connection was not provided')
  return context
}
