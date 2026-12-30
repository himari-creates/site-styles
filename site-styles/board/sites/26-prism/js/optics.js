/* The physics, shared by the text, the 2D diagrams and the shader. Wavelengths are in nm. */
const Optics = (() => {
  const C = 299792.458; // km/s
  const RED = 656.3, VIOLET = 404.7;

  // nd: refractive index at 587.6 nm. V: Abbe number.
  const MATERIALS = {
    water: { name: "Water", nd: 1.333, V: 55.7, text: "The one that makes real rainbows. It barely splits light at all, but a sky full of raindrops adds up." },
    crown: { name: "Crown glass", nd: 1.5168, V: 64.2, text: "Windows, spectacles, camera lenses. Chosen because it keeps the colours together." },
    flint: { name: "Dense flint", nd: 1.7283, V: 28.4, text: "Heavy glass, traditionally made with lead. This is what you want for a prism: it pulls colours apart about five times harder than water." },
    diamond: { name: "Diamond", nd: 2.4175, V: 55.3, text: "Light goes through at less than half its usual speed. Its sparkle comes from trapping light more than from splitting it." },
    titanate: { name: "Strontium titanate", nd: 2.409, V: 13, text: "A lab-grown crystal once sold as fake diamond. It gave itself away by being far too colourful." },
  };

  // Cauchy's equation, fitted to nd and V
  const cauchy = ({ nd, V }, boost = 1) => {
    const B = ((nd - 1) / (V * (1 / 0.4861 ** 2 - 1 / 0.6563 ** 2))) * boost;
    return [nd - B / 0.5876 ** 2, B];
  };
  const index = (m, nm, boost) => { const [A, B] = cauchy(m, boost); return A + B / (nm / 1000) ** 2; };
  // what a pulse of light actually travels at
  const groupIndex = (m, nm) => { const [A, B] = cauchy(m); return A + (3 * B) / (nm / 1000) ** 2; };

  const bell = (x, m, s) => Math.exp(-0.5 * ((x - m) / s) ** 2);
  const weight = (nm) => [bell(nm, 605, 38) + 0.3 * bell(nm, 425, 20), bell(nm, 542, 34), bell(nm, 452, 26)];
  const mean = [0, 0, 0];
  for (let i = 0; i < 290; i++) weight(400.5 + i).forEach((v, k) => { mean[k] += v / 290; });

  const linear = (nm) => {
    const w = weight(nm).map((v, k) => v / mean[k]), top = Math.max(...w);
    return w.map((v) => v / top);
  };
  const css = (nm, alpha = 1) => `rgb(${linear(nm).map((v) => Math.round(255 * v ** (1 / 2.2))).join(" ")} / ${alpha})`;

  return { C, RED, VIOLET, MATERIALS, cauchy, index, groupIndex, mean, linear, css };
})();
