import { Router, Request, Response } from 'express';
import { generateDiagram } from '../services/llm';

const router = Router();

router.post('/', async (req: Request, res: Response) => {
  const { prompt } = req.body as { prompt?: string };

  if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
    res.status(400).json({ error: 'prompt is required' });
    return;
  }

  try {
    const diagram = await generateDiagram(prompt.trim());
    res.json(diagram);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    console.error('[/api/generate]', message);
    res.status(500).json({ error: message });
  }
});

export default router;
