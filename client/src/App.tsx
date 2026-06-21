import React, { useState, useCallback, useRef } from 'react';
import PromptBar from './components/PromptBar';
import DiagramCanvas from './components/DiagramCanvas';
import NodeEditor from './components/NodeEditor';
import Toolbar from './components/Toolbar';
import { generateDiagram, saveDiagram } from './lib/api';
import { layoutDiagram } from './lib/layout';
import type { FlowNode, FlowEdge } from './types';

// ── Toast ──────────────────────────────────────────────────────────────────────
type Toast = { id: number; message: string; type: 'error' | 'success' };

let _toastId = 0;

// ── App ────────────────────────────────────────────────────────────────────────
export default function App() {
  const [nodes, setNodes] = useState<FlowNode[]>([]);
  const [edges, setEdges] = useState<FlowEdge[]>([]);
  const [prompt, setPrompt] = useState('');
  const [title, setTitle] = useState('My Diagram');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [selectedNode, setSelectedNode] = useState<FlowNode | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nodeCounter = useRef(0);

  const addToast = useCallback((message: string, type: Toast['type'] = 'error') => {
    const id = ++_toastId;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  // ── Generate ───────────────────────────────────────────────────────────────
  const handleGenerate = async (userPrompt: string) => {
    setLoading(true);
    setSelectedNode(null);
    setPrompt(userPrompt);
    try {
      const llm = await generateDiagram(userPrompt);
      const { nodes: laid, edges: laidEdges } = layoutDiagram(llm);
      setNodes(laid);
      setEdges(laidEdges);
      setTitle(userPrompt.slice(0, 50));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Generation failed';
      addToast(msg);
    } finally {
      setLoading(false);
    }
  };

  // ── Edit ops ───────────────────────────────────────────────────────────────
  const handleRename = useCallback((id: string, label: string) => {
    setNodes((ns) => ns.map((n) => n.id === id ? { ...n, data: { ...n.data, label } } : n));
    setSelectedNode(null);
  }, []);

  const handleDeleteNode = useCallback((id: string) => {
    setNodes((ns) => ns.filter((n) => n.id !== id));
    setEdges((es) => es.filter((e) => e.source !== id && e.target !== id));
  }, []);

  const handleAddNode = useCallback(() => {
    nodeCounter.current += 1;
    const id = `new-${nodeCounter.current}`;
    setNodes((ns) => [
      ...ns,
      {
        id,
        data: { label: `Node ${nodeCounter.current}` },
        position: { x: 200 + Math.random() * 200, y: 200 + Math.random() * 100 },
        type: 'default',
      },
    ]);
  }, []);

  // ── Save ───────────────────────────────────────────────────────────────────
  const handleSave = async () => {
    if (nodes.length === 0) return;
    setSaving(true);
    try {
      await saveDiagram({ title, prompt, nodes, edges });
      addToast('Diagram saved!', 'success');
    } catch {
      addToast('Save failed — is the backend running and MongoDB configured?');
    } finally {
      setSaving(false);
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-screen bg-gray-50 overflow-hidden">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-2 bg-indigo-700 text-white select-none">
        <span className="text-lg font-bold tracking-tight">⬡ FlowForge</span>
        <input
          className="ml-auto text-sm bg-indigo-600 text-white placeholder-indigo-300
                     rounded-lg px-3 py-1 focus:outline-none focus:ring-2 focus:ring-white/50"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Diagram title"
        />
      </header>

      {/* Prompt bar */}
      <PromptBar onGenerate={handleGenerate} loading={loading} />

      {/* Canvas area */}
      <div className="relative flex-1 overflow-hidden">
        {nodes.length === 0 && !loading && (
          <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm pointer-events-none">
            Enter a prompt above to generate a diagram ✦
          </div>
        )}

        {loading && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70 z-20">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm text-gray-500">Generating diagram…</span>
            </div>
          </div>
        )}

        <DiagramCanvas
          initialNodes={nodes}
          initialEdges={edges}
          onNodesChange={setNodes}
          onEdgesChange={setEdges}
          onNodeClick={setSelectedNode}
        />

        {/* Toolbar (top-right overlay) */}
        <Toolbar
          nodes={nodes}
          edges={edges}
          title={title}
          onAddNode={handleAddNode}
          onSave={handleSave}
          saving={saving}
        />

        {/* Node editor (bottom-center overlay) */}
        <NodeEditor
          node={selectedNode}
          onRename={handleRename}
          onDelete={handleDeleteNode}
          onClose={() => setSelectedNode(null)}
        />
      </div>

      {/* Toasts */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-50 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-4 py-2 rounded-xl shadow-lg text-sm font-medium text-white
              ${t.type === 'error' ? 'bg-red-500' : 'bg-green-600'}`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
