import { Router, Request, Response } from 'express';
import { Diagram } from '../models/Diagram';

const router = Router();

// GET /api/diagrams  — list (lightweight)
router.get('/', async (_req: Request, res: Response) => {
  try {
    const list = await Diagram.find({}, 'title prompt createdAt updatedAt').sort({ updatedAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch diagrams' });
  }
});

// GET /api/diagrams/:id
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const doc = await Diagram.findById(req.params.id);
    if (!doc) { res.status(404).json({ error: 'Not found' }); return; }
    res.json(doc);
  } catch {
    res.status(500).json({ error: 'Failed to fetch diagram' });
  }
});

// POST /api/diagrams
router.post('/', async (req: Request, res: Response) => {
  try {
    const doc = await Diagram.create(req.body);
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ error: 'Failed to save diagram' });
  }
});

// PUT /api/diagrams/:id
router.put('/:id', async (req: Request, res: Response) => {
  try {
    const doc = await Diagram.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) { res.status(404).json({ error: 'Not found' }); return; }
    res.json(doc);
  } catch {
    res.status(500).json({ error: 'Failed to update diagram' });
  }
});

// DELETE /api/diagrams/:id
router.delete('/:id', async (req: Request, res: Response) => {
  try {
    await Diagram.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Failed to delete diagram' });
  }
});

export default router;
