// bg: card, sunk: wells and empty cells, line: borders, ink/mute: text.
// ramp: quiet day to busy day, one hue. accent marks the one thing to notice.
// warm, cool, good and pink are only used by the drawings.
export const themes = {
  tokyonight: { name: 'Tokyo Night', mode: 'dark', bg: '#1a1b26', sunk: '#24283b', line: '#343a55', ink: '#d5dcff', mute: '#949dc7', ramp: ['#24283b', '#33467c', '#4a69b8', '#7aa2f7', '#b4ccff'], accent: '#ff9e64', warm: '#f7768e', cool: '#7dcfff', good: '#9ece6a', pink: '#bb9af7' },
  daylight: { name: 'Daylight', mode: 'light', bg: '#ffffff', sunk: '#e9ecf5', line: '#cfd5e6', ink: '#23284a', mute: '#5b638a', ramp: ['#e9ecf5', '#b9ccf7', '#7f9ff0', '#4468d8', '#26409c'], accent: '#b8480a', warm: '#c9304e', cool: '#0f7fae', good: '#4b7d1c', pink: '#7a4fc4' },
  'github-dark': { name: 'GitHub dark', mode: 'dark', bg: '#0d1117', sunk: '#1c232c', line: '#30363d', ink: '#e6edf3', mute: '#8d96a0', ramp: ['#1c232c', '#0e4429', '#006d32', '#26a641', '#39d353'], accent: '#ffa657', warm: '#ff7b72', cool: '#79c0ff', good: '#3fb950', pink: '#d2a8ff' },
  'github-light': { name: 'GitHub light', mode: 'light', bg: '#ffffff', sunk: '#ebedf0', line: '#d0d7de', ink: '#1f2328', mute: '#59636e', ramp: ['#ebedf0', '#9be9a8', '#40c463', '#30a14e', '#216e39'], accent: '#bc4c00', warm: '#cf222e', cool: '#0969da', good: '#1a7f37', pink: '#8250df' },
  gruvbox: { name: 'Gruvbox', mode: 'dark', bg: '#282828', sunk: '#3c3836', line: '#504945', ink: '#fbf1c7', mute: '#bdae93', ramp: ['#3c3836', '#6b5422', '#a5782a', '#d79921', '#fabd2f'], accent: '#8ec07c', warm: '#fb4934', cool: '#83a598', good: '#b8bb26', pink: '#d3869b' },
  dracula: { name: 'Dracula', mode: 'dark', bg: '#282a36', sunk: '#383a4c', line: '#4d5070', ink: '#f8f8f2', mute: '#a9afd1', ramp: ['#383a4c', '#5b4a86', '#8465bf', '#bd93f9', '#e0ccff'], accent: '#50fa7b', warm: '#ff5555', cool: '#8be9fd', good: '#50fa7b', pink: '#ff79c6' },
  nord: { name: 'Nord', mode: 'dark', bg: '#2e3440', sunk: '#3b4252', line: '#4c566a', ink: '#eceff4', mute: '#aeb8cb', ramp: ['#3b4252', '#4a6480', '#5e81ac', '#88c0d0', '#c3e6ee'], accent: '#ebcb8b', warm: '#bf616a', cool: '#8fbcbb', good: '#a3be8c', pink: '#b48ead' },
  gameboy: { name: 'Handheld', mode: 'light', bg: '#c4cfa1', sunk: '#aebb89', line: '#8b956d', ink: '#1f2a16', mute: '#414b30', ramp: ['#aebb89', '#8b956d', '#66714f', '#414b30', '#1f2a16'], accent: '#1f2a16', warm: '#414b30', cool: '#66714f', good: '#414b30', pink: '#66714f' },
  amber: { name: 'Amber terminal', mode: 'dark', bg: '#170e02', sunk: '#2a1b06', line: '#523609', ink: '#ffd28a', mute: '#c78c35', ramp: ['#2a1b06', '#5e3c08', '#9a620c', '#e09112', '#ffc355'], accent: '#fff0cf', warm: '#ff8a3d', cool: '#ffc355', good: '#ffd28a', pink: '#e09112' },
};
export const DEFAULT_DARK = 'tokyonight';
export const DEFAULT_LIGHT = 'daylight';
export const getTheme = (id) => (Object.hasOwn(themes, id) ? themes[id] : themes[DEFAULT_DARK]);
