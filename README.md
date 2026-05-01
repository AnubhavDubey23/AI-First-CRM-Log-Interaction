# AI-First CRM – HCP Module: Log Interaction

> **AI-first pharma CRM** where the form is never manually filled — the LangGraph agent auto-populates every field from natural language chat.

Built as a take-home assignment demonstrating an AI-controlled data entry screen for pharmaceutical field representatives to log interactions with Healthcare Professionals (HCPs).

---

## Screenshots

### Empty State — Waiting for AI Input
![Empty State](screenshots/01_empty_state.png)

### Populated Form — AI Extracted All Fields from Chat
![Populated Form](screenshots/02_populated_form.png)

### Assessment + AI Suggested Follow-ups
![Assessment and Follow-ups](screenshots/03_assessment_followups.png)

---

## The Core Idea

The form panel is **100% read-only** — there are no input fields for the user to type into. Every field (HCP name, date, topics discussed, sentiment, outcomes, follow-up actions) is auto-populated by the LangGraph agent after it processes the user's natural language description in the chat.

```
User types:  "Met Dr. Sharma today, discussed OncoBoost Phase III, positive sentiment, shared brochure"
                              ↓
              LangGraph agent runs log_interaction tool
                              ↓
              Form fills itself: name, date, topics, sentiment, follow-ups
```

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Redux Toolkit, Vite, CSS Modules |
| Backend | Python 3.11+, FastAPI, SQLAlchemy ORM |
| AI Agent | LangGraph (StateGraph), LangChain, Groq (`llama-3.3-70b-versatile`) |
| Database | PostgreSQL 17 |
| Styling | Google Inter font, glassmorphism UI, CSS keyframe animations |

---

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── agent/
│   │   │   ├── graph.py       # LangGraph StateGraph — llm_node → tool_node loop
│   │   │   └── tools.py       # 5 @tool decorated functions
│   │   ├── api/
│   │   │   ├── chat.py        # POST /chat/ — runs the agent
│   │   │   ├── interactions.py
│   │   │   └── hcp.py
│   │   ├── db/
│   │   │   ├── database.py
│   │   │   └── init_db.sql    # Schema + seed HCPs
│   │   ├── models/models.py
│   │   └── schemas/schemas.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/
    └── src/
        ├── components/
        │   └── LogInteraction/
        │       ├── InteractionForm.jsx    # Read-only display panel
        │       ├── ChatPanel.jsx          # AI chat interface
        │       ├── SentimentDisplay.jsx
        │       └── AISuggestedFollowups.jsx
        ├── store/slices/
        │   ├── chatSlice.js       # sendMessage → patchForm dispatch
        │   └── interactionSlice.js
        └── styles/global.css      # Animation keyframe library
```

---

## LangGraph Agent — 5 Tools

| # | Tool | What It Does |
|---|------|-------------|
| 1 | `log_interaction` | Parses natural language, extracts structured fields, saves to DB, generates AI summary |
| 2 | `edit_interaction` | Updates specific fields of an existing interaction by ID |
| 3 | `search_hcp` | Fuzzy searches HCPs by name, specialty, territory, or institution |
| 4 | `suggest_follow_ups` | LLM generates 3 contextual next-step actions and saves them back to the record |
| 5 | `get_interaction_history` | Retrieves last 10 interactions for an HCP — gives reps pre-call context |

### Agent Architecture

```
User message
     ↓
  llm_node  ←──────────────────────┐
     ↓                             │
  tool_node (if tool call)         │
     ↓                             │
  should_continue?  ───── yes ─────┘
     ↓ no
  END → return reply + interaction_data + action
```

---

## Data Flow: Chat → Form

```
ChatPanel (user types)
    ↓ dispatch(sendMessage)
chatSlice.sendMessage thunk → POST /api/chat/
    ↓ agent runs, returns { reply, interaction_data, action }
    ↓ dispatch(patchForm(interaction_data))
interactionSlice.patchForm → merges into Redux form state
    ↓
InteractionForm re-renders with new data (read-only, no inputs)
```

---

## Features

- **AI-Controlled Form** — Zero manual input; the LangGraph agent populates every field
- **Natural Language Logging** — Describe the meeting casually; AI extracts all structured data
- **5 Agent Tools** — Log, Edit, Search HCPs, Suggest follow-ups, Get history
- **Sentiment Detection** — Positive / Neutral / Negative auto-detected from message tone
- **AI Suggested Follow-ups** — 3 LLM-generated contextual next steps after each interaction
- **Quick Prompts** — One-click chips for common queries ("Search for oncologists", "Show history for Dr. Sharma")
- **Toast Notifications** — Auto-dismissing success/error feedback on save
- **Glassmorphism UI** — Gradient backgrounds, backdrop-blur cards, CSS keyframe animations

---

## Setup & Run

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL running locally

### 1. Clone

```bash
git clone https://github.com/AnubhavDubey23/AI-First-CRM-Log-Interaction.git
cd AI-First-CRM-Log-Interaction
```

### 2. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # Mac/Linux

pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set DATABASE_URL and GROQ_API_KEY

# Create DB and seed data
psql -U postgres -c "CREATE DATABASE crm_hcp;"
psql -U postgres -d crm_hcp -f app/db/init_db.sql

# Start API server
uvicorn app.main:app --reload --port 8000
```

Swagger docs: http://localhost:8000/docs

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

App: http://localhost:5173

---

## Environment Variables

```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/crm_hcp
GROQ_API_KEY=your_groq_api_key_here
```

Get a free Groq API key at: https://console.groq.com

---

## Example Prompts to Try

| Prompt | What Happens |
|--------|-------------|
| `"Met Dr. Sharma today, discussed OncoBoost Phase III, positive sentiment"` | Logs interaction, populates all form fields |
| `"Search for oncologists"` | Returns matching HCPs from DB |
| `"Suggest follow-ups for interaction 1"` | AI generates 3 actionable next steps |
| `"Show history for Dr. Sharma"` | Returns last 10 interactions |
| `"Edit interaction 1 — change sentiment to Negative"` | Updates the record in DB |

---

## Edge Cases Tested

| Scenario | Behaviour |
|----------|-----------|
| Empty chat input | Log button disabled |
| Non-existent interaction ID | Agent gracefully falls back to available record |
| HCP not in database | Friendly "not found" message |
| Very long natural language message | All key fields correctly extracted |
| Invalid time format on save | Coerced to NULL, save succeeds |
