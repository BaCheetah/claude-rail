export type EnvInfo = { folder: string; path: string; branch: string | null; model: string; isTemp: boolean }
export type CtxRow = { name: string; tokens: number; color: string; kind: 'used' | 'free' | 'buffer' | 'deferred' }
export type CtxInfo = { percent: number; tokens: number; window: number; rows: CtxRow[] }

declare module 'claude-code' {
  interface PluginState {
    'claude-rail': {
      commands: Shaped<string[]>
      env: Shaped<EnvInfo | null>
      ctx: Shaped<CtxInfo | null>
      collapsed: Shaped<string[]>
      title: Shaped<string | null>
      pathOpen: Shaped<boolean>
    }
  }
}
