import { BinaryDecisionTree, VertexId } from './types';

export interface OptimalRouteAnalysis {
  maxWinningEnergy: number;
  optimalLeafId: VertexId | null;
  optimalPath: VertexId[];
  totalWinningLeaves: number;
}

/**
 * Recorre el árbol T = (V, E, r) para encontrar la ruta ganadora óptima
 * (aquella hoja l con W(l) = 1 que maximiza la energía restante e_l).
 */
export function computeOptimalRoute(tree: BinaryDecisionTree): OptimalRouteAnalysis {
  let maxWinningEnergy = -1;
  let optimalLeafId: VertexId | null = null;
  let optimalPath: VertexId[] = [];
  let totalWinningLeaves = 0;

  function dfs(vId: VertexId, currentPath: VertexId[]): void {
    const v = tree.vertices[vId];
    if (v.isLeaf) {
      if (v.winValue === 1) {
        totalWinningLeaves += 1;
        if (v.state.energy > maxWinningEnergy) {
          maxWinningEnergy = v.state.energy;
          optimalLeafId = vId;
          optimalPath = [...currentPath];
        }
      }
      return;
    }

    const [left, right] = tree.delta[vId];
    dfs(left, [...currentPath, left]);
    dfs(right, [...currentPath, right]);
  }

  dfs(tree.root, [tree.root]);

  return {
    maxWinningEnergy: Math.max(0, maxWinningEnergy),
    optimalLeafId,
    optimalPath,
    totalWinningLeaves,
  };
}
