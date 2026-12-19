// Dynamic cyberpunk color palettes & CSS theme variable synchronization.

export const COLOR_THEMES = [
  {
    id: 'cyan',
    name: 'CYBER_CYAN',
    color: '#00f0ff',
    colorRgb: '6, 182, 212',
    colorDarkRgb: '8, 47, 73',
    colorHex: 0x00f0ff,
    colorHexSecondary: 0x00a8ff,
    colorHexBright: 0xa5f3fc,
    colorSecondary: '#00a8ff',
    colorBright: '#a5f3fc',
    bgClass: 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
  },
  {
    id: 'green',
    name: 'MATRIX_GREEN',
    color: '#00ff66',
    colorRgb: '16, 185, 129',
    colorDarkRgb: '6, 78, 59',
    colorHex: 0x00ff66,
    colorHexSecondary: 0x059669,
    colorHexBright: 0xa7f3d0,
    colorSecondary: '#059669',
    colorBright: '#a7f3d0',
    bgClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
  },
  {
    id: 'pink',
    name: 'NEON_PINK',
    color: '#ff0055',
    colorRgb: '244, 63, 94',
    colorDarkRgb: '76, 5, 25',
    colorHex: 0xff0055,
    colorHexSecondary: 0xff00aa,
    colorHexBright: 0xfecdd3,
    colorSecondary: '#ff00aa',
    colorBright: '#fecdd3',
    bgClass: 'bg-pink-500/20 border-pink-400 text-pink-300'
  },
  {
    id: 'purple',
    name: 'VOLTAGE_PURPLE',
    color: '#d946ef',
    colorRgb: '217, 70, 239',
    colorDarkRgb: '74, 4, 78',
    colorHex: 0xd946ef,
    colorHexSecondary: 0x8b5cf6,
    colorHexBright: 0xf5d0fe,
    colorSecondary: '#8b5cf6',
    colorBright: '#f5d0fe',
    bgClass: 'bg-fuchsia-500/20 border-fuchsia-400 text-fuchsia-300'
  },
  {
    id: 'orange',
    name: 'SYNTH_ORANGE',
    color: '#ff9900',
    colorRgb: '245, 158, 11',
    colorDarkRgb: '120, 53, 4',
    colorHex: 0xff9900,
    colorHexSecondary: 0xf97316,
    colorHexBright: 0xffedd5,
    colorSecondary: '#f97316',
    colorBright: '#ffedd5',
    bgClass: 'bg-amber-500/20 border-amber-400 text-amber-300'
  },
  {
    id: 'red',
    name: 'HELLFIRE_RED',
    color: '#ef4444',
    colorRgb: '239, 68, 68',
    colorDarkRgb: '69, 10, 10',
    colorHex: 0xef4444,
    colorHexSecondary: 0x991b1b,
    colorHexBright: 0xfecaca,
    colorSecondary: '#991b1b',
    colorBright: '#fecaca',
    bgClass: 'bg-red-500/20 border-red-400 text-red-300'
  },
  {
    id: 'yellow',
    name: 'AMBER_GOLD',
    color: '#eab308',
    colorRgb: '234, 179, 8',
    colorDarkRgb: '66, 32, 6',
    colorHex: 0xeab308,
    colorHexSecondary: 0xb45309,
    colorHexBright: 0xfef08a,
    colorSecondary: '#b45309',
    colorBright: '#fef08a',
    bgClass: 'bg-yellow-500/20 border-yellow-400 text-yellow-300'
  },
  {
    id: 'blue',
    name: 'COBALT_BLUE',
    color: '#3b82f6',
    colorRgb: '59, 130, 246',
    colorDarkRgb: '30, 58, 138',
    colorHex: 0x3b82f6,
    colorHexSecondary: 0x1d4ed8,
    colorHexBright: 0xbfdbfe,
    colorSecondary: '#1d4ed8',
    colorBright: '#bfdbfe',
    bgClass: 'bg-blue-500/20 border-blue-400 text-blue-300'
  },
  {
    id: 'white',
    name: 'CHROME_WHITE',
    color: '#ffffff',
    colorRgb: '255, 255, 255',
    colorDarkRgb: '30, 41, 59',
    colorHex: 0xffffff,
    colorHexSecondary: 0x94a3b8,
    colorHexBright: 0xf8fafc,
    colorSecondary: '#94a3b8',
    colorBright: '#f8fafc',
    bgClass: 'bg-slate-300/20 border-slate-300 text-slate-100'
  },
  {
    id: 'lime',
    name: 'TOXIC_LIME',
    color: '#a3e635',
    colorRgb: '163, 230, 53',
    colorDarkRgb: '40, 87, 6',
    colorHex: 0xa3e635,
    colorHexSecondary: 0x4d7c0f,
    colorHexBright: 0xecfccb,
    colorSecondary: '#4d7c0f',
    colorBright: '#ecfccb',
    bgClass: 'bg-lime-500/20 border-lime-400 text-lime-300'
  }
];

export function applyCSSThemeVariables(theme) {
  document.documentElement.style.setProperty('--theme-color', theme.color);
  document.documentElement.style.setProperty('--theme-color-rgb', theme.colorRgb);
  document.documentElement.style.setProperty('--theme-color-dark-rgb', theme.colorDarkRgb);
}
