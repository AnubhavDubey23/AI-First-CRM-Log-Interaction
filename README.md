# AI-First CRM – HCP Module

An AI-powered CRM screen for pharma field reps to log interactions with Healthcare Professionals (HCPs). Features a dual-interface: **structured form** and **conversational AI chat** — both powered by a LangGraph agent using Groq's `gemma2-9b-it` model.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Redux Toolkit, Vite, CSS Modules |
| Backend | Python 3.11+, FastAPI, SQLAlchemy |
| AI Agent | LangGraph, LangChain, Groq (`gemma2-9b-it`) |
| Database | PostgreSQL |
| Font | Google Inter |

---

## Project Structure

```
/
├── backend/
│   ├── app/
│   │   ├── agent/         # LangGraph agent + 5 tools
│   │   ├── api/           # FastAPI route handlers
│   │   ├── db/            # SQLAlchemy engine + init SQL
│   │   ├── models/        # ORM models
│   │   └── schemas/       # Pydantic schemas
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/    # React UI components
    │   ├── store/         # Redux store + slices
    │   ├── api/           # Axios client
    │   └── styles/        # Global CSS
    ├── index.html
    └── package.json
```

---

## LangGraph Agent — 5 Tools

| # | Tool | Purpose |
|---|------|---------|
| 1 | `log_interaction` | Saves a new HCP interaction to the DB. Uses Groq LLM to extract entities from natural language and generate a structured summary. |
| 2 | `edit_interaction` | Updates specific fields of an existing interaction by ID. |
| 3 | `search_hcp` | Fuzzy searches HCPs by name, specialty, territory, or institution. |
| 4 | `suggest_follow_ups` | Calls the LLM to generate 3 contextual follow-up actions based on interaction content and saves them back to the record. |
| 5 | `get_interaction_history` | Retrieves the 10 most recent interactions for a given HCP — gives reps pre-call context. |

---

## Setup & Run

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL running locally

### 1. Clone & configure

```bash
git clone <your-repo-url>
cd crm-hcp
```

### 2. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set DATABASE_URL and GROQ_API_KEY

# Create DB and seed data
psql -U postgres -c "CREATE DATABASE crm_hcp;"
psql -U postgres -d crm_hcp -f app/db/init_db.sql

# Start the API server
uvicorn app.main:app --reload --port 8000
```

API docs available at: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173

---

## Environment Variables

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/crm_hcp
GROQ_API_KEY=your_groq_api_key_here
```

Get a free Groq API key at: https://console.groq.com

---

## Features

- **Structured Form** — Log HCP interactions with dropdowns, date pickers, material/sample selectors, sentiment radio buttons, and AI-suggested follow-ups
- **AI Chat Interface** — Describe interactions in natural language; the LangGraph agent auto-fills the form fields
- **HCP Search** — Real-time fuzzy search of the HCP database
- **AI Summaries** — LLM automatically summarizes logged interactions
- **Follow-up Suggestions** — AI generates actionable next steps after each interaction
