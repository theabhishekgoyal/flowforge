# FlowForge — AI Diagram Generator

> Turn natural-language prompts into editable flowcharts and architecture diagrams. Type "microservices architecture for an e-commerce app" and get a live, draggable, editable diagram on a canvas — then tweak, save, and export it.

This README doubles as a **build spec**. An AI coding assistant (Copilot / Cursor / Claude Code) can follow the phases below in order to scaffold and implement the project.

---

## 1. What It Does

1. User types a prompt describing a system, process, or flow.
2. The app sends it to an LLM, which returns a structured list of **nodes** and **edges** (JSON).
3. The frontend auto-lays-out and renders the diagram on an interactive canvas.
4. User edits it: drag nodes, rename labels, add/delete nodes and edges.
5. User saves the diagram (persisted to a database) and can export it as PNG / SVG / JSON.

---

## 2. Tech Stack

**Frontend**
- React 18 + TypeScript (Vite)
- React Flow (canvas, nodes, edges, drag, zoom, pan)
- dagre (automatic graph layout — computes node positions)
- Tailwind CSS (styling)
- Axios (API calls)

**Backend**
- Node.js + Express + TypeScript
- LLM proxy endpoint (keeps the API key server-side — never call the LLM directly from the browser)
- Mongoose (MongoDB ODM)

**AI**
- LLM API — Anthropic Claude (`claude-sonnet-4-6`) **or** OpenAI (`gpt-4o-mini`). Either works; the backend abstracts it.

**Database**
- MongoDB (Atlas free tier is fine)

**Deployment / DevOps**
- Frontend: Vercel
- Backend: Render or Railway
- Docker (Dockerfile for the backend — adds a recruiter-searched keyword)

---

## 3. Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         BROWSER (Client)                      │
│                                                               │
│   React + TypeScript + React Flow                             │
│   ┌──────────────┐   ┌───────────────┐   ┌────────────────┐  │
│   │ Prompt Input │   │ Diagram Canvas │   │ Toolbar/Export │  │
│   └──────┬───────┘   └───────┬───────┘   └────────┬───────┘  │
│          │                   │                     │          │
└──────────┼───────────────────┼─────────────────────┼─────────┘
           │ POST /api/generate │ (in-memory edits)   │
           ▼                    ▼                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND (Node + Express)                   │
│                                                               │
│   /api/generate  ──►  LLM Service  ──►  [Anthropic / OpenAI] │
│   /api/diagrams  ──►  Mongoose  ──►  [ MongoDB ]              │
└─────────────────────────────────────────────────────────────┘
```

**Why the backend proxies the LLM:** the API key must stay on the server. The browser sends a prompt to `/api/generate`; the backend calls the LLM and returns clean node/edge JSON.

**Why dagre does layout:** the LLM only has to return *what* the nodes and edges are (labels + connections). The frontend runs dagre to compute `x/y` positions automatically. This makes LLM output far more reliable than asking it to invent coordinates.

---

## 4. Working Flow (Data Flow)

```
User prompt
   │
   ▼
POST /api/generate  { prompt: "..." }
   │
   ▼
Backend builds an LLM request with a strict system prompt
   │
   ▼
LLM returns JSON: { nodes: [...], edges: [...] }   (labels + connections only)
   │
   ▼
Backend validates JSON, returns it to frontend
   │
   ▼
Frontend runs dagre layout → assigns x/y to each node
   │
   ▼
React Flow renders the diagram
   │
   ▼
User edits (drag / rename / add / delete)  → state held in React
   │
   ▼
User clicks Save → POST /api/diagrams { title, nodes, edges }
   │
   ▼
Mongoose stores it in MongoDB
```

---

## 5. Project Structure

```
flowforge/
├── client/                       # React + Vite + TS frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── PromptBar.tsx      # prompt input + generate button
│   │   │   ├── DiagramCanvas.tsx  # React Flow wrapper
│   │   │   ├── Toolbar.tsx        # add node, export, save
│   │   │   └── NodeEditor.tsx     # rename / delete selected node
│   │   ├── lib/
│   │   │   ├── api.ts             # axios calls to backend
│   │   │   ├── layout.ts          # dagre auto-layout helper
│   │   │   └── exporters.ts       # PNG / SVG / JSON export
│   │   ├── types.ts               # shared Node/Edge/Diagram types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── tailwind.config.js
│   └── package.json
│
├── server/                       # Node + Express + TS backend
│   ├── src/
│   │   ├── routes/
│   │   │   ├── generate.ts        # POST /api/generate (LLM proxy)
│   │   │   └── diagrams.ts        # CRUD for saved diagrams
│   │   ├── services/
│   │   │   └── llm.ts             # LLM call + prompt + JSON validation
│   │   ├── models/
│   │   │   └── Diagram.ts         # Mongoose schema
│   │   ├── db.ts                  # MongoDB connection
│   │   └── index.ts               # Express app
│   ├── Dockerfile
│   └── package.json
│
└── README.md
```

---

## 6. Data Model (MongoDB / Mongoose)

```ts
// server/src/models/Diagram.ts
interface DiagramDoc {
  _id: string;
  title: string;
  prompt: string;          // original prompt that generated it
  nodes: FlowNode[];       // React Flow node objects (with positions)
  edges: FlowEdge[];       // React Flow edge objects
  createdAt: Date;
  updatedAt: Date;
}
```

Shared node/edge shape (React Flow compatible):

```ts
// shared types
type FlowNode = {
  id: string;
  data: { label: string };
  position: { x: number; y: number };
  type?: string;           // 'default' | 'input' | 'output'
};

type FlowEdge = {
  id: string;
  source: string;          // node id
  target: string;          // node id
  label?: string;
};
```

---

## 7. API Endpoints

| Method | Route                  | Body                                   | Returns                       |
|--------|------------------------|----------------------------------------|-------------------------------|
| POST   | `/api/generate`        | `{ prompt: string }`                   | `{ nodes, edges }` (no positions) |
| GET    | `/api/diagrams`        | —                                      | `Diagram[]` (list, no heavy data) |
| GET    | `/api/diagrams/:id`    | —                                      | `Diagram`                     |
| POST   | `/api/diagrams`        | `{ title, prompt, nodes, edges }`      | created `Diagram`             |
| PUT    | `/api/diagrams/:id`    | `{ title?, nodes?, edges? }`           | updated `Diagram`             |
| DELETE | `/api/diagrams/:id`    | —                                      | `{ success: true }`           |

---

## 8. LLM Integration (the important part)

The backend sends a **strict system prompt** so the model returns only JSON. The LLM returns nodes (labels only) and edges (connections); the **frontend** computes positions with dagre.

**System prompt (in `server/src/services/llm.ts`):**

```
You are a diagram generator. Given a description, output a directed graph as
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
- Return ONLY the JSON object.
```

**Backend processing:**
1. Send `{ system prompt, user prompt }` to the LLM.
2. Strip any accidental code fences, `JSON.parse` the response.
3. Validate: every edge references a real node id; ids are unique.
4. Map LLM nodes → `FlowNode` shape (`data.label`, empty position placeholder).
5. Return `{ nodes, edges }` to the client.

**Frontend then:**
1. Calls `layout.ts` (dagre) to assign `x/y` to each node.
2. Feeds nodes/edges into React Flow.

---

## 9. Environment Variables

**server/.env**
```
PORT=4000
MONGODB_URI=mongodb+srv://...        # MongoDB Atlas connection string
LLM_PROVIDER=anthropic               # or "openai"
ANTHROPIC_API_KEY=sk-ant-...         # if using Anthropic
OPENAI_API_KEY=sk-...                # if using OpenAI
CLIENT_ORIGIN=http://localhost:5173  # for CORS
```

**client/.env**
```
VITE_API_BASE_URL=http://localhost:4000
```

---

## 10. Getting Started

```bash
# Backend
cd server
npm install
cp .env.example .env        # fill in keys
npm run dev                 # starts Express on :4000

# Frontend (separate terminal)
cd client
npm install
npm run dev                 # starts Vite on :5173
```

---

## 11. Build Roadmap (Phased)

### ✅ Phase 1 — TODAY (~55%, fully demoable)
Goal: prompt → diagram → edit, working end to end. This alone is resume-worthy.
- [ ] Scaffold `client` (Vite + React + TS + Tailwind) and `server` (Express + TS).
- [ ] Backend `POST /api/generate` → calls LLM with the system prompt above → returns validated `{ nodes, edges }`.
- [ ] Frontend `PromptBar` → calls `/api/generate`.
- [ ] `layout.ts` (dagre) assigns positions.
- [ ] `DiagramCanvas` renders nodes/edges with React Flow (drag, zoom, pan built in).
- [ ] Edit: select a node to rename, add node button, delete node/edge.
- [ ] Basic Tailwind UI (prompt bar on top, canvas fills the screen).

**At the end of Phase 1 you have a working AI demo — record a 20-second GIF for the README.**

### ⏳ Phase 2 — Persistence (~75%)
- [ ] MongoDB connection + `Diagram` model.
- [ ] `POST /api/diagrams`, `GET /api/diagrams`, `GET /:id`, `PUT /:id`, `DELETE /:id`.
- [ ] Frontend: Save button, "My Diagrams" list, load a saved diagram.

### ⏳ Phase 3 — Export & Undo/Redo (~90%)
- [ ] Export to PNG (html-to-image), SVG, and raw JSON.
- [ ] Undo/redo using a command/history stack (reuse the pattern you know).

### ⏳ Phase 4 — Ship It (100%)
- [ ] Dockerfile for the backend.
- [ ] Deploy: frontend → Vercel, backend → Render/Railway.
- [ ] Polish README: screenshot, GIF, live demo link, setup steps.

---

## 12. Future Enhancements (optional, post-resume)
- User auth (JWT) and per-user diagram libraries.
- Real-time collaboration (WebSockets / Yjs).
- More node types and themes.
- Shareable public links.
- Refine-via-chat ("make the database layer red", "add a cache between API and DB").

---

## 13. Instructions for the AI Coding Assistant
Build **strictly in Phase order**. Do **Phase 1 completely first** and confirm the prompt→diagram→edit loop works before touching persistence. Priorities:
1. Use **React Flow** for the canvas — do not hand-roll canvas rendering.
2. Use **dagre** for layout — the LLM must NOT return coordinates.
3. Keep the **LLM API key on the backend only**; the client calls `/api/generate`.
4. Validate LLM JSON server-side and fail gracefully (return a clear error if parsing fails, and have the client show a toast).
5. Keep TypeScript types shared/consistent between client and server (`FlowNode`, `FlowEdge`, `Diagram`).
6. Tailwind for all styling; keep the UI clean and minimal.
