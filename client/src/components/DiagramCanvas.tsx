import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
  type NodeMouseHandler,
} from 'reactflow';
import 'reactflow/dist/style.css';
import type { FlowNode, FlowEdge } from '../types';

interface Props {
  initialNodes: FlowNode[];
  initialEdges: FlowEdge[];
  onNodesChange?: (nodes: FlowNode[]) => void;
  onEdgesChange?: (edges: FlowEdge[]) => void;
  onNodeClick?: (node: FlowNode) => void;
}

// Cast our types to React Flow's Node/Edge (they're shape-compatible)
function toRFNode(n: FlowNode): Node { return n as unknown as Node; }
function toRFEdge(e: FlowEdge): Edge { return e as unknown as Edge; }
function fromRFNode(n: Node): FlowNode { return n as unknown as FlowNode; }
function fromRFEdge(e: Edge): FlowEdge { return e as unknown as FlowEdge; }

export default function DiagramCanvas({
  initialNodes,
  initialEdges,
  onNodesChange: reportNodes,
  onEdgesChange: reportEdges,
  onNodeClick,
}: Props) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes.map(toRFNode));
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges.map(toRFEdge));

  // Re-sync when parent pushes new initialNodes/Edges (after generate)
  React.useEffect(() => {
    setNodes(initialNodes.map(toRFNode));
  }, [initialNodes, setNodes]);

  React.useEffect(() => {
    setEdges(initialEdges.map(toRFEdge));
  }, [initialEdges, setEdges]);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // Report up whenever state changes
  const handleNodesChange: typeof onNodesChange = useCallback(
    (changes) => {
      onNodesChange(changes);
      setNodes((prev) => {
        reportNodes?.(prev.map(fromRFNode));
        return prev;
      });
    },
    [onNodesChange, setNodes, reportNodes]
  );

  const handleEdgesChange: typeof onEdgesChange = useCallback(
    (changes) => {
      onEdgesChange(changes);
      setEdges((prev) => {
        reportEdges?.(prev.map(fromRFEdge));
        return prev;
      });
    },
    [onEdgesChange, setEdges, reportEdges]
  );

  const handleNodeClick: NodeMouseHandler = useCallback(
    (_evt, node) => onNodeClick?.(fromRFNode(node)),
    [onNodeClick]
  );

  return (
    <div className="w-full h-full">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={onConnect}
        onNodeClick={handleNodeClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        deleteKeyCode="Delete"
      >
        <Background />
        <Controls />
        <MiniMap nodeStrokeWidth={3} zoomable pannable />
      </ReactFlow>
    </div>
  );
}
