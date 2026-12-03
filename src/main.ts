import { DecisionTreeEngine } from './core/gameEngine';
import { verifyLeafBoundTheorem } from './core/theoremSolver';
import { SAMPLE_RICK_MORTY_TREE } from './data/sampleTree';
import { renderTreeSVG } from './ui/graphVisualizer';
import { buildFallbackSceneDataUri } from './ui/sceneArt';

const engine = new DecisionTreeEngine(SAMPLE_RICK_MORTY_TREE);
const boundInfo = verifyLeafBoundTheorem(SAMPLE_RICK_MORTY_TREE);
const totalVertices = Object.keys(SAMPLE_RICK_MORTY_TREE.vertices).length;
const internalVertices = totalVertices - boundInfo.leafCount;

// El árbol matemático permanece oculto por defecto para conservar la experiencia de juego
let showMathInspector = false;

const app = document.querySelector<HTMLDivElement>('#app')!;

function render(): void {
  const snap = engine.getSnapshot();
  const v = snap.currentVertex;
  const energyPct = Math.max(0, Math.min(100, v.state.energy));
  const energyColor = energyPct > 40 ? '#39ff14' : energyPct > 0 ? '#facc15' : '#ef4444';
  const phiHolds = v.state.energy > 0 && v.state.hasPortalFluid === 1;

  // Fondo de escena: usa imagen en public/assets/ si existe o el arte SVG dinámico
  const fallbackBg = buildFallbackSceneDataUri(v);
  const assetUrl = v.narrative.imageAsset
    ? `${import.meta.env.BASE_URL}${v.narrative.imageAsset.replace(/^\//, '')}`
    : '';

  // Cápsulas verticales de ciudades/dimensiones recorridas (estilo barra lateral izquierda)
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
        <div title="${cleanName}" style="display:flex; flex-direction:column; align-items:center; gap:4px;">
          <div style="
            width:52px; height:52px; border-radius:50%;
            background:${badgeBg};
            border:3px solid ${isCurrent ? '#39ff14' : '#0f172a'};
            box-shadow:${isCurrent ? '0 0 14px #39ff14' : '0 3px 6px rgba(0,0,0,0.4)'};
            display:flex; align-items:center; justify-content:center;
            color:#f8fafc; font-weight:900; font-size:1.1rem;
          ">
            ${stepVertex.isLeaf ? (stepVertex.winValue === 1 ? '&#10004;' : '&#10008;') : stepIdx + 1}
          </div>
          <span style="
            font-size:0.68rem; font-weight:800; color:#0f172a; text-align:center;
            max-width:86px; line-height:1.15;
            display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;
          ">
            ${cleanName}
          </span>
        </div>
      `;
    }

    // Espacio pendiente de salto dimensional
    return `
      <div style="display:flex; flex-direction:column; align-items:center; gap:4px; opacity:0.45;">
        <div style="
          width:46px; height:46px; border-radius:50%;
          background:#cbd5e1; border:2px dashed #475569;
          display:flex; align-items:center; justify-content:center;
          color:#334155; font-weight:800; font-size:0.9rem;
        ">
          ?
        </div>
        <span style="font-size:0.65rem; font-weight:700; color:#334155;">Salto ${stepIdx + 1}</span>
      </div>
    `;
  }).join('');

  app.innerHTML = `
    <style>
      @import url('https://fonts.googleapis.com/css2?family=Bangers&family=Comic+Neue:wght@700&display=swap');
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
        border: 3px solid #090d16;
        box-shadow: 0 4px 0 #090d16;
        transition: transform 0.12s ease, background 0.12s ease;
      }
      .choice-plate:hover {
        background: #1e3a5f;
        transform: translateY(-2px);
      }
      .choice-plate:active {
        transform: translateY(2px);
        box-shadow: 0 1px 0 #090d16;
      }
    </style>

    <div id="game-stage" style="
      position:relative;
      min-height:100vh;
      width:100%;
      background-color:#090d16;
      background-image: ${assetUrl ? `url('${assetUrl}'), ` : ''}url('${fallbackBg}');
      background-size: cover;
      background-position: center;
      display:flex;
      flex-direction:column;
      justify-content:space-between;
      padding:18px 24px;
      box-sizing:border-box;
      overflow-x:hidden;
    ">
      <!-- CAPA SUPERIOR: HUD Y BOTONES -->
      <header style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:flex-start; gap:14px; z-index:10;">
        <!-- MEDIDORES DE PISTOLA DE PORTALES (ESTILO HUD DE JUEGO) -->
        <div style="
          background:rgba(15, 23, 42, 0.92);
          border:3px solid #090d16;
          border-radius:14px;
          padding:10px 16px;
          box-shadow:0 5px 0 #090d16;
          display:flex;
          flex-wrap:wrap;
          align-items:center;
          gap:18px;
        ">
          <div>
            <div style="font-size:0.75rem; font-weight:800; color:#94a3b8; text-transform:uppercase; margin-bottom:4px;">
              &#9889; Energ&iacute;a Pistola: <span style="color:${energyColor};">${v.state.energy}%</span>
            </div>
            <div style="width:145px; height:11px; background:#1e293b; border:2px solid #090d16; border-radius:999px; overflow:hidden;">
              <div style="width:${energyPct}%; height:100%; background:${energyColor}; transition:width 0.25s ease;"></div>
            </div>
          </div>

          <div style="border-left:2px solid #334155; padding-left:14px;">
            <div style="font-size:0.75rem; font-weight:800; color:#94a3b8; text-transform:uppercase; margin-bottom:2px;">
              &#129514; Fluido Dimensional
            </div>
            <div style="font-weight:900; font-size:0.9rem; color:${v.state.hasPortalFluid === 1 ? '#39ff14' : '#f87171'};">
              ${v.state.hasPortalFluid === 1 ? 'CARGADO (LISTO)' : 'FRASCO VAC&Iacute;O'}
            </div>
          </div>
        </div>

        <!-- INSIGNIA DERECHA ESTILO PORTAL + CONTROLES -->
        <div style="display:flex; flex-direction:column; align-items:flex-end; gap:10px;">
          <div style="
            background: radial-gradient(circle at 30% 30%, #0284c7, #1e3a8a);
            border:4px solid #39ff14;
            box-shadow: 0 0 18px rgba(57, 255, 20, 0.55), 0 5px 0 #090d16;
            border-radius:999px;
            padding:8px 22px;
            display:flex;
            align-items:center;
            gap:10px;
          ">
            <span style="font-size:1.3rem;">&#127744;</span>
            <span class="comic-title" style="font-size:1.55rem; color:#f8fafc; text-shadow:2px 2px 0 #090d16;">
              PARADOJA DIMENSIONAL
            </span>
          </div>

          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button id="btn-toggle-math" style="
              background:${showMathInspector ? '#0284c7' : '#17253b'};
              color:#f8fafc;
              border:2px solid #090d16;
              box-shadow:0 3px 0 #090d16;
              padding:7px 13px;
              border-radius:8px;
              font-weight:800;
              font-size:0.8rem;
              cursor:pointer;
            ">
              ${showMathInspector ? '&#128065; Ocultar Grafo' : '&#129518; Modo Matem&aacute;tico'}
            </button>

            <button id="btn-reset" style="
              background:#17253b;
              color:#fde047;
              border:2px solid #090d16;
              box-shadow:0 3px 0 #090d16;
              padding:7px 13px;
              border-radius:8px;
              font-weight:800;
              font-size:0.8rem;
              cursor:pointer;
            ">
              &#8634; Reiniciar
            </button>
          </div>
        </div>
      </header>

      <!-- ZONA CENTRAL: BARRA LATERAL VERTICAL + VISOR MATEMÁTICO (SI ESTÁ ACTIVO) -->
      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:20px;
        margin:14px 0;
        z-index:10;
        flex:1;
      ">
        <!-- BARRA VERTICAL IZQUIERDA DE RUTA DE DIMENSIONES (ESTILO REFERENCIA) -->
        <aside style="
          width:104px;
          background:#dcfce7;
          border:4px solid #090d16;
          border-radius:18px;
          box-shadow:0 6px 0 #090d16;
          overflow:hidden;
          flex-shrink:0;
        ">
          <div style="
            background:#17253b;
            color:#39ff14;
            padding:8px 6px;
            text-align:center;
            border-bottom:3px solid #090d16;
          ">
            <div class="comic-title" style="font-size:1.05rem; line-height:1;">RUTA</div>
            <div style="font-size:0.65rem; color:#94a3b8; font-weight:700;">Salto ${snap.depth}/${boundInfo.height}</div>
          </div>

          <div style="padding:12px 6px; display:flex; flex-direction:column; gap:12px; align-items:center;">
            ${sidebarStepsHtml}
          </div>
        </aside>

        <!-- PANEL FLOTANTE DE GRAFO Y TEOREMAS (SOLO AL ACTIVAR MODO MATEMÁTICO) -->
        ${
          showMathInspector
            ? `
              <section style="
                flex:1;
                max-width:920px;
                margin:0 auto;
                background:rgba(15, 23, 42, 0.96);
                border:4px solid #090d16;
                border-radius:16px;
                box-shadow:0 8px 0 #090d16;
                padding:18px;
                color:#f8fafc;
              ">
                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:10px;">
                  <strong style="color:#38bdf8; font-size:1rem;">Modelo Formal T = (V, E, r) &middot; V&eacute;rtice ${v.id}</strong>
                  <div style="display:flex; gap:10px; font-size:0.75rem; color:#cbd5e1;">
                    <span><span style="color:#39ff14;">&#9679;</span> Actual</span>
                    <span><span style="color:#38bdf8;">&#9679;</span> Visitado</span>
                    <span><span style="color:#4ade80;">&#9679;</span> Victoria</span>
                    <span><span style="color:#f87171;">&#9679;</span> Derrota</span>
                  </div>
                </div>

                <div id="tree-canvas" style="height:320px; margin-bottom:12px;"></div>

                <div style="background:#020617; border:1px solid #334155; border-radius:8px; padding:10px 14px; font-family:monospace; font-size:0.82rem; line-height:1.6;">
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

      <!-- CAJA DE DIÁLOGO INFERIOR ESTILO CÓMIC / NOVELA VISUAL -->
      <footer style="max-width:1060px; width:100%; margin:0 auto; position:relative; padding-top:26px; z-index:10;">
        <!-- PLACA DE PERSONAJE / DIMENSIÓN SUPERPUESTA -->
        <div style="
          position:absolute;
          top:0;
          left:22px;
          background:#17253b;
          border:4px solid #090d16;
          border-radius:999px;
          padding:6px 26px 6px 68px;
          box-shadow:0 4px 0 #090d16;
          display:flex;
          align-items:center;
          min-height:42px;
          z-index:2;
        ">
          <!-- AVATAR CIRCULAR DE PORTAL -->
          <div style="
            position:absolute;
            left:-6px;
            width:58px;
            height:58px;
            border-radius:50%;
            background:radial-gradient(circle, #bef264 15%, #39ff14 55%, #15803d 100%);
            border:4px solid #090d16;
            display:flex;
            align-items:center;
            justify-content:center;
            font-size:1.6rem;
            box-shadow:0 3px 0 #090d16;
          ">
            ${snap.isGameOver ? (snap.hasWon ? '&#127942;' : '&#128128;') : '&#128300;'}
          </div>

          <span class="comic-title" style="font-size:1.45rem; color:#f8fafc; text-shadow:2px 2px 0 #090d16;">
            ${v.narrative.title}
          </span>
        </div>

        <!-- CUADRO DE DIÁLOGO AMARILLO ESTILO CÓMIC -->
        <div style="
          background:#fef08a;
          color:#090d16;
          border:4px solid #090d16;
          border-radius:16px;
          padding:36px 28px 24px;
          box-shadow:0 8px 0 #090d16;
        ">
          <p class="comic-body" style="
            margin:0 0 22px;
            font-size:1.18rem;
            line-height:1.5;
            font-weight:700;
            color:#1e293b;
          ">
            "${v.narrative.description}"
          </p>

          ${
            !snap.isGameOver
              ? `
                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:14px;">
                  <button id="btn-0" class="choice-plate comic-title" style="
                    padding:14px 20px;
                    border-radius:10px;
                    font-size:1.25rem;
                    cursor:pointer;
                    text-align:center;
                  ">
                    ${v.narrative.option0Label}
                  </button>

                  <button id="btn-1" class="choice-plate comic-title" style="
                    padding:14px 20px;
                    border-radius:10px;
                    font-size:1.25rem;
                    cursor:pointer;
                    text-align:center;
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
                    padding:10px 24px;
                    border-radius:10px;
                    font-size:1.45rem;
                    text-shadow:2px 2px 0 #090d16;
                  ">
                    ${snap.hasWon ? '&#10004; ¡ESCAPARON CON ÉXITO!' : '&#10008; ¡ATRAPADOS EN LA DIMENSIÓN!'}
                  </div>

                  <button id="btn-play-again" class="choice-plate comic-title" style="
                    padding:12px 24px;
                    border-radius:10px;
                    font-size:1.25rem;
                    cursor:pointer;
                  ">
                    &#8634; INTENTAR OTRA RUTA
                  </button>

                  ${
                    !showMathInspector
                      ? `<button id="btn-reveal-tree" class="choice-plate comic-title" style="
                           padding:12px 20px;
                           border-radius:10px;
                           font-size:1.15rem;
                           color:#38bdf8;
                           cursor:pointer;
                         ">
                           &#129518; VER RUTA EN EL GRAFO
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

  document.getElementById('btn-toggle-math')?.addEventListener('click', () => {
    showMathInspector = !showMathInspector;
    render();
  });

  document.getElementById('btn-reveal-tree')?.addEventListener('click', () => {
    showMathInspector = true;
    render();
  });

  document.getElementById('btn-reset')?.addEventListener('click', () => {
    engine.reset();
    render();
  });

  document.getElementById('btn-play-again')?.addEventListener('click', () => {
    engine.reset();
    render();
  });

  document.getElementById('btn-0')?.addEventListener('click', () => {
    engine.makeDecision(0);
    render();
  });

  document.getElementById('btn-1')?.addEventListener('click', () => {
    engine.makeDecision(1);
    render();
  });
}

render();