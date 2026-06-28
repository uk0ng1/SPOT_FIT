# SPOT FIT Backend

FastAPI server for rule-based recommendation scoring, BEP simulation, and final report text generation.

The recommendation API does not use AI. It scores frontend-provided candidate listings with deterministic rules. The Gemini-related endpoint is reserved for the final report screen, where selected listing, recommendation result, and BEP result are summarized as natural language.

## Run Locally

```bash
cd backend
python -m venv venv
```

Windows:

```bash
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

macOS/Linux:

```bash
source venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## Environment

Create `backend/.env` if needed:

```env
GEMINI_API_KEY=
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

`GEMINI_API_KEY` is optional. If it is missing or a report-generation call fails, the API returns a deterministic fallback summary.

## Endpoints

- `GET /`
- `GET /health`
- `POST /api/recommend`
- `POST /api/simulation/bep`
- `POST /api/ai/location-summary`
