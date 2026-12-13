# GameDecision
It,s a game estructured for discret maths project, all things that you see here are with the objetic of learn  about of discret maths  and make a game interactive for learning 
# 🌀 Paradoja Dimensional — Videojuego de Toma de Decisiones sobre Árboles Binarios

[![Deploy to GitHub Pages](https://img.shields.io/badge/Demo-GitHub%20Pages-39ff14?style=for-the-badge&logo=github)](https://sereypretel.github.io/GameDecision/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-Unit%20Tests-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)

**Paradoja Dimensional** es un videojuego narrativo e interactivo basado en teoría de grafos y matemáticas discretas, inspirado en el universo de *Rick y Morty*. El jugador debe guiar a Rick y Morty a través de saltos interdimensionales administrando dos recursos críticos —la **energía de la pistola de portales** y el **fluido dimensional**— para escapar de una singularidad temporal antes de agotar sus recursos.

El proyecto implementa de forma rigurosa un **Árbol Binario con Raíz** $T = (V, E, r)$ donde cada decisión corresponde a una arista dirigida y cada desenlace verifica propiedades formales de cotas de hojas y alcanzabilidad hacia estados ganadores.

---

## 🎮 Reglas del Juego y Mecánicas

1. **Estado Inicial (Raíz $r$):**
   * La partida comienza en el *Garaje de la Dimensión C-137* con **100% de energía** ($e_r = 100$) y **sin fluido dimensional** ($p_r = 0$).
2. **Toma de Decisiones (Transiciones):**
   * En cada nodo interno $v \in V_I$, el jugador dispone exactamente de **dos opciones binarias** ($0$ o $1$), correspondientes a la función de transición $\delta(v, a)$ con $a \in \{0, 1\}$.
   * Cada salto interdimensional consume energía y puede permitir recolectar, refinar o perder el fluido dimensional.
3. **Condición de Victoria y Derrota (Hojas $l \in L$):**
   * Al alcanzar un vértice hoja $l \in L$ (profundidad máxima $h = 4$ o colapso temprano), la partida finaliza.
   * **Victoria ($W(l) = 1$):** Se logra **únicamente** si el jugador llega a la hoja conservando energía estrictamente positiva ($e_l > 0$) **y** portando fluido dimensional estable ($p_l = 1$).
   * **Derrota ($W(l) = 0$):** Ocurre si la energía llega a cero ($e_l = 0$) **o** si el jugador intenta abrir el portal final sin fluido ($p_l = 0$).
4. **Herramientas Matemáticas Integradas:**
   * **Sensor Teorema 2 (Oráculo):** Permite consultar **1 vez por partida** si el vértice actual $v$ pertenece al conjunto de estados ganadores alcanzables ($v \in G$) y cuántas rutas ganadoras $\eta(v)$ existen en su subárbol sin revelar el mapa completo.
   * **Modo Matemático (Inspector SVG):** Despliega en tiempo real el grafo del árbol binario $T = (V, E, r)$, resaltando la trayectoria recorrida, el estado $S(v) = (e_v, p_v)$, el predicado $\Phi(v)$ y la verificación en vivo de los teoremas.

---

## 📐 Modelo Matemático y Reglas de Negocio

El motor del juego separa estrictamente la lógica matemática de la interfaz gráfica mediante las siguientes reglas de negocio formales:

### 1. Estructura del Grafo
* **Árbol Binario con Raíz:** $T = (V, E, r)$, acíclico y conexo, con altura $h = 4$.
* **Cardinalidad de la instancia principal:**
  * Total de vértices: $\vert{}V\vert{} = 21$
  * Vértices internos (decisiones): $\vert{}V_I\vert{} = 10$
  * Hojas (desenlaces): $\vert{}L\vert{} = 11$ ($4$ victorias y $7$ derrotas)
* **Invariante de árbol:** $\vert{}E\vert{} = \vert{}V\vert{} - 1 = 20$.

### 2. Función de Estado y Predicado de Supervivencia
Cada vértice $v \in V$ tiene asociado un vector de estado:
$$S(v) = (e_v, p_v) \in \{0, 1, \dots, 100\} \times \{0, 1\}$$
donde $e_v$ representa el porcentaje de energía y $p_v \in \{0, 1\}$ indica la disponibilidad de fluido dimensional. El predicado de validez $\Phi: V \to \{0, 1\}$ se define como:
$$\Phi(v) = 1 \iff (e_v > 0) \land (p_v = 1)$$

Para toda hoja $l \in L$, la función de victoria $W: L \to \{0, 1\}$ cumple estrictamente:
$$W(l) = \Phi(l)$$

### 3. Teoremas Verificados en Tiempo de Ejecución
* **Teorema 1 (Cota Superior de Hojas):** Todo árbol binario de altura $h$ satisface:
  $$\vert{}L\vert{} \le 2^h$$
  En nuestra instancia, $\vert{}L\vert{} = 11 \le 2^4 = 16$, cumpliendo la cota estructural.
* **Teorema 2 (Alcanzabilidad Ganadora / Subárboles Disjuntos):** Un vértice $v \in V$ pertenece al conjunto de estados con solución $G$ si y solo si el número de hojas ganadoras en su subárbol $T_v$ es positivo:
  $$v \in G \iff \eta(v) = \sum_{l \in L(T_v)} W(l) \ge 1$$
* **Optimalidad Energética ($e^*$):** Entre todas las rutas ganadoras posibles desde la raíz $r$, la ruta óptima máxima conserva:
  $$e^* = \max \{ e_l : l \in L \land W(l) = 1 \} = 15\% \quad (\text{vértice } v_{1000})$$

---

## 🛠️ Stack Tecnológico y Herramientas Utilizadas

* **Lenguaje:** TypeScript (tipado estricto para estados, vértices, transiciones y predicados).
* **Bundler y Entorno de Desarrollo:** Vite (`vite`).
* **Pruebas Unitarias y Verificación Formal:** Vitest (`vitest`) para validar invariantes de grafos, cota $\vert{}L\vert{} \le 2^h$, monotonicidad energética y optimalidad $e^*$.
* **Renderizado Visual y Audio:**
  * HTML5 + CSS3 responsivo (`@media (max-width: 820px)` para soporte móvil y escritorio).
  * Generación dinámica de grafos en **SVG** (`graphVisualizer.ts`) y arte vectorial de respaldo (`sceneArt.ts`).
  * Sintetizador de efectos de sonido procedural mediante **Web Audio API** (`soundEffects.ts`, sin dependencias externas).
* **CI/CD y Despliegue:** GitHub Actions + GitHub Pages (`deploy.yml`).

---

## 📂 Arquitectura y Estructura del Repositorio

El proyecto sigue una arquitectura limpia dividida en cuatro capas principales (`core`, `data`, `ui` y `tests`):

```text
GameDecision/
├── .github/
│   └── workflows/
│       └── deploy.yml              # Pipeline CI/CD: TypeScript check, Vitest y despliegue a GitHub Pages
├── public/
│   ├── favicon.png                 # Ícono de la aplicación
│   └── assets/
│       ├── scenes/                 # 20 ilustraciones personalizadas para los vértices del árbol (v_root, v_0, etc.)
│       └── ui/
│           ├── frames/             # Marcos y banners de victoria/derrota
│           ├── icons/              # Iconos personalizados del HUD (energía, fluido, pistola, sensor, grafo)
│           └── portraits/          # Retratos dinámicos de Rick y Morty según el estado de la partida
├── src/
│   ├── core/                       # Lógica pura y motor matemático (desacoplado de la UI)
│   │   ├── types.ts                # Definiciones de tipos: BinaryDecisionTree, Vertex, StateVector
│   │   ├── gameEngine.ts           # Máquina de estados finitos, historial de ruta y transiciones δ(v, a)
│   │   ├── theoremSolver.ts        # Verificador formal del Teorema 1 (|L| <= 2^h) y propiedades del árbol
│   │   └── mathOracle.ts           # Cálculo recursivo de η(v), pertenencia a G (Teorema 2) y ruta óptima e*
│   ├── data/
│   │   └── sampleTree.ts           # Instancia completa del árbol (21 vértices, narrativas, estados y rutas de assets)
│   ├── ui/                         # Capa de presentación e interacción
│   │   ├── graphVisualizer.ts      # Renderizador SVG interactivo del árbol binario con nodos coloreados
│   │   ├── sceneArt.ts             # Generador SVG procedural de respaldo si falla una imagen externa
│   │   └── soundEffects.ts         # Motor de audio sintetizado con Web Audio API (saltos, victoria, derrota)
│   └── main.ts                     # Controlador principal de vista, HUD, barra compacta de ruta y diseño responsivo
├── tests/
│   └── treeProperties.test.ts      # Suite de pruebas unitarias en Vitest sobre rigor matemático y reglas de negocio
├── index.html                      # Punto de entrada HTML
├── package.json                    # Dependencias y scripts de construcción/pruebas
├── tsconfig.json                   # Configuración del compilador TypeScript
└── vite.config.ts                  # Configuración de Vite y ruta base para GitHub Pages
