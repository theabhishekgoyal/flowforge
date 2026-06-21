import dagre from '@dagrejs/dagre';
import type { FlowNode, FlowEdge, LLMDiagram } from '../types';

const NODE_WIDTH = 160;
const NODE_HEIGHT = 40;

/**
 * Takes raw LLM output (labels + edges, no positions) and returns
 * React-Flow-ready nodes and edges with dagre-computed positions.
 */
export function layoutDiagram(llm: LLMDiagram): { nodes: FlowNode[]; edges: FlowEdge[] } {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({ rankdir: 'LR', nodesep: 60, ranksep: 100 });

  for (const n of llm.nodes) {
    g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const e of llm.edges) {
    g.setEdge(e.source, e.target);
  }

  dagre.layout(g);

  const nodes: FlowNode[] = llm.nodes.map((n, idx) => {
    const pos = g.node(n.id);
    // Determine type based on position in graph (first = input, last = output)
    const type = idx === 0 ? 'input' : idx === llm.nodes.length - 1 ? 'output' : 'default';
    return {
      id: n.id,
      data: { label: n.label },
      position: { x: pos.x - NODE_WIDTH / 2, y: pos.y - NODE_HEIGHT / 2 },
      type,
    };
  });

  const edges: FlowEdge[] = llm.edges.map((e, idx) => ({
    id: `e${idx}-${e.source}-${e.target}`,
    source: e.source,
    target: e.target,
    label: e.label,
  }));

  return { nodes, edges };
}
