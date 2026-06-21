import React, { useState, useEffect } from 'react';
import type { FlowNode } from '../types';

interface Props {
  node: FlowNode | null;
  onRename: (id: string, label: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function NodeEditor({ node, onRename, onDelete, onClose }: Props) {
  const [label, setLabel] = useState('');

  useEffect(() => {
    if (node) setLabel(node.data.label);
  }, [node]);

  if (!node) return null;

  return (
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10
                    bg-white rounded-xl shadow-xl border border-gray-200
                    p-4 flex items-center gap-3 min-w-[320px]">
      <input
        className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm
                   focus:outline-none focus:ring-2 focus:ring-indigo-500"
        value={label}
        onChange={(e) => setLabel(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onRename(node.id, label);
          if (e.key === 'Escape') onClose();
        }}
        autoFocus
      />
      <button
        onClick={() => onRename(node.id, label)}
        className="px-3 py-1.5 text-sm rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
      >
        Rename
      </button>
      <button
        onClick={() => { onDelete(node.id); onClose(); }}
        className="px-3 py-1.5 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600"
      >
        Delete
      </button>
      <button
        onClick={onClose}
        className="px-3 py-1.5 text-sm rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200"
      >
        ✕
      </button>
    </div>
  );
}
