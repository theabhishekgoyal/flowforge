import { Schema, model, Document } from 'mongoose';

export interface FlowNodeDoc {
  id: string;
  data: { label: string };
  position: { x: number; y: number };
  type?: string;
}

export interface FlowEdgeDoc {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface DiagramDoc extends Document {
  title: string;
  prompt: string;
  nodes: FlowNodeDoc[];
  edges: FlowEdgeDoc[];
  createdAt: Date;
  updatedAt: Date;
}

const flowNodeSchema = new Schema<FlowNodeDoc>(
  {
    id: { type: String, required: true },
    data: { label: { type: String, required: true } },
    position: { x: { type: Number, default: 0 }, y: { type: Number, default: 0 } },
    type: { type: String },
  },
  { _id: false }
);

const flowEdgeSchema = new Schema<FlowEdgeDoc>(
  {
    id: { type: String, required: true },
    source: { type: String, required: true },
    target: { type: String, required: true },
    label: { type: String },
  },
  { _id: false }
);

const diagramSchema = new Schema<DiagramDoc>(
  {
    title: { type: String, required: true },
    prompt: { type: String, default: '' },
    nodes: [flowNodeSchema],
    edges: [flowEdgeSchema],
  },
  { timestamps: true }
);

export const Diagram = model<DiagramDoc>('Diagram', diagramSchema);
