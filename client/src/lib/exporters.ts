import type { FlowNode, FlowEdge } from '../types';

/** Export diagram as raw JSON download */
export function exportJSON(nodes: FlowNode[], edges: FlowEdge[], title: string): void {
  const blob = new Blob(
    [JSON.stringify({ title, nodes, edges }, null, 2)],
    { type: 'application/json' }
  );
  triggerDownload(blob, `${slug(title)}.json`);
}

/** Export the React Flow viewport element as PNG via html-to-image (loaded lazily) */
export async function exportPNG(title: string): Promise<void> {
  const el = document.querySelector<HTMLElement>('.react-flow__viewport');
  if (!el) return;
  const { toPng } = await import('html-to-image');
  const dataUrl = await toPng(el, { backgroundColor: '#ffffff' });
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${slug(title)}.png`;
  link.click();
}

/** Export as SVG */
export async function exportSVG(title: string): Promise<void> {
  const el = document.querySelector<HTMLElement>('.react-flow__viewport');
  if (!el) return;
  const { toSvg } = await import('html-to-image');
  const dataUrl = await toSvg(el, { backgroundColor: '#ffffff' });
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${slug(title)}.svg`;
  link.click();
}

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function slug(title: string): string {
  return title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') || 'diagram';
}
