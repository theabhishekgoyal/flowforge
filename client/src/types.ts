// Shared types — kept compatible with React Flow's expected shapes

export type FlowNode = {
  id: string;
  data: { label: string };
  position: { x: number; y: number };
  type?: string; // 'default' | 'input' | 'output'
};

export type FlowEdge = {
  id: string;
  source: string;
  target: string;
  label?: string;
};

export type Diagram = {
  _id?: string;
  title: string;
  prompt: string;
  nodes: FlowNode[];
  edges: FlowEdge[];
  createdAt?: string;
  updatedAt?: string;
};

/** Raw shape returned by /api/generate (no positions yet) */
export type LLMDiagram = {
  nodes: Array<{ id: string; label: string }>;
  edges: Array<{ source: string; target: string; label?: string }>;
};
