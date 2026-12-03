import { DecisionTreeEngine } from './core/gameEngine';
import { verifyLeafBoundTheorem } from './core/theoremSolver';
import { SAMPLE_RICK_MORTY_TREE } from './data/sampleTree';
import { renderTreeSVG } from './ui/graphVisualizer';

const engine = new DecisionTreeEngine(SAMPLE_RICK_MORTY_TREE);
const boundInfo = verifyLeafBoundTheorem(SAMPLE_RICK_MORTY_TREE);
const totalVertices = Object.keys(SAMPLE_RICK_MORTY_TREE.vertices).length;
const internalVertices = totalVertices - boundInfo.leafCount;

// Por defecto el grafo formal y el oráculo están ocultos para no hacer spoiler al jugador
let showMathInspector = false;

const app = document.querySelector<HTMLDivElement>('#app')!;

function render(): void {
  const snap = engine.getSnapshot();
  const v = snap.currentVertex;
  const energyPct = Math.max(0, Math.min(100, v.state.energy));
  const energyColor = energyPct > 40 ? '#4ade80' : energyPct > 0 ? '#fbbf24' : '#f87171';
  const phiHolds = v.state.energy > 0 && v.state.hasPortalFluid === 1;

  // Construir bitácora visual de ciudades/dimensiones recorridas hasta el momento
  const journeyStepsHtml = snap.pathHistory
    .map((vertexId, index) => {
      const stepVertex = SAMPLE_RICK_MORTY_TREE.vertices[vertexId];
      const isCurrentStep = index === snap.pathHistory.length - 1;
      const shortLocation = stepVertex.narrative.title
        .replace(/^VICTORIA:\s*/i, '')
        .replace(/^DERROTA:\s*/i, '');

      return `
        <div style="display:flex; align-items:center; gap:8px;">
          <div style="
            padding:6px 12px;
            border-radius:999px;
            font-size:0.82rem;
            font-weight:${isCurrentStep ? '700' : '500'};
            background:${isCurrentStep ? '#065f46' : '#1e293b'};
            color:${isCurrentStep ? '#39ff14' : '#cbd5e1'};
            border:1px solid ${isCurrentStep ? '#39ff14' : '#334155'};
            white-space:nowrap;
          ">
            ${index + 1}. ${shortLocation}
          </div>
          ${index < snap.pathHistory.length - 1 ? '<span style="color:#39ff14; font-weight:bold;">&rarr;</span>' : ''}
        </div>
      `;
    })
    .join('');

  // Resolver ruta de imagen respetando base URL de Vite
  const assetPath = v.narrative.imageAsset
    ? `${import.meta.env.BASE_URL}${v.narrative.imageAsset.replace(/^\//, '')}`
    : '';

  app.innerHTML = `
    <div style="font-family: system-ui, -apple-system, sans-serif; background:#020617; color:#f8fafc; min-height:100vh; padding:20px; box-sizing:border-box;">
      <header style="max-width:${showMathInspector ? '1340px' : '900px'}; margin:0 auto 18px; border-bottom:1px solid #1e293b; padding-bottom:14px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px; transition:max-width 0.25s ease;">
        <div>
          <h1 style="margin:0; font-size:1.55rem; color:#39ff14;">Paradoja Dimensional</h1>
          <small style="color:#94a3b8;">Aventura Interdimensional &middot; Sobrevive y regresa a la Dimensi&oacute;n C-137</small>
        </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button id="btn-toggle-math" style="background:${showMathInspector ? '#0f172a' : '#1e293b'}; color:${showMathInspector ? '#38bdf8' : '#cbd5e1'}; border:1px solid ${showMathInspector ? '#38bdf8' : '#475569'}; padding:9px 14px; border-radius:6px; font-weight:600; cursor:pointer; font-size:0.85rem;">
            ${showMathInspector ? '&#128065; Ocultar Grafo Matem&aacute;tico' : '&#129518; Modo Matem&aacute;tico (Grafo y Teoremas)'}
          </button>
          <button id="btn-reset" style="background:#1e293b; color:#f8fafc; border:1px solid #475569; padding:9px 16px; border-radius:6px; font-weight:600; cursor:pointer; font-size:0.85rem;">
            &#8634; Reiniciar Aventura
          </button>
        </div>
      </header>

      <!-- BITÁCORA DE VIAJE POR DIMENSIONES / CIUDADES -->
      <section style="max-width:${showMathInspector ? '1340px' : '900px'}; margin:0 auto 18px; background:#0f172a; border:1px solid #1e293b; border-radius:10px; padding:12px 16px; transition:max-width 0.25s ease;">
        <div style="font-size:0.78rem; text-transform:uppercase; letter-spacing:0.06em; color:#94a3b8; margin-bottom:8px; display:flex; justify-content:space-between;">
          <span>&#127756; Bit&aacute;cora de Saltos Dimensionales (Ruta Recorrida)</span>
          <span>Salto ${snap.depth} de ${boundInfo.height}</span>
        </div>
        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:8px;">
          ${journeyStepsHtml}
        </div>
      </section>

      <main style="max-width:${showMathInspector ? '1340px' : '900px'}; margin:0 auto; display:grid; grid-template-columns: ${showMathInspector ? 'minmax(350px, 0.95fr) minmax(430px, 1.25fr)' : '1fr'}; gap:20px; align-items:start; transition:max-width 0.25s ease;">
        <!-- PANEL DE JUEGO PRINCIPAL -->
        <section style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:24px; display:flex; flex-direction:column; justify-content:space-between; box-shadow: 0 10px 25px rgba(0,0,0,0.35);">
          <div>
            <!-- Estado de la Pistola de Portales -->
            <div style="background:#020617; border:1px solid #1e293b; border-radius:8px; padding:14px; margin-bottom:18px; display:grid; grid-template-columns: 1fr 1fr; gap:16px;">
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.84rem; color:#94a3b8; margin-bottom:6px;">
                  <span>&#9889; Bater&iacute;a Pistola de Portales</span>
                  <strong style="color:${energyColor};">${v.state.energy}%</strong>
                </div>
                <div style="background:#1e293b; height:9px; border-radius:999px; overflow:hidden;">
                  <div style="width:${energyPct}%; height:100%; background:${energyColor}; transition:width 0.25s ease;"></div>
                </div>
              </div>

              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.84rem; color:#94a3b8; margin-bottom:6px;">
                  <span>&#129514; Fluido Dimensional</span>
                  <strong style="color:${v.state.hasPortalFluid === 1 ? '#4ade80' : '#f87171'};">
                    ${v.state.hasPortalFluid === 1 ? 'CARGADO' : 'VAC&Iacute;O'}
                  </strong>
                </div>
                <div style="font-size:0.78rem; color:${phiHolds ? '#4ade80' : '#94a3b8'};">
                  ${phiHolds ? 'Listo para abrir portal de retorno' : 'Requiere energ&iacute;a y fluido puro'}
                </div>
              </div>
            </div>

            <!-- Ilustración del Escenario (se oculta limpiamente si aún no existe el archivo .png) -->
            ${
              assetPath
                ? `<div id="scene-image-wrapper" style="margin-bottom:18px; border-radius:8px; overflow:hidden; border:1px solid #1e293b; background:#020617;">
                     <img src="${assetPath}" alt="${v.narrative.title}"
                          style="width:100%; max-height:260px; object-fit:cover; display:block;"
                          onerror="this.parentElement.style.display='none'" />
                   </div>`
                : ''
            }

            <h2 style="margin:0 0 12px; font-size:1.45rem; color:#f1f5f9;">${v.narrative.title}</h2>
            <p style="color:#cbd5e1; line-height:1.7; font-size:1.02rem; margin:0;">${v.narrative.description}</p>
          </div>

          <div style="margin-top:26px;">
            ${
              !snap.isGameOver
                ? `
                  <div style="font-size:0.82rem; color:#94a3b8; margin-bottom:10px; font-weight:600;">
                    &iquest;Qu&eacute; decisi&oacute;n tomas?
                  </div>
                  <div style="display:flex; flex-direction:column; gap:12px;">
                    <button id="btn-0" style="background:#1d4ed8; color:white; border:1px solid #3b82f6; padding:14px 16px; border-radius:8px; font-weight:600; cursor:pointer; text-align:left; font-size:0.96rem;">
                      <span style="font-family:monospace; background:rgba(0,0,0,0.3); padding:2px 7px; border-radius:4px; margin-right:8px;">A</span>
                      ${v.narrative.option0Label}
                    </button>
                    <button id="btn-1" style="background:#047857; color:white; border:1px solid #10b981; padding:14px 16px; border-radius:8px; font-weight:600; cursor:pointer; text-align:left; font-size:0.96rem;">
                      <span style="font-family:monospace; background:rgba(0,0,0,0.3); padding:2px 7px; border-radius:4px; margin-right:8px;">B</span>
                      ${v.narrative.option1Label}
                    </button>
                  </div>
                `
                : `
                  <div style="padding:18px; border-radius:10px; background:${snap.hasWon ? '#14532d' : '#7f1d1d'}; border:1px solid ${snap.hasWon ? '#4ade80' : '#f87171'};">
                    <strong style="font-size:1.15rem; display:block; margin-bottom:6px;">
                      ${snap.hasWon ? '&#10004; &iexcl;MISI&Oacute;N CUMPLIDA! Regresaron a salvo' : '&#10008; FIN DE LA PARTIDA'}
                    </strong>
                    <p style="margin:0 0 14px; font-size:0.92rem; line-height:1.55; color:#f1f5f9;">
                      Atravesaste <strong>${snap.depth}</strong> saltos dimensionales antes de llegar a este desenlace.
                    </p>
                    <div style="display:flex; gap:10px; flex-wrap:wrap;">
                      <button id="btn-play-again" style="background:#f8fafc; color:#0f172a; border:none; padding:9px 16px; border-radius:6px; font-weight:700; cursor:pointer;">
                        Jugar otra ruta
                      </button>
                      ${
                        !showMathInspector
                          ? `<button id="btn-reveal-tree" style="background:rgba(15,23,42,0.75); color:#38bdf8; border:1px solid #38bdf8; padding:9px 14px; border-radius:6px; font-weight:600; cursor:pointer;">
                               Ver d&oacute;nde ca&iacute;ste en el &Aacute;rbol Matem&aacute;tico
                             </button>`
                          : ''
                      }
                    </div>
                  </div>
                `
            }
          </div>
        </section>

        <!-- PANEL DERECHO OCULTABLE: MODELO MATEMÁTICO FORMAL T = (V, E, r) -->
        ${
          showMathInspector
            ? `
              <section style="background:#0f172a; border:1px solid #334155; border-radius:12px; padding:22px;">
                <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:12px;">
                  <h3 style="margin:0; font-size:1.1rem; color:#38bdf8;">Modelo Formal T = (V, E, r) y Teoremas</h3>
                  <div style="display:flex; gap:10px; font-size:0.75rem; color:#94a3b8;">
                    <span><span style="color:#39ff14;">&#9679;</span> Actual</span>
                    <span><span style="color:#38bdf8;">&#9679;</span> Visitado</span>
                    <span><span style="color:#4ade80;">&#9679;</span> Victoria (W=1)</span>
                    <span><span style="color:#f87171;">&#9679;</span> Derrota (W=0)</span>
                  </div>
                </div>

                <div id="tree-canvas" style="height:385px; margin-bottom:16px;"></div>

                <div style="background:#020617; border:1px solid #1e293b; border-radius:8px; padding:14px; font-family:monospace; font-size:0.84rem; line-height:1.7;">
                  <div>
                    <strong>V&eacute;rtice y Vector:</strong> ${v.id} &isin; ${v.isLeaf ? 'L' : 'V<sub>I</sub>'} &middot; S(${v.id}) = (${v.state.energy}, ${v.state.hasPortalFluid}) &middot; &Phi;(${v.id}) = ${phiHolds ? '1' : '0'}
                  </div>
                  <div>
                    <strong>Estructura |V| = ${totalVertices}:</strong> |V<sub>I</sub>| = ${internalVertices} internos, |L| = ${boundInfo.leafCount} hojas | d(${v.id}) = ${snap.depth}
                  </div>
                  <div>
                    <strong>Teorema 1 (Cota de hojas):</strong> |L| = ${boundInfo.leafCount} &le; 2<sup>${boundInfo.height}</sup> = ${boundInfo.maxTheoreticalLeaves} &rarr;
                    <span style="color:#4ade80; font-weight:bold;">${boundInfo.holds ? 'VERIFICADO' : 'FALLA'}</span>
                  </div>
                  <div>
                    <strong>Teorema 2 (Or&aacute;culo G):</strong> &iquest;${v.id} &isin; G? &rarr;
                    <span style="color:${snap.canStillWin ? '#4ade80' : '#f87171'}; font-weight:bold;">${snap.canStillWin ? 'S&Iacute; (v &isin; G)' : 'NO (Rama sin salida)'}</span>
                    &middot; &eta;(${v.id}) = <strong>${snap.remainingWinningPaths}</strong> rutas ganadoras
                  </div>
                </div>

                <details style="margin-top:12px; background:#020617; border:1px solid #1e293b; border-radius:8px; padding:10px 14px; font-size:0.85rem; color:#cbd5e1;">
                  <summary style="cursor:pointer; font-weight:600; color:#38bdf8;">
                    Ver enunciados formales de los Teoremas demostrados
                  </summary>
                  <div style="margin-top:10px; line-height:1.55; border-top:1px solid #1e293b; padding-top:10px;">
                    <p style="margin:0 0 8px;">
                      <strong>Teorema 1 (Acotamiento y Terminaci&oacute;n):</strong> Para todo &aacute;rbol binario de decisi&oacute;n T de altura h &ge; 0, se cumple |L| &le; 2<sup>h</sup> y toda partida &pi; finaliza en a lo sumo k &le; h decisiones (inducci&oacute;n fuerte sobre h).
                    </p>
                    <p style="margin:0;">
                      <strong>Teorema 2 (Caracterizaci&oacute;n de Estados Ganadores):</strong> v &isin; G &hArr; (v &isin; L &and; W(v) = 1) &or; (v &isin; V<sub>I</sub> &and; (&delta;(v,0) &isin; G &or; &delta;(v,1) &isin; G)), de donde se deriva &eta;(v) = &eta;(&delta;(v,0)) + &eta;(&delta;(v,1)).
                    </p>
                  </div>
                </details>
              </section>
            `
            : ''
        }
      </main>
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