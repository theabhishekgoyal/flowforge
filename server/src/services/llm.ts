import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import { z } from 'zod';

// ── LLM output schema ──────────────────────────────────────────────────────────
const LLMNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
});

const LLMEdgeSchema = z.object({
  source: z.string(),
  target: z.string(),
  label: z.string().optional(),
});

const LLMResponseSchema = z.object({
  nodes: z.array(LLMNodeSchema).min(1),
  edges: z.array(LLMEdgeSchema),
});

export type LLMNode = z.infer<typeof LLMNodeSchema>;
export type LLMEdge = z.infer<typeof LLMEdgeSchema>;
export type LLMDiagram = z.infer<typeof LLMResponseSchema>;

// ── System prompt ──────────────────────────────────────────────────────────────
const SYSTEM_PROMPT = `You are a diagram generator. Given a description, output a directed graph as
STRICT JSON and nothing else — no markdown, no commentary, no code fences.

Schema:
{
  "nodes": [{ "id": string, "label": string }],
  "edges": [{ "source": string, "target": string, "label"?: string }]
}

Rules:
- ids must be short unique strings ("n1", "n2", ...).
- Every edge source/target must reference an existing node id.
- Keep it to 4–15 nodes unless the prompt clearly needs more.
- Do NOT include positions or coordinates.
- Return ONLY the JSON object.`;

// ── Parse & validate LLM text ──────────────────────────────────────────────────
function parseAndValidate(raw: string): LLMDiagram {
  // Strip accidental code fences
  const cleaned = raw
    .replace(/^```[\w]*\n?/m, '')
    .replace(/\n?```$/m, '')
    .trim();

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error(`LLM returned non-JSON: ${cleaned.slice(0, 200)}`);
  }

  const result = LLMResponseSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error(`LLM JSON failed validation: ${result.error.message}`);
  }

  // Verify edge references
  const nodeIds = new Set(result.data.nodes.map((n) => n.id));
  for (const edge of result.data.edges) {
    if (!nodeIds.has(edge.source)) throw new Error(`Edge references unknown source: ${edge.source}`);
    if (!nodeIds.has(edge.target)) throw new Error(`Edge references unknown target: ${edge.target}`);
  }

  return result.data;
}

// ── Anthropic call ─────────────────────────────────────────────────────────────
async function callAnthropic(prompt: string): Promise<LLMDiagram> {
  const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  const msg = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: prompt }],
  });
  const text = msg.content[0].type === 'text' ? msg.content[0].text : '';
  return parseAndValidate(text);
}

// ── OpenAI call ────────────────────────────────────────────────────────────────
async function callOpenAI(prompt: string): Promise<LLMDiagram> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const resp = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    response_format: { type: 'json_object' },
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
  });
  const text = resp.choices[0]?.message?.content ?? '';
  return parseAndValidate(text);
}

// ── Public entry ───────────────────────────────────────────────────────────────
export async function generateDiagram(prompt: string): Promise<LLMDiagram> {
  const provider = (process.env.LLM_PROVIDER ?? 'anthropic').toLowerCase();
  if (provider === 'openai') return callOpenAI(prompt);
  return callAnthropic(prompt);
}
