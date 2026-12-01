// 25 seconds per palette: a full cycle takes several minutes, not a flashing rainbow.
export function flowTheme(themes, seconds) {
  const phase = Math.max(0, seconds) / 25;
  const index = Math.floor(phase) % themes.length;
  const from = themes[index], to = themes[(index + 1) % themes.length];
  const raw = phase % 1, blend = raw * raw * (3 - 2 * raw);
  const rgb = (color) => [color >> 16 & 255, color >> 8 & 255, color & 255];
  const mix = (a,b) => rgb(a).map((value,i) => Math.round(value + (rgb(b)[i] - value) * blend));
  const hex = (values) => values.reduce((value, channel) => value * 256 + channel, 0);
  const primary = mix(from.colorHex,to.colorHex);
  const secondary = mix(from.colorHexSecondary,to.colorHexSecondary);
  const bright = mix(from.colorHexBright,to.colorHexBright);
  const css = (channels) => '#' + hex(channels).toString(16).padStart(6,'0');
  return {...from,id:'flow',name:'SPECTRUM_FLOW',color:css(primary),colorRgb:primary.join(', '),
    colorDarkRgb:primary.map(channel=>Math.round(channel*.22)).join(', '),colorHex:hex(primary),
    colorHexSecondary:hex(secondary),colorHexBright:hex(bright),colorSecondary:css(secondary),colorBright:css(bright)};
}
