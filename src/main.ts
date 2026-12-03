import { DecisionTreeEngine } from './core/gameEngine';
import { verifyLeafBoundTheorem } from './core/theoremSolver';
import { SAMPLE_RICK_MORTY_TREE } from './data/sampleTree';
import { renderTreeSVG } from './ui/graphVisualizer';

const engine = new DecisionTreeEngine(SAMPLE_RICK_MORTY_TREE);
const boundInfo = verifyLeafBoundTheorem(SAMPLE_RICK_MORTY_TREE);
const totalVertices = Object.keys(SAMPLE_RICK_MORTY_TREE.vertices).length;
const internalVertices = totalVertices - boundInfo.leafCount;

const app = document.querySelector<HTMLDivElement>('#app')!;

function render(): void {
  const snap = engine.getSnapshot();
  const v = snap.currentVertex;
  const energyPct = Math.max(0, Math.min(100, v.state.energy));
  const energyColor = energyPct > 40 ? '#4ade80' : energyPct > 0 ? '#fbbf24' : '#f87171';
  const phiHolds = v.state.energy > 0 && v.state.hasPortalFluid === 1;

  app.innerHTML = `
    <div style="font-family: system-ui, -apple-system, sans-serif; background:#020617; color:#f8fafc; min-height:100vh; padding:20px; box-sizing:border-box;">
      <header style="max-width:1320px; margin:0 auto 20px; border-bottom:1px solid #1e293b; padding-bottom:14px; display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:12px;">
        <div>
          <h1 style="margin:0; font-size:1.55rem; color:#39ff14;">Paradoja Dimensional &middot; T = (V, E, r)</h1>
          <small style="color:#94a3b8;">Matem&aacute;ticas Discretas I &mdash; Juego de Supervivencia sobre &Aacute;rboles Binarios de Decisi&oacute;n (h = ${boundInfo.height})</small>
        </div>
        <button id="btn-reset" style="background:#1e293b; color:#f8fafc; border:1px solid #475569; padding:9px 16px; border-radius:6px; font-weight:600; cursor:pointer;">
          &#8634; Reiniciar en ra&iacute;z (r)
        </button>
      </header>

      <main style="max-width:1320px; margin:0 auto; display:grid; grid-template-columns: minmax(340px, 0.95fr) minmax(420px, 1.25fr); gap:20px; align-items:start;">
        <!-- PANEL IZQUIERDO: INTERFAZ NARRATIVA Y VECTOR DE ESTADO S(v) -->
        <section style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:22px; display:flex; flex-direction:column; justify-content:space-between;">
          <div>
            <!-- Etiquetas formales del vértice -->
            <div style="display:flex; flex-wrap:wrap; justify-content:space-between; gap:8px; margin-bottom:14px; font-family:monospace; font-size:0.85rem;">
              <span style="background:#1e293b; padding:5px 10px; border-radius:5px; color:#38bdf8;">
                V&eacute;rtice: <strong>${v.id}</strong> &isin; ${v.isLeaf ? 'L (Terminal)' : 'V<sub>I</sub> (Interno)'}
              </span>
              <span style="background:#1e293b; padding:5px 10px; border-radius:5px; color:#fbbf24;">
                S(${v.id}) = (e=${v.state.energy}, p=${v.state.hasPortalFluid})
              </span>
            </div>

            <!-- Barras visuales del vector S(v) = (e_v, p_v) -->
            <div style="background:#020617; border:1px solid #1e293b; border-radius:8px; padding:12px; margin-bottom:16px; display:grid; grid-template-columns: 1fr 1fr; gap:12px;">
              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:#94a3b8; margin-bottom:5px;">
                  <span>Energ&iacute;a Pistola (e<sub>${v.id}</sub>)</span>
                  <strong style="color:${energyColor};">${v.state.energy}%</strong>
                </div>
                <div style="background:#1e293b; height:8px; border-radius:999px; overflow:hidden;">
                  <div style="width:${energyPct}%; height:100%; background:${energyColor}; transition:width 0.25s ease;"></div>
                </div>
              </div>

              <div>
                <div style="display:flex; justify-content:space-between; font-size:0.8rem; color:#94a3b8; margin-bottom:5px;">
                  <span>Fluido Dimensional (p<sub>${v.id}</sub>)</span>
                  <strong style="color:${v.state.hasPortalFluid === 1 ? '#4ade80' : '#f87171'};">
                    ${v.state.hasPortalFluid === 1 ? 'ESTABLE (1)' : 'SIN FLUIDO (0)'}
                  </strong>
                </div>
                <div style="font-family:monospace; font-size:0.78rem; color:${phiHolds ? '#4ade80' : '#94a3b8'};">
                  &Phi;(${v.id}) &equiv; (e&gt;0 &and; p=1) : <strong>${phiHolds ? 'VERDADERO' : 'FALSO'}</strong>
                </div>
              </div>
            </div>

            <h2 style="margin:0 0 10px; font-size:1.3rem; color:#f1f5f9;">${v.narrative.title}</h2>
            <p style="color:#cbd5e1; line-height:1.65; margin:0;">${v.narrative.description}</p>
          </div>

          <div style="margin-top:24px;">
            ${
              !snap.isGameOver
                ? `
                  <div style="display:flex; flex-direction:column; gap:10px;">
                    <button id="btn-0" style="background:#1d4ed8; color:white; border:1px solid #3b82f6; padding:13px 15px; border-radius:7px; font-weight:600; cursor:pointer; text-align:left; font-size:0.95rem;">
                      <span style="font-family:monospace; background:rgba(0,0,0,0.28); padding:2px 6px; border-radius:4px; margin-right:8px;">&delta;(${v.id}, 0)</span>
                      ${v.narrative.option0Label}
                    </button>
                    <button id="btn-1" style="background:#047857; color:white; border:1px solid #10b981; padding:13px 15px; border-radius:7px; font-weight:600; cursor:pointer; text-align:left; font-size:0.95rem;">
                      <span style="font-family:monospace; background:rgba(0,0,0,0.28); padding:2px 6px; border-radius:4px; margin-right:8px;">&delta;(${v.id}, 1)</span>
                      ${v.narrative.option1Label}
                    </button>
                  </div>
                `
                : `
                  <div style="padding:16px; border-radius:8px; background:${snap.hasWon ? '#14532d' : '#7f1d1d'}; border:1px solid ${snap.hasWon ? '#4ade80' : '#f87171'};">
                    <strong style="font-size:1.05rem;">
                      ${snap.hasWon ? '&#10004; VICTORIA: W(' + v.id + ') = 1' : '&#10008; DERROTA: W(' + v.id + ') = 0'}
                    </strong>
                    <p style="margin:8px 0 0; font-size:0.9rem; line-height:1.5;">
                      Camino simple recorrido (&pi;): <code>(${snap.pathHistory.join(' &rarr; ')})</code><br/>
                      Longitud final: <strong>k = ${snap.depth} &le; h = ${boundInfo.height}</strong>
                    </p>
                  </div>
                `
            }
          </div>
        </section>

        <!-- PANEL DERECHO: GRAFO SVG Y DEMOSTRACIONES EN VIVO -->
        <section style="background:#0f172a; border:1px solid #334155; border-radius:10px; padding:22px;">
          <div style="display:flex; flex-wrap:wrap; justify-content:space-between; align-items:center; gap:8px; margin-bottom:12px;">
            <h3 style="margin:0; font-size:1.1rem; color:#38bdf8;">Grafo Binario T = (V, E, r) en Tiempo Real</h3>
            <div style="display:flex; gap:10px; font-size:0.75rem; color:#94a3b8;">
              <span><span style="color:#39ff14;">&#9679;</span> Actual</span>
              <span><span style="color:#38bdf8;">&#9679;</span> Visitado</span>
              <span><span style="color:#4ade80;">&#9679;</span> Victoria (W=1)</span>
              <span><span style="color:#f87171;">&#9679;</span> Derrota (W=0)</span>
            </div>
          </div>

          <div id="tree-canvas" style="height:385px; margin-bottom:16px;"></div>

          <!-- Métricas Matemáticas en Vivo -->
          <div style="background:#020617; border:1px solid #1e293b; border-radius:8px; padding:14px; font-family:monospace; font-size:0.84rem; line-height:1.7;">
            <div>
              <strong>Estructura |V| = ${totalVertices}:</strong> |V<sub>I</sub>| = ${internalVertices} internos, |L| = ${boundInfo.leafCount} hojas | Profundidad actual d(${v.id}) = ${snap.depth}
            </div>
            <div>
              <strong>Teorema 1 (Cota y Terminaci&oacute;n):</strong> |L| = ${boundInfo.leafCount} &le; 2<sup>${boundInfo.height}</sup> = ${boundInfo.maxTheoreticalLeaves} &rarr;
              <span style="color:#4ade80; font-weight:bold;">${boundInfo.holds ? 'VERIFICADO' : 'FALLA'}</span>
            </div>
            <div>
              <strong>Teorema 2 (Or&aacute;culo Recursivo G):</strong> &iquest;${v.id} &isin; G? &rarr;
              <span style="color:${snap.canStillWin ? '#4ade80' : '#f87171'}; font-weight:bold;">${snap.canStillWin ? 'S&Iacute; (v &isin; G)' : 'NO (Rama sin salida)'}</span>
              &middot; &eta;(${v.id}) = <strong>${snap.remainingWinningPaths}</strong> rutas ganadoras en T<sub>${v.id}</sub>
            </div>
          </div>

          <!-- Resumen Formal Desplegable para Sustentación -->
          <details style="margin-top:12px; background:#020617; border:1px solid #1e293b; border-radius:8px; padding:10px 14px; font-size:0.85rem; color:#cbd5e1;">
            <summary style="cursor:pointer; font-weight:600; color:#38bdf8;">
              Ver enunciados formales de los Teoremas demostrados
            </summary>
            <div style="margin-top:10px; line-height:1.55; border-top:1px solid #1e293b; padding-top:10px;">
              <p style="margin:0 0 8px;">
                <strong>Teorema 1 (Acotamiento y Terminaci&oacute;n):</strong> Para todo &aacute;rbol binario de decisi&oacute;n T de altura h &ge; 0, se cumple |L| &le; 2<sup>h</sup> y toda partida &pi; finaliza en a lo sumo k &le; h decisiones (demostrado por inducci&oacute;n fuerte sobre h).
              </p>
              <p style="margin:0;">
                <strong>Teorema 2 (Caracterizaci&oacute;n de Estados Ganadores):</strong> v &isin; G &hArr; (v &isin; L &and; W(v) = 1) &or; (v &isin; V<sub>I</sub> &and; (&delta;(v,0) &isin; G &or; &delta;(v,1) &isin; G)), de donde se deriva el or&aacute;culo exacto &eta;(v) = &eta;(&delta;(v,0)) + &eta;(&delta;(v,1)) en tiempo O(|V|).
              </p>
            </div>
          </details>
        </section>
      </main>
    </div>
  `;

  const treeContainer = document.getElementById('tree-canvas')!;
  renderTreeSVG(treeContainer, SAMPLE_RICK_MORTY_TREE, v.id, snap.pathHistory);

  document.getElementById('btn-reset')?.addEventListener('click', () => {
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