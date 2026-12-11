export const colorDifference = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

// OKLab 轉線性 sRGB。超出色域就重新取樣，避免裁切改變色差。
function rgb([l, a, b]) {
  const x = (l + .3963377774*a + .2158037573*b)**3;
  const y = (l - .1055613458*a - .0638541728*b)**3;
  const z = (l - .0894841775*a - 1.291485548*b)**3;
  const channels = [4.0767416621*x - 3.3077115913*y + .2309699292*z,
    -1.2684380046*x + 2.6097574011*y - .3413193965*z,
    -.0041960863*x - .7034186147*y + 1.707614701*z];
  if (channels.some(v => v < 0 || v > 1)) return null;
  return 'rgb(' + channels.map(v => Math.round(255 * (v <= .0031308
    ? 12.92*v : 1.055*v**(1/2.4) - .055))).join(', ') + ')';
}

export function generateColors(level) {
  const delta = .023 + .092 * Math.exp(-(level - 1) / 8);
  for (let i = 0; i < 80; i++) {
    const hue = Math.random() * Math.PI * 2;
    const chroma = .045 + Math.random() * .07;
    const base = [.54 + Math.random() * .22, chroma * Math.cos(hue), chroma * Math.sin(hue)];
    const direction = Math.random() * Math.PI * 2;
    const target = [base[0] + delta * .8 * (Math.random() < .5 ? -1 : 1),
      base[1] + delta * .6 * Math.cos(direction), base[2] + delta * .6 * Math.sin(direction)];
    const main = rgb(base);
    const odd = rgb(target);
    if (main && odd && main !== odd) return { base: main, target: odd, delta: colorDifference(base, target), hue };
  }
  const l = .57 + Math.random() * .15;
  return { base: rgb([l, .025, -.02]), target: rgb([l + delta, .025, -.02]),
    delta, hue: Math.atan2(-.02, .025) + Math.PI * 2 };
}
