import axios from 'axios';
import type { LLMDiagram, Diagram } from '../types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
});

export async function generateDiagram(prompt: string): Promise<LLMDiagram> {
  const { data } = await api.post<LLMDiagram>('/api/generate', { prompt });
  return data;
}

export async function saveDiagram(diagram: Omit<Diagram, '_id'>): Promise<Diagram> {
  const { data } = await api.post<Diagram>('/api/diagrams', diagram);
  return data;
}

export async function listDiagrams(): Promise<Diagram[]> {
  const { data } = await api.get<Diagram[]>('/api/diagrams');
  return data;
}

export async function getDiagram(id: string): Promise<Diagram> {
  const { data } = await api.get<Diagram>(`/api/diagrams/${id}`);
  return data;
}

export async function updateDiagram(id: string, patch: Partial<Diagram>): Promise<Diagram> {
  const { data } = await api.put<Diagram>(`/api/diagrams/${id}`, patch);
  return data;
}

export async function deleteDiagram(id: string): Promise<void> {
  await api.delete(`/api/diagrams/${id}`);
}
