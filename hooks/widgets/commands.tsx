const NL = String.fromCharCode(10)

// Fenced blocks whole, then inline `code` outside them.
export function extractCommands(markdown: string): string[] {
  const found: string[] = []
  const fence = /```[^\n]*\n([\s\S]*?)```/g
  for (const m of markdown.matchAll(fence)) found.push(m[1].replace(/\s+$/, ''))
  const rest = markdown.replace(fence, ' ')
  for (const m of rest.matchAll(/`([^`\n]+)`/g)) found.push(m[1].trim())
  return [...new Set(found.filter(t => t.length > 0))].slice(0, 100)
}

// From transcript rows: the assistant text since the person's last real prompt (a user row that is no tool result).
export function lastTurnText(rows: readonly any[]): string {
  let start = 0
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i]
    if (r.role === 'user' && !r.toolResults?.length && r.text.trim() !== '') {
      start = i + 1
      break
    }
  }
  return rows
    .slice(start)
    .filter(r => r.role === 'assistant')
    .map(r => r.text)
    .join(NL + NL)
}

const oneLine = (t: string) => {
  const lines = t.split(NL)
  return lines.length > 1 ? `${lines[0]} … (+${lines.length - 1} Zeilen)` : t
}

export function renderCommands(ui: any, list: readonly string[], copy: (text: string, press: any) => unknown) {
  const { Box, Button, Text } = ui
  if (list.length === 0) return <Text dimColor>Keine Befehle in der letzten Antwort.</Text>
  return (
    <Box flexDirection="column" gap="xs">
      {list.map((cmd, i) => (
        <Box flexDirection="row" gap="sm">
          <Button key={`copy:${i}`} label="Kopieren" onPress={(p: any) => copy(cmd, p)}>
            Kopieren
          </Button>
          {/* Shrinks to the room left of the rail's edge; a long command ends in "…". */}
          <Box flexShrink={1} minWidth={0}>
            <Button key={`cmd:${i}`} plain onPress={(p: any) => copy(cmd, p)}>
              <Text wrap="truncate-end">{oneLine(cmd)}</Text>
            </Button>
          </Box>
        </Box>
      ))}
    </Box>
  )
}
