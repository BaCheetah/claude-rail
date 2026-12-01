import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'
import type { CtxInfo, CtxRow, EnvInfo } from '../types'
import { isTempFolder, renderEnvironment } from './widgets/environment'
import { renderContext } from './widgets/context'
import { extractCommands, lastTurnText, renderCommands } from './widgets/commands'

const PANE = 'claude-rail'
const TITLE = 'Sidebar'

const env = atom({ plugin: 'claude-rail', key: 'env' } as const, null as EnvInfo | null, { shape: 'env-2' })
const title = atom({ plugin: 'claude-rail', key: 'title' } as const, null as string | null, { shape: 'title-1' })
const pathOpen = atom({ plugin: 'claude-rail', key: 'pathOpen' } as const, false, { shape: 'pathOpen-1' })
const ctx = atom({ plugin: 'claude-rail', key: 'ctx' } as const, null as CtxInfo | null, { shape: 'ctx-1' })
const commands = atom({ plugin: 'claude-rail', key: 'commands' } as const, [] as string[], { shape: 'commands-1' })
const collapsed = atom({ plugin: 'claude-rail', key: 'collapsed' } as const, [] as string[], { shape: 'collapsed-1' })

// --- data loaders (all $ work lives here; widgets only draw) ---

async function loadEnvironment($: any) {
  const path: string = await $.session.cwd()
  const folder = path.split(/[\\/]/).filter(Boolean).pop() ?? path
  let branch: string | null = null
  try {
    branch = (await $.vcs.detect({ path }))?.branch ?? null
  } catch {
    // not a repository
  }
  const model: string = await $.session.model()
  await update($, env, () => ({ folder, path, branch, model, isTemp: isTempFolder(path) }))
}

async function loadContext($: any) {
  // 'summary' estimates locally and sends no API requests.
  const usage = await $.session.usage({ breakdown: 'summary' })
  const c = usage.context
  const rows: CtxRow[] = (c.breakdown?.categories ?? []).map((r: any) => ({
    name: r.name,
    tokens: r.tokens,
    color: r.color,
    kind: r.kind,
  }))
  await update($, ctx, () => ({ percent: c.percent ?? 0, tokens: c.tokens ?? 0, window: c.window, rows }))
}

async function loadCommands($: any, fallback?: string) {
  let text = ''
  try {
    const rows = await $.session.messages({ last: 200 })
    if (Array.isArray(rows)) text = lastTurnText(rows)
  } catch {
    // fall back to the answer below
  }
  if (text.trim() === '' && fallback) text = fallback
  await update($, commands, () => extractCommands(text))
}

async function loadAll($: any, fallback?: string) {
  await Promise.all([
    loadEnvironment($).catch(() => {}),
    loadContext($).catch(() => {}),
    loadCommands($, fallback).catch(() => {}),
  ])
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'sidebar', description: 'Eigene Seitenleiste (Environment, Context, Befehle) öffnen' })
    void loadAll($)
    void $.ui.open({ id: PANE, title: TITLE })
    return next(e)
  })

  on('command.run', { command: 'sidebar' }, async $ => {
    await loadAll($)
    await $.ui.open({ id: PANE, title: TITLE })
    return { text: 'Seitenleiste geöffnet.' }
  })

  // The chat's title rides on the classic prompt and start events, when the host has one.
  on('classic.UserPromptSubmit', async ($, e, next) => {
    const t = (e as any).session_title
    if (typeof t === 'string' && t.trim() !== '') void update($, title, () => t.trim())
    return next(e)
  })

  on('classic.SessionStart', async ($, e, next) => {
    const t = (e as any).session_title
    if (typeof t === 'string' && t.trim() !== '') void update($, title, () => t.trim())
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    const done = await next(e)
    if (e.agentId === undefined) await loadAll($, e.answer)
    return done
  })

  on('session.measure', async ($, e, next) => {
    const done = await next(e)
    if (e.changed.includes('context')) void loadContext($).catch(() => {})
    return done
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const ui = $.ui.resolve(e)
    const { Box, Button, Text } = ui
    const closed = await read($, collapsed)
    const envInfo = await read($, env)
    const ctxInfo = await read($, ctx)
    const cmdList = await read($, commands)
    const chatTitle = await read($, title)
    const isPathOpen = await read($, pathOpen)

    const toggle = (id: string) =>
      update($, collapsed, list => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]))
    const copy = async (text: string, press: any) => {
      const r = await $.ui.copy({ text, surface: press.surface })
      const short = text.length > 40 ? `${text.slice(0, 40)}…` : text
      $.ui.toast(r.isCopied ? `Kopiert: ${short}` : `Kopieren fehlgeschlagen: ${r.reason}`)
    }

    const envActions = {
      togglePath: () => update($, pathOpen, v => !v),
      copyPath: (press: any) => (envInfo ? copy(envInfo.path, press) : undefined),
    }

    // The rail's cards, top to bottom. A new widget: a render function in ./widgets, a loader above, a line here.
    const cards: [string, string, () => any][] = [
      ['environment', 'Environment', () => renderEnvironment(ui, envInfo, chatTitle, isPathOpen, envActions)],
      ['context', 'Context', () => renderContext(ui, ctxInfo)],
      ['commands', 'Commands from this turn', () => renderCommands(ui, cmdList, copy)],
    ]

    return (
      <Box flexDirection="column" gap="lg">
        {cards.map(([id, label, body]) => {
          const isOpen = !closed.includes(id)
          return (
            <Box flexDirection="column" gap="sm">
              <Button key={`toggle:${id}`} plain onPress={() => toggle(id)}>
                {label} <Text dimColor>{isOpen ? '▾' : '▸'}</Text>
              </Button>
              {isOpen && body()}
            </Box>
          )
        })}
      </Box>
    )
  })
}
