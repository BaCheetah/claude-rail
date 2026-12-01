# Changelog

## 0.1.0
- **Sidebar Pane with Collapsible Widget Cards**:
  - One pane (`Sidebar`) holding stacked cards; click a card's title (`▾` / `▸`) to fold it. Reopen the pane any time with `/sidebar`.
- **Environment Widget**:
  - Folder name, path, Git branch and model. The path is shown on one line, cut from the front so the end stays readable; click it to unfold the full path and reveal a **`Pfad kopieren`** button.
  - **Temp Chat Detection**: When the session runs in the app's throwaway per-chat folder (`scratch-workspaces`), the chat's title replaces the meaningless `scratch-…` folder name.
- **Context Widget**:
  - `% used`, `tokens / window`, a colored square grid like `/context`, and every category with tokens and share. Estimated locally (`breakdown: 'summary'`), so it costs no API requests. Refreshes after every turn and whenever the context moves.
- **Commands from This Turn Widget**:
  - Collects inline `code` and fenced code blocks from Claude's last answer; one click (**`Kopieren`** or the command itself) copies it to the clipboard with a `Kopiert: …` toast. Long commands end in `…` before the right edge; multi-line blocks show their first line plus `(+n Zeilen)` and are copied whole.
