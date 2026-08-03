import { GameNode } from "../types/game";

export interface PositionedNode extends GameNode {
  x: number;
  y: number;
  depth: number;
  childrenPositioned?: {
    branchId: string;
    action: string;
    probability?: number;
    color?: string;
    targetNode: PositionedNode;
  }[];
}

export interface TreeLayoutOptions {
  nodeWidth?: number;
  nodeHeight?: number;
  levelHeight?: number;
  minSiblingDistance?: number;
  startX?: number;
  startY?: number;
}

/**
 * Calculates responsive tree layout coordinates (Reingold-Tilford variant)
 */
export function layoutTree(
  root: GameNode,
  options: TreeLayoutOptions = {}
): { root: PositionedNode; width: number; height: number } {
  const levelHeight = options.levelHeight || 120;
  const minSiblingDistance = options.minSiblingDistance || 150;
  const startX = options.startX ?? 110; // Shift rightwards so tree has generous left padding
  const startY = options.startY ?? 85;  // Shift downwards so root node & top labels are fully visible

  let currentLeafX = startX;

  function positionNodes(node: GameNode, depth: number): PositionedNode {
    const positioned: PositionedNode = {
      ...node,
      depth,
      x: 0,
      y: startY + depth * levelHeight,
    };

    if (node.type === "terminal" || !node.children || node.children.length === 0) {
      positioned.x = currentLeafX;
      currentLeafX += minSiblingDistance;
      return positioned;
    }

    const positionedChildren = node.children.map((branch) => ({
      branchId: branch.id,
      action: branch.action,
      probability: branch.probability,
      color: branch.color,
      targetNode: positionNodes(branch.targetNode, depth + 1),
    }));

    positioned.childrenPositioned = positionedChildren;

    // Parent is centered over children
    const firstChildX = positionedChildren[0].targetNode.x;
    const lastChildX = positionedChildren[positionedChildren.length - 1].targetNode.x;
    positioned.x = (firstChildX + lastChildX) / 2;

    return positioned;
  }

  const positionedRoot = positionNodes(root, 0);

  // Find max width and height
  let maxX = 0;
  let maxY = 0;

  function measure(node: PositionedNode) {
    if (node.x > maxX) maxX = node.x;
    if (node.y > maxY) maxY = node.y;
    if (node.childrenPositioned) {
      for (const child of node.childrenPositioned) {
        measure(child.targetNode);
      }
    }
  }

  measure(positionedRoot);

  return {
    root: positionedRoot,
    width: Math.max(maxX + 120, 800),
    height: Math.max(maxY + 140, 500),
  };
}
