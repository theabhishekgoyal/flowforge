import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db';
import generateRouter from './routes/generate';
import diagramsRouter from './routes/diagrams';

const app = express();
const PORT = process.env.PORT ?? 4000;

app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? 'http://localhost:5173' }));
app.use(express.json());

app.use('/api/generate', generateRouter);
app.use('/api/diagrams', diagramsRouter);

app.get('/api/health', (_req, res) => res.json({ ok: true }));

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`FlowForge server running on http://localhost:${PORT}`);
  });
});
