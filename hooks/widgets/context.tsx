import type { CtxInfo } from '../../types'
import { fmtTokens } from '../widget'

const SQUARES = 24

export function renderContext(ui: any, info: CtxInfo | null) {
  const { Box, Text } = ui
  if (!info) return <Text dimColor>Noch keine Messung.</Text>
  const inWindow = info.rows.filter(r => r.kind !== 'deferred')
  // One square per 1/SQUARES of the window, colored by category, as the /context grid does.
  const squares: { color: string; filled: boolean }[] = []
  for (const r of inWindow) {
    const n = Math.round((r.tokens / info.window) * SQUARES)
    for (let i = 0; i < n && squares.length < SQUARES; i++) squares.push({ color: r.color, filled: r.kind === 'used' })
  }
  const pct = (t: number) => `${((t / info.window) * 100).toFixed(1)}%`
  return (
    <Box flexDirection="column" gap="xs">
      <Box flexDirection="row" justifyContent="space-between">
        <Text bold>{info.percent}% used</Text>
        <Text dimColor tabular>
          {fmtTokens(info.tokens)} / {fmtTokens(info.window)}
        </Text>
      </Box>
      <Text>
        {squares.map(s => (
          <Text color={s.color} dimColor={!s.filled}>
            {s.filled ? '■' : '□'}
          </Text>
        ))}
      </Text>
      {info.rows.map(r => (
        <Box flexDirection="row" justifyContent="space-between">
          <Text dimColor={r.kind === 'deferred'}>
            <Text color={r.color}>■</Text> {r.name}
          </Text>
          <Text dimColor tabular>
            {fmtTokens(r.tokens)} {r.kind === 'deferred' ? '—' : pct(r.tokens)}
          </Text>
        </Box>
      ))}
    </Box>
  )
}
