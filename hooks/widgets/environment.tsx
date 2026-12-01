import type { EnvInfo } from '../../types'

// The app's per-chat folder when no project folder was chosen.
export const isTempFolder = (path: string) => /[\\/]scratch-workspaces[\\/]/i.test(path)

export function renderEnvironment(
  ui: any,
  info: EnvInfo | null,
  title: string | null,
  pathOpen: boolean,
  actions: { togglePath: () => unknown; copyPath: (press: any) => unknown },
) {
  const { Box, Button, Text } = ui
  if (!info) return <Text dimColor>Lädt…</Text>

  // In a temp folder the folder name is meaningless: show the chat's title instead.
  const heading = info.isTemp ? (title ?? 'Chat ohne Ordner') : info.folder

  return (
    <Box flexDirection="column" gap="xs">
      <Text bold>{heading}</Text>
      {info.isTemp && <Text dimColor>Temporärer Ordner, wird mit dem Chat gelöscht</Text>}

      {/* One line showing the path's end; a click unfolds the whole path. */}
      <Button key="path" plain dimColor onPress={actions.togglePath}>
        <Text wrap={pathOpen ? 'wrap' : 'truncate-start'}>
          {pathOpen ? '▾ ' : '▸ '}
          {info.path}
        </Text>
      </Button>
      {pathOpen && (
        <Box flexDirection="row">
          <Button key="copy-path" label="Pfad kopieren" onPress={actions.copyPath}>
            Pfad kopieren
          </Button>
        </Box>
      )}

      {info.branch && <Text>Branch: {info.branch}</Text>}
      <Text dimColor>Modell: {info.model}</Text>
    </Box>
  )
}
