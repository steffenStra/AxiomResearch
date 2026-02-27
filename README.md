# AxiomResearch

An AI-powered research paper management platform. Upload PDFs, extract metadata automatically, and ask questions across your entire library using a multi-agent RAG system built on LangGraph.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite, Material UI |
| Backend | FastAPI, Python 3.12, LangGraph, LangChain |
| Database | PostgreSQL 15 + pgvector |
| LLM / Embeddings | OpenRouter API |
| Package manager | uv (backend), npm (frontend) |

---

## App walkthrough

### Step 1 — Build your library

![Library view](docs/Axiom_Library.png)

The **Library** is your paper management hub. The left panel lists all uploaded papers with their title, upload date, and a delete button. Clicking a paper opens its detail panel on the right, showing the extracted title, authors, and abstract — all parsed automatically from the PDF by the LLM on upload. Switch to the **Chat** tab to ask targeted questions about that specific paper.

To add a paper, click **Upload PDF** in the top bar and select any PDF file. The backend will parse the text, extract metadata, chunk the content, and store vector embeddings — ready for search within seconds.

---

### Step 2 — Chat with a single paper

![Single paper chat](docs/Axiom_Single_Chat.png)

With a paper selected in the Library, switch to the **Chat** tab. Ask any question and the answer is grounded exclusively in that paper's content. This is useful for deep-diving into a specific paper — understanding methodology, extracting key results, or clarifying terminology.

---

### Step 3 — Research across your entire library

![Research view](docs/Axiom_Research_Chat.png)

The **Research** page is where AxiomResearch shines. Ask any question and a multi-agent system works behind the scenes:

1. **Researcher** — performs a vector similarity search across all your papers and retrieves the most relevant chunks
2. **Synthesizer** — reads the retrieved chunks and writes a structured, grounded answer with inline citations referencing the source papers

The answer always includes a **References** section at the bottom listing every paper cited. No hallucination from training data — the response is built entirely from what's in your library.

---

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) — for PostgreSQL
- [uv](https://docs.astral.sh/uv/getting-started/installation/) — Python package manager
- [Node.js](https://nodejs.org/) 20+ and npm
- An [OpenRouter](https://openrouter.ai/) API key

---

## Local setup

### 1. Clone the repo

```bash
git clone https://github.com/your-username/AxiomResearch.git
cd AxiomResearch
```

### 2. Configure environment variables

Copy the example file and fill in your values:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
# Database
POSTGRES_USER=aiuser
POSTGRES_PASSWORD=aipassword
POSTGRES_DB=ai_research
POSTGRES_HOST=localhost
POSTGRES_PORT=5432

# OpenRouter
OPENROUTER_API_KEY=your_openrouter_api_key_here
OPENROUTER_MODEL=mistralai/ministral-14b-2512
OPENROUTER_EMBEDDING_MODEL=openai/text-embedding-3-small
```

> You can swap `OPENROUTER_MODEL` for any model available on OpenRouter, e.g. `anthropic/claude-3.5-sonnet` or `openai/gpt-4o`.

### 3. Start the database

```bash
docker compose up -d
```

This starts PostgreSQL 15 with the pgvector extension on port 5432.

### 4. Set up the backend

```bash
cd backend

# Install uv if you don't have it
curl -LsSf https://astral.sh/uv/install.sh | sh

# Install dependencies
uv sync

# Run database migrations
uv run alembic upgrade head

# Start the server
uv run uvicorn app.main:app --reload
```

The API is now running at `http://localhost:8000`. Interactive docs are at `http://localhost:8000/docs`.

### 5. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

The app is now running at `http://localhost:5173`.

---

## Project structure

```
AxiomResearch/
├── backend/
│   ├── app/
│   │   ├── api/            # FastAPI route handlers (papers, chat)
│   │   ├── core/           # Settings via Pydantic BaseSettings
│   │   ├── db/             # SQLAlchemy models & async session
│   │   ├── services/       # Parsing, embedding, RAG, retrieval, etc.
│   │   ├── prompts/        # Markdown prompt templates
│   │   └── utils/          # Graph logger, prompt loader
│   ├── alembic/            # Database migrations
│   ├── uploads/            # Stored PDF files
│   ├── logs/               # RAG graph execution logs (JSON lines)
│   └── pyproject.toml
├── frontend/
│   ├── src/
│   │   ├── pages/          # Library, Research
│   │   ├── components/     # Header, Chat
│   │   └── api.ts          # Typed API client
│   └── package.json
└── docker-compose.yml
```

---

## API reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/papers/fetch_all` | List all papers |
| `POST` | `/papers` | Upload a PDF |
| `DELETE` | `/papers/{id}` | Delete a paper and its chunks |
| `GET` | `/papers/file/{id}` | Serve the original PDF |
| `POST` | `/chat/ask_question` | Ask a question about a single paper |
| `POST` | `/chat/research` | Cross-library research query |
| `GET` | `/health` | Health check |

Full interactive docs available at `http://localhost:8000/docs` once the backend is running.
