import React from 'react';
import type { FlowNode, FlowEdge } from '../types';
import { exportJSON, exportPNG, exportSVG } from '../lib/exporters';

interface Props {
  nodes: FlowNode[];
  edges: FlowEdge[];
  title: string;
  onAddNode: () => void;
  onSave: () => void;
  saving: boolean;
}

export default function Toolbar({ nodes, edges, title, onAddNode, onSave, saving }: Props) {
  return (
    <div className="absolute top-3 right-3 z-10 flex flex-col gap-2">
      {/* Edit */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-2 flex flex-col gap-1">
        <button
          onClick={onAddNode}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg
                     hover:bg-gray-100 text-gray-700 transition-colors"
        >
          ＋ Add Node
        </button>
      </div>

      {/* Save */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-2 flex flex-col gap-1">
        <button
          onClick={onSave}
          disabled={saving || nodes.length === 0}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg
                     bg-indigo-600 text-white hover:bg-indigo-700
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {saving ? 'Saving…' : '💾 Save'}
        </button>
      </div>

      {/* Export */}
      <div className="bg-white rounded-xl shadow border border-gray-200 p-2 flex flex-col gap-1">
        <p className="text-xs text-gray-400 px-2 pb-1 font-medium uppercase tracking-wide">Export</p>
        <button
          onClick={() => exportPNG(title)}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 text-gray-700"
        >
          🖼 PNG
        </button>
        <button
          onClick={() => exportSVG(title)}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 text-gray-700"
        >
          📐 SVG
        </button>
        <button
          onClick={() => exportJSON(nodes, edges, title)}
          className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg hover:bg-gray-100 text-gray-700"
        >
          ﹛ JSON
        </button>
      </div>
    </div>
  );
}
