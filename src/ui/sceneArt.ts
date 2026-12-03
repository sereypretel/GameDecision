import { Vertex } from '../core/types';

/**
 * Genera un fondo ilustrado SVG estilo cómic sci-fi acorde al estado S(v) = (e, p)
 * y al tipo de escenario (garaje, portal verde, peligro o derrota).
 */
export function buildFallbackSceneDataUri(vertex: Vertex): string {
  const isVictory = vertex.isLeaf && vertex.winValue === 1;
  const isDefeat = vertex.isLeaf && vertex.winValue === 0;
  const hasFluid = vertex.state.hasPortalFluid === 1;

  const skyTop = isDefeat ? '#2a0808' : isVictory ? '#052e16' : hasFluid ? '#062c2b' : '#131b2e';
  const skyBottom = isDefeat ? '#450a0a' : isVictory ? '#064e3b' : '#1e293b';
  const portalCore = isDefeat ? '#ef4444' : '#39ff14';
  const portalRing = isDefeat ? '#f87171' : '#86efac';

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 720">',
    '  <defs>',
    '    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">',
    `      <stop offset="0%" stop-color="${skyTop}"/>`,
    `      <stop offset="100%" stop-color="${skyBottom}"/>`,
    '    </linearGradient>',
    '    <radialGradient id="portalGlow" cx="50%" cy="42%" r="36%">',
    `      <stop offset="0%" stop-color="${portalCore}" stop-opacity="0.75"/>`,
    `      <stop offset="55%" stop-color="${portalRing}" stop-opacity="0.22"/>`,
    `      <stop offset="100%" stop-color="${skyBottom}" stop-opacity="0"/>`,
    '    </radialGradient>',
    '  </defs>',
    '  <rect width="1280" height="720" fill="url(#sky)"/>',
    '  <circle cx="180" cy="110" r="2.5" fill="#e2e8f0" opacity="0.7"/>',
    '  <circle cx="340" cy="80" r="3" fill="#bef264" opacity="0.8"/>',
    '  <circle cx="960" cy="130" r="2.5" fill="#e2e8f0" opacity="0.7"/>',
    '  <circle cx="1120" cy="95" r="3.5" fill="#38bdf8" opacity="0.75"/>',
    '  <circle cx="820" cy="190" r="2" fill="#fde047" opacity="0.8"/>',
    '  <rect width="1280" height="720" fill="url(#portalGlow)"/>',
    '  <g transform="translate(640, 290)">',
    `    <ellipse cx="0" cy="0" rx="195" ry="155" fill="none" stroke="${portalCore}" stroke-width="10" stroke-dasharray="32 14" opacity="0.85"/>`,
    `    <ellipse cx="0" cy="0" rx="145" ry="112" fill="none" stroke="${portalRing}" stroke-width="7" stroke-dasharray="22 12" opacity="0.9"/>`,
    `    <ellipse cx="0" cy="0" rx="92" ry="70" fill="${portalCore}" opacity="0.25"/>`,
    '    <ellipse cx="0" cy="0" rx="48" ry="36" fill="#ecfccb" opacity="0.55"/>',
    '  </g>',
    '  <path d="M0 540 L140 500 L260 530 L410 475 L560 525 L730 480 L890 520 L1060 470 L1280 515 L1280 720 L0 720 Z" fill="#090d16" opacity="0.88"/>',
    '  <path d="M0 595 Q 320 560, 640 595 T 1280 585 L1280 720 L0 720 Z" fill="#020617"/>',
    '</svg>'
  ].join('\n');

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
