import { DecisionTreeEngine } from './core/gameEngine';
import { verifyLeafBoundTheorem } from './core/theoremSolver';
import { computeOptimalRoute } from './core/mathOracle';
import { SAMPLE_RICK_MORTY_TREE } from './data/sampleTree';
import { renderTreeSVG } from './ui/graphVisualizer';
import { buildFallbackSceneDataUri } from './ui/sceneArt';
import { soundFX } from './ui/soundEffects';

const engine = new DecisionTreeEngine(SAMPLE_RICK_MORTY_TREE);
const boundInfo = verifyLeafBoundTheorem(SAMPLE_RICK_MORTY_TREE);
const totalVertices = Object.keys(SAMPLE_RICK_MORTY_TREE.vertices).length;
const internalVertices = totalVertices - boundInfo.leafCount;
const optimalInfo = computeOptimalRoute(SAMPLE_RICK_MORTY_TREE);

// Estado del Oráculo del Teorema 2 (1 consulta por partida)
let oracleCharges = 1;
let oracleMessage: string | null = null;

// El árbol matemático permanece oculto por defecto para conservar la experiencia de juego
let showMathInspector = false;

const app = document.querySelector<HTMLDivElement>('#app')!;
const BASE = import.meta.env.BASE_URL;

function uiIcon(path: string, alt: string, size = 26): string {
  return `<img src="${BASE}assets/ui/${path}" alt="${alt}" style="width:${size}px; height:${size}px; object-fit:contain; vertical-align:middle; flex-shrink:0; transform:scale(1.25);" onerror="this.style.display='none'" />`;
}

function render(): void {
  const snap = engine.getSnapshot();
  const v = snap.currentVertex;
  const energyPct = Math.max(0, Math.min(100, v.state.energy));
  const energyColor = energyPct > 40 ? '#39ff14' : energyPct > 0 ? '#facc15' : '#ef4444';
  const phiHolds = v.state.energy > 0 && v.state.hasPortalFluid === 1;

  // Fondo de escena: usa imagen en public/assets/ si existe o el arte SVG dinámico
  const fallbackBg = buildFallbackSceneDataUri(v);
  const assetUrl = v.narrative.imageAsset
    ? `${BASE}${v.narrative.imageAsset.replace(/^\//, '')}`
    : '';

  // Retrato dinámico del personaje según el estado de la partida
  const portraitFile = snap.isGameOver
    ? snap.hasWon
      ? 'portraits/morty_celebrating.png'
      : 'portraits/rick_panic.png'
    : v.state.energy >= 50
    ? 'portraits/rick_smug.png'
    : 'portraits/rick_neutral.png';

  const fluidIconFile =
    v.state.hasPortalFluid === 1 ? 'icons/icon_fluid_ok.png' : 'icons/icon_fluid_empty.png';

  // Cápsulas verticales ultra compactas de ciudades/dimensiones recorridas
  const sidebarStepsHtml = Array.from({ length: boundInfo.height + 1 }, (_, stepIdx) => {
    const visitedId = snap.pathHistory[stepIdx];
    const isCurrent = stepIdx === snap.pathHistory.length - 1;

    if (visitedId) {
      const stepVertex = SAMPLE_RICK_MORTY_TREE.vertices[visitedId];
      const cleanName = stepVertex.narrative.title
        .replace(/^VICTORIA:\s*/i, '')
        .replace(/^DERROTA:\s*/i, '');

      const badgeBg = stepVertex.isLeaf
        ? stepVertex.winValue === 1
          ? '#15803d'
          : '#b91c1c'
        : isCurrent
        ? '#166534'
        : '#1e293b';

      return `
        <div title="${cleanName}" style="display:flex; flex-direction:column; align-items:center; gap:1px;">
          <div style="
            width:28px; height:28px; border-radius:50%;
            background:${badgeBg};
            border:2px solid ${isCurrent ? '#39ff14' : '#0f172a'};
            box-shadow:${isCurrent ? '0 0 8px #39ff14' : '0 1px 3px rgba(0,0,0,0.4)'};
            display:flex; align-items:center; justify-content:center;
            color:#f8fafc; font-weight:900; font-size:0.78rem;
          ">
            ${stepVertex.isLeaf ? (stepVertex.winValue === 1 ? '&#10004;' : '&#10008;') : stepIdx + 1}
          </div>
          <span style="
            font-size:0.56rem; font-weight:800; color:#0f172a; text-align:center; max-width:68px; line-height:1.05;
            white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
          ">
            ${cleanName}
          </span>
        </div>
      `;
    }

    return `
      <div style="display:flex; flex-direction:column; align-items:center; gap:1px; opacity:0.45;">
        <div style="
          width:22px; height:22px; border-radius:50%;
          background:#cbd5e1; border:1.5px dashed #475569;
          display:flex; align-items:center; justify-content:center;
          color:#334155; font-weight:800; font-size:0.65rem;
        ">
          ?
        </div>
        <span style="font-size:0.54rem; font-weight:700; color:#334155;">Salto ${stepIdx + 1}</span>
      </div>
    `;
  }).join('');

  app.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap');
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        overflow: hidden;
        background: #090d16;
      }
      .comic-title {
        font-family: 'Bangers', 'Impact', system-ui, sans-serif;
        letter-spacing: 0.06em;
      }
      .comic-body {
        font-family: 'Comic Neue', 'Trebuchet MS', system-ui, sans-serif;
      }
      .choice-plate {
        background: #17253b;
        color: #f8fafc;
        border: 3.5px solid #090d16;
        box-shadow: 0 5px 0 #090d16;
        transition: transform 0.12s ease, background 0.12s ease, border-color 0.12s ease;
      }
      .choice-plate:hover {
        background: #1e3a5f;
        border-color: #39ff14;
        transform: translateY(-2px);
      }
      .choice-plate:active {
        transform: translateY(2px);
        box-shadow: 0 1px 0 #090d16;
      }

      /* === DISEÑO RESPONSIVO PARA MÓVILES === */
      @media (max-width: 820px) {
        html, body {
          height: auto !important;
          min-height: 100dvh !important;
          overflow-x: hidden !important;
          overflow-y: auto !important;
        }

        #game-stage {
          height: auto !important;
          min-height: 100dvh !important;
          width: 100% !important;
          padding: 10px !important;
          gap: 10px !important;
          overflow: visible !important;
          box-sizing: border-box !important;
        }

        #game-stage > header {
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 8px !important;
        }

        #game-stage > header > div:first-child {
          padding: 8px 12px !important;
          gap: 12px !important;
          justify-content: space-between !important;
        }

        #game-stage > header > div:first-child > div:first-child > div:last-child {
          width: 120px !important;
        }

        #game-stage > header > div:last-child {
          display: grid !important;
          grid-template-columns: 1fr 1fr !important;
          gap: 6px !important;
          width: 100% !important;
        }

        #game-stage > header > div:last-child > div:first-child {
          grid-column: 1 / -1 !important;
          order: -1 !important;
          justify-content: center !important;
          padding: 6px 14px !important;
        }

        #game-stage > header > div:last-child > div:first-child .comic-title {
          font-size: 1.3rem !important;
        }

        #btn-oracle-hint,
        #btn-toggle-math {
          padding: 9px 8px !important;
          font-size: 0.8rem !important;
          text-align: center !important;
        }

        #btn-toggle-sound,
        #btn-reset {
          padding: 8px !important;
          font-size: 0.85rem !important;
        }

        #game-stage > div {
          flex-direction: column !important;
          align-items: stretch !important;
          gap: 10px !important;
          margin: 0 !important;
          flex: none !important;
        }

        #game-stage aside {
          width: 100% !important;
          display: flex !important;
          flex-direction: column !important;
          border-radius: 10px !important;
        }

        #game-stage aside > div:first-child {
          display: flex !important;
          justify-content: space-between !important;
          align-items: center !important;
          padding: 3px 10px !important;
        }

        #game-stage aside > div:last-child {
          flex-direction: row !important;
          justify-content: space-around !important;
          align-items: flex-start !important;
          padding: 5px 4px !important;
          gap: 2px !important;
          overflow-x: auto !important;
        }

        #game-stage aside > div:last-child > div > div:first-child {
          width: 26px !important;
          height: 26px !important;
          font-size: 0.75rem !important;
          border-width: 2px !important;
        }

        #game-stage aside > div:last-child span {
          font-size: 0.56rem !important;
          max-width: 54px !important;
        }

        #game-stage section {
          width: 100% !important;
          max-width: 100% !important;
          height: auto !important;
          max-height: none !important;
          padding: 10px !important;
        }

        #tree-canvas {
          overflow-x: auto !important;
          -webkit-overflow-scrolling: touch !important;
        }

        #tree-canvas svg {
          min-width: 620px !important;
          height: 240px !important;
        }

        #game-stage > footer {
          padding-top: 0 !important;
          display: flex !important;
          flex-direction: column !important;
        }

        #game-stage > footer > div:first-child {
          position: relative !important;
          top: auto !important;
          left: auto !important;
          align-self: flex-start !important;
          margin-bottom: -14px !important;
          margin-left: 8px !important;
          padding: 5px 16px 5px 48px !important;
          min-height: 34px !important;
          max-width: calc(100% - 16px) !important;
          box-sizing: border-box !important;
        }

        #game-stage > footer > div:first-child > div:first-child {
          width: 42px !important;
          height: 42px !important;
        }

        #game-stage > footer > div:first-child .comic-title {
          font-size: 1.15rem !important;
          line-height: 1.1 !important;
        }

        #game-stage > footer > div:last-child {
          padding: 22px 14px 14px !important;
        }

        #game-stage > footer > div:last-child p.comic-body {
          font-size: 1.02rem !important;
          line-height: 1.38 !important;
          margin-bottom: 12px !important;
        }

        #game-stage > footer > div:last-child > div {
          grid-template-columns: 1fr !important;
          gap: 10px !important;
        }

        #btn-0,
        #btn-1 {
          min-height: 56px !important;
          padding: 12px 14px !important;
          font-size: 1.2rem !important;
        }

        #game-stage > footer > div:last-child > div > div.comic-title {
          font-size: 1.15rem !important;
          padding: 12px 14px !important;
          min-height: auto !important;
          text-align: center !important;
          width: 100% !important;
          box-sizing: border-box !important;
        }

        #btn-play-again,
        #btn-reveal-tree {
          width: 100% !important;
          min-height: 52px !important;
          padding: 12px !important;
          font-size: 1.15rem !important;
        }
      }
    </style>

    <div id="game-stage" style="
      position:relative;
      height:100vh;
      width:100vw;
      background-color:#090d16;
      background-image: ${assetUrl ? `url('${assetUrl}'), ` : ''}url('${fallbackBg}');
      background-size: cover;
      background-position: center;
      display:flex;
      flex-direction:column;
      justify-content:space-between;
      padding:12px 20px;
      box-sizing:border-box;
      overflow:hidden;
    ">
      <!-- CAPA SUPERIOR: HUD Y BOTONES -->
      <header style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; z-index:10; flex-shrink:0;">
        <!-- MEDIDORES DE PISTOLA DE PORTALES -->
        <div style="
          background:rgba(15, 23, 42, 0.92);
          border:3px solid #090d16;
          border-radius:12px;
          padding:12px 20px; box-shadow:0 5px 0 #090d16; display:flex; align-items:center; gap:20px;
        ">
          <div>
            <div style="font-size:0.84rem; font-weight:800; color:#94a3b8; text-transform:uppercase; margin-bottom:3px; display:flex; align-items:center; gap:6px;">
              ${uiIcon('icons/icon_energy_bolt.png', 'Energía', 30)}
              <span>Energ&iacute;a Pistola: <span style="color:${energyColor};">${v.state.energy}%</span></span>
            </div>
            <div style="width:175px; height:12px; background:#1e293b; border:2px solid #090d16; border-radius:999px; overflow:hidden;">
              <div style="width:${energyPct}%; height:100%; background:${energyColor}; transition:width 0.25s ease;"></div>
            </div>
          </div>

          <div style="border-left:2px solid #334155; padding-left:12px;">
            <div style="font-size:0.84rem; font-weight:800; color:#94a3b8; text-transform:uppercase; margin-bottom:2px; display:flex; align-items:center; gap:6px;">
              ${uiIcon(fluidIconFile, 'Fluido', 30)}
              <span>Fluido Dimensional</span>
            </div>
            <div style="font-weight:900; font-size:1.02rem; color:${v.state.hasPortalFluid === 1 ? '#39ff14' : '#f87171'};">
              ${v.state.hasPortalFluid === 1 ? 'CARGADO (LISTO)' : 'FRASCO VAC&Iacute;O'}
            </div>
          </div>
        </div>

        <!-- INSIGNIA DERECHA ESTILO PORTAL + CONTROLES -->
        <div style="display:flex; align-items:center; gap:10px;">
          <div style="
            background: radial-gradient(circle at 30% 30%, #0284c7, #1e3a8a);
            border:3px solid #39ff14;
            box-shadow: 0 0 14px rgba(57, 255, 20, 0.5), 0 4px 0 #090d16;
            border-radius:999px;
            padding:9px 24px; display:flex; align-items:center; gap:10px;
          ">
            ${uiIcon('icons/icon_portal_gun.png', 'Pistola de Portales', 44)}
            <span class="comic-title" style="font-size:1.65rem; color:#f8fafc; text-shadow:2px 2px 0 #090d16;">
              PARADOJA DIMENSIONAL
            </span>
          </div>

          <button id="btn-oracle-hint" ${oracleCharges === 0 ? 'disabled' : ''} title="Consulta el Teorema 2 (v ∈ G) sin revelar el árbol" style="
            background:${oracleCharges > 0 ? '#581c87' : '#1e293b'};
            color:${oracleCharges > 0 ? '#f3e8ff' : '#64748b'};
            border:2.5px solid #090d16;
            box-shadow:0 3px 0 #090d16;
            padding:11px 16px;
            border-radius:10px;
            font-weight:800;
            font-size:0.95rem;
            display:inline-flex;
            align-items:center;
            justify-content:center;
            gap:6px;
            cursor:${oracleCharges > 0 ? 'pointer' : 'not-allowed'};
          ">
            ${uiIcon('icons/icon_sensor_t2.png', 'Sensor', 32)}
            <span>Sensor Teorema 2 (${oracleCharges})</span>
          </button>

          <button id="btn-toggle-math" style="
            background:${showMathInspector ? '#0284c7' : '#17253b'};
            color:#f8fafc;
            border:2.5px solid #090d16;
            box-shadow:0 3px 0 #090d16;
            padding:11px 18px; border-radius:10px; font-weight:800; font-size:0.95rem;
            display:inline-flex;
            align-items:center;
            justify-content:center;
            gap:6px;
            cursor:pointer;
          ">
            ${uiIcon('icons/icon_graph_mode.png', 'Grafo', 32)}
            <span>${showMathInspector ? 'Ocultar Grafo' : 'Modo Matem&aacute;tico'}</span>
          </button>

          <button id="btn-toggle-sound" title="Activar o silenciar efectos de sonido" style="
            background:#17253b;
            color:#39ff14;
            border:2.5px solid #090d16;
            box-shadow:0 3px 0 #090d16;
            padding:11px 15px;
            border-radius:10px;
            font-weight:800;
            font-size:0.95rem;
            cursor:pointer;
          ">
            ${soundFX.isMuted() ? '&#128263;' : '&#128266;'}
          </button>

          <button id="btn-reset" style="
            background:#17253b;
            color:#fde047;
            border:2.5px solid #090d16;
            box-shadow:0 3px 0 #090d16;
            padding:11px 18px; border-radius:10px; font-weight:800; font-size:0.95rem;
            cursor:pointer;
          ">
            &#8634; Reiniciar
          </button>
        </div>
      </header>

      <!-- ZONA CENTRAL FLEXIBLE: BARRA LATERAL + VISOR MATEMÁTICO -->
      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:16px;
        margin:4px 0;
        z-index:10;
        flex:1;
        min-height:0;
      ">
        <!-- BARRA VERTICAL IZQUIERDA COMPACTA DE RUTA -->
        <aside style="
          width:78px;
          background:rgba(220, 252, 231, 0.94);
          border:2.5px solid #090d16;
          border-radius:12px;
          box-shadow:0 4px 0 #090d16;
          overflow:hidden;
          flex-shrink:0;
          align-self:center;
        ">
          <div style="
            background:#17253b;
            color:#39ff14;
            padding:3px 4px;
            text-align:center;
            border-bottom:2.5px solid #090d16;
          ">
            <div class="comic-title" style="font-size:0.92rem; line-height:1;">RUTA</div>
            <div style="font-size:0.58rem; color:#94a3b8; font-weight:700;">${snap.depth}/${boundInfo.height}</div>
          </div>

          <div style="padding:5px 3px; display:flex; flex-direction:column; gap:4px; align-items:center;">
            ${sidebarStepsHtml}
          </div>
        </aside>

        <!-- PANEL FLOTANTE DE GRAFO Y TEOREMAS (SOLO AL ACTIVAR MODO MATEMÁTICO) -->
        ${
          showMathInspector
            ? `
              <section style="
                flex:1;
                max-width:860px;
                height:100%;
                max-height:395px;
                margin:0 auto;
                background:rgba(15, 23, 42, 0.96);
                border:3px solid #090d16;
                border-radius:14px;
                box-shadow:0 6px 0 #090d16;
                padding:12px 16px;
                color:#f8fafc;
                display:flex;
                flex-direction:column;
                justify-content:space-between;
                box-sizing:border-box;
              ">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px; flex-shrink:0;">
                  <strong style="color:#38bdf8; font-size:1.15rem;">Modelo Formal T = (V, E, r) &middot; V&eacute;rtice ${v.id}</strong>
                  <div style="display:flex; gap:10px; font-size:0.72rem; color:#cbd5e1;">
                    <span><span style="color:#39ff14;">&#9679;</span> Actual</span>
                    <span><span style="color:#38bdf8;">&#9679;</span> Visitado</span>
                    <span><span style="color:#4ade80;">&#9679;</span> Victoria</span>
                    <span><span style="color:#f87171;">&#9679;</span> Derrota</span>
                  </div>
                </div>

                <div id="tree-canvas" style="flex:1; min-height:0; margin-bottom:8px;"></div>

                <div style="background:#020617; border:1px solid #334155; border-radius:6px; padding:7px 12px; font-family:monospace; font-size:0.78rem; line-height:1.45; flex-shrink:0;">
                  <div>
                    <strong>Estado:</strong> S(${v.id}) = (${v.state.energy}, ${v.state.hasPortalFluid}) &middot; &Phi;(${v.id}) = ${phiHolds ? '1' : '0'} &middot; |V| = ${totalVertices} (|V<sub>I</sub>|=${internalVertices}, |L|=${boundInfo.leafCount})
                  </div>
                  <div>
                    <strong>Teorema 1:</strong> |L| = ${boundInfo.leafCount} &le; 2<sup>${boundInfo.height}</sup> = ${boundInfo.maxTheoreticalLeaves} (${boundInfo.holds ? 'CUMPLE' : 'FALLA'})
                    &nbsp;|&nbsp;
                    <strong>Teorema 2:</strong> &iquest;${v.id} &isin; G? &rarr; <span style="color:${snap.canStillWin ? '#4ade80' : '#f87171'}; font-weight:bold;">${snap.canStillWin ? 'S&Iacute;' : 'NO'}</span> (&eta;=${snap.remainingWinningPaths})
                  </div>
                </div>
              </section>
            `
            : '<div></div>'
        }
      </div>

      <!-- CAJA DE DIÁLOGO INFERIOR CON BOTONES GRANDES ESTILO CÓMIC -->
      <footer style="max-width:1280px; width:100%; margin:0 auto; position:relative; padding-top:26px; z-index:10; flex-shrink:0;">
        <!-- PLACA DE PERSONAJE / DIMENSIÓN SUPERPUESTA -->
        <div style="
          position:absolute;
          top:0;
          left:20px;
          background:#17253b;
          border:3px solid #090d16;
          border-radius:999px;
          padding:7px 28px 7px 68px; box-shadow:0 4px 0 #090d16; display:flex; align-items:center; min-height:42px;
          z-index:2;
        ">
          <div style="
            position:absolute;
            left:-4px;
            width:58px; height:58px;
            border-radius:50%;
            background:radial-gradient(circle, #bef264 15%, #39ff14 55%, #15803d 100%);
            border:3px solid #090d16;
            overflow:hidden;
            display:flex;
            align-items:center;
            justify-content:center;
            box-shadow:0 2px 0 #090d16;
          ">
            <img src="${BASE}assets/ui/${portraitFile}" alt="Personaje" style="width:100%; height:100%; object-fit:cover;" />
          </div>

          <span class="comic-title" style="font-size:1.55rem; color:#f8fafc; text-shadow:2px 2px 0 #090d16;">
            ${v.narrative.title}
          </span>
        </div>

        <!-- CUADRO DE DIÁLOGO AMARILLO ESTILO CÓMIC -->
        <div style="
          background:#fef08a;
          color:#090d16;
          border:3.5px solid #090d16;
          border-radius:14px;
          padding:32px 28px 20px;
          box-shadow:0 6px 0 #090d16;
        ">
          ${
            oracleMessage
              ? `<div style="
                   background:#1e1b4b;
                   color:#e0e7ff;
                   border:2.5px solid #090d16;
                   border-radius:10px;
                   padding:8px 14px;
                   margin-bottom:10px;
                   font-size:0.92rem;
                   font-weight:700;
                 ">
                   ${oracleMessage}
                 </div>`
              : ''
          }

          <p class="comic-body" style="
            margin:0 0 18px; font-size:1.25rem; line-height:1.42;
            font-weight:700;
            color:#1e293b;
          ">
            "${v.narrative.description}"
          </p>

          ${
            !snap.isGameOver
              ? `
                <div style="display:grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap:14px;">
                  <button id="btn-0" class="choice-plate comic-title" style="
                    padding:20px 28px; min-height:88px; border-radius:14px; font-size:1.75rem; letter-spacing:0.04em;
                    line-height:1.2;
                    cursor:pointer;
                    text-align:center;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                  ">
                    ${v.narrative.option0Label}
                  </button>

                  <button id="btn-1" class="choice-plate comic-title" style="
                    padding:20px 28px; min-height:88px; border-radius:14px; font-size:1.75rem; letter-spacing:0.04em;
                    line-height:1.2;
                    cursor:pointer;
                    text-align:center;
                    display:flex;
                    align-items:center;
                    justify-content:center;
                  ">
                    ${v.narrative.option1Label}
                  </button>
                </div>
              `
              : `
                <div style="display:flex; flex-wrap:wrap; justify-content:center; align-items:center; gap:14px;">
                  <div class="comic-title" style="
                    background:${snap.hasWon ? '#15803d' : '#991b1b'};
                    color:#f8fafc;
                    border:3px solid #090d16;
                    padding:16px 28px; min-height:76px; border-radius:14px; font-size:1.65rem; display:flex; align-items:center;
                    text-shadow:2px 2px 0 #090d16;
                  ">
                    ${snap.hasWon ? `&#10004; ¡VICTORIA! (Energía: ${v.state.energy}% / Óptimo e*=${optimalInfo.maxWinningEnergy}%)` : '&#10008; ¡ATRAPADOS EN LA DIMENSIÓN!'}
                  </div>

                  <button id="btn-play-again" class="choice-plate comic-title" style="
                    padding:18px 30px; min-height:76px; border-radius:14px; font-size:1.55rem;
                    cursor:pointer;
                  ">
                    &#8634; INTENTAR OTRA RUTA
                  </button>

                  ${
                    !showMathInspector
                      ? `<button id="btn-reveal-tree" class="choice-plate comic-title" style="
                           padding:18px 28px; min-height:76px; border-radius:14px; font-size:1.45rem;
                           color:#38bdf8;
                           display:inline-flex;
                           align-items:center;
                           gap:8px;
                           cursor:pointer;
                         ">
                           ${uiIcon('icons/icon_graph_mode.png', 'Grafo', 34)}
                           <span>VER RUTA EN EL GRAFO</span>
                         </button>`
                      : ''
                  }
                </div>
              `
          }
        </div>
      </footer>
    </div>
  `;

  if (showMathInspector) {
    const treeContainer = document.getElementById('tree-canvas');
    if (treeContainer) {
      renderTreeSVG(treeContainer, SAMPLE_RICK_MORTY_TREE, v.id, snap.pathHistory);
    }
  }

  document.getElementById('btn-oracle-hint')?.addEventListener('click', () => {
    if (oracleCharges <= 0) return;
    const currentSnap = engine.getSnapshot();
    oracleCharges -= 1;
    oracleMessage = currentSnap.canStillWin
      ? `SENSOR TEOREMA 2: ¡Aún hay esperanza! El vértice actual pertenece a G (existen ${currentSnap.remainingWinningPaths} rutas ganadoras en este subárbol).`
      : `SENSOR TEOREMA 2: ¡Alerta crítica! Entraste en una rama sin salida (v ∉ G, η(v) = 0). Ninguna decisión futura lleva a W(l) = 1.`;
    soundFX.playPortalJump(1);
    render();
  });

  document.getElementById('btn-toggle-math')?.addEventListener('click', () => {
    showMathInspector = !showMathInspector;
    render();
  });

  document.getElementById('btn-reveal-tree')?.addEventListener('click', () => {
    showMathInspector = true;
    render();
  });

  document.getElementById('btn-toggle-sound')?.addEventListener('click', () => {
    soundFX.toggleMute();
    render();
  });

  document.getElementById('btn-reset')?.addEventListener('click', () => {
    oracleCharges = 1;
    oracleMessage = null;
    soundFX.playReset();
    engine.reset();
    render();
  });

  document.getElementById('btn-play-again')?.addEventListener('click', () => {
    oracleCharges = 1;
    oracleMessage = null;
    soundFX.playReset();
    engine.reset();
    render();
  });

  document.getElementById('btn-0')?.addEventListener('click', () => {
    engine.makeDecision(0);
    const nextSnap = engine.getSnapshot();
    if (nextSnap.isGameOver) {
      nextSnap.hasWon ? soundFX.playVictory() : soundFX.playDefeat();
    } else {
      soundFX.playPortalJump(0);
    }
    render();
  });

  document.getElementById('btn-1')?.addEventListener('click', () => {
    engine.makeDecision(1);
    const nextSnap = engine.getSnapshot();
    if (nextSnap.isGameOver) {
      nextSnap.hasWon ? soundFX.playVictory() : soundFX.playDefeat();
    } else {
      soundFX.playPortalJump(1);
    }
    render();
  });
}

render();
