import React, { useState, KeyboardEvent } from 'react';

interface Props {
  onGenerate: (prompt: string) => void;
  loading: boolean;
}

export default function PromptBar({ onGenerate, loading }: Props) {
  const [value, setValue] = useState('');

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || loading) return;
    onGenerate(trimmed);
  };

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="flex gap-2 p-3 bg-white border-b border-gray-200 shadow-sm">
      <textarea
        className="flex-1 resize-none rounded-lg border border-gray-300 px-3 py-2 text-sm
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 min-h-[44px] max-h-32"
        placeholder='Describe a system or process… e.g. "microservices for an e-commerce app"'
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKey}
        rows={1}
        disabled={loading}
      />
      <button
        onClick={submit}
        disabled={loading || !value.trim()}
        className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium
                   hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed
                   transition-colors whitespace-nowrap"
      >
        {loading ? 'Generating…' : '✦ Generate'}
      </button>
    </div>
  );
}
