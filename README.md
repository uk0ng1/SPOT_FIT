# SPOT FIT

SPOT FIT is a React/Vite frontend with a FastAPI calculation backend for reviewing commercial listings in Chuncheon.

The listing data stays in the frontend CSV. Recommendations are rule-based: the frontend sends user conditions and candidate listings to `/api/recommend`, and the backend returns scores, grades, and reasons. Gemini is used only on the final AI report screen to summarize the selected listing, recommendation result, and BEP result.

## Main Flow

1. Enter startup conditions: business type, budget, store size, and priorities.
2. View condition-based recommended listings.
3. Select a listing and compare basic listing information.
4. Run the profitability simulator.
5. Generate the final AI startup report.

## Routes

| Route | Description |
| --- | --- |
| `/` | Landing page |
| `/select-role` | Role selection |
| `/user/input` | Startup condition input |
| `/user/properties` | Condition-based listing comparison |
| `/user/simulator` | Profitability and BEP simulator |
| `/user/report` | Final AI startup report |
| `/broker/dashboard` | Broker dashboard |
| `/broker/register` | Listing registration |
| `/broker/leads` | Lead management |
| `/broker/analytics` | Broker analytics |

## Frontend

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
```

Frontend environment:

```env
VITE_API_BASE_URL=http://localhost:8000
```

## Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Backend environment:

```env
GEMINI_API_KEY=
FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

## API

- `GET /`
- `GET /health`
- `POST /api/recommend` - rule-based recommendation scoring
- `POST /api/simulation/bep` - BEP and profitability calculation
- `POST /api/ai/location-summary` - final report text generation only

## Notes

- Listing data is loaded from `춘천_상가부동산_매물_가상데이터_202606.csv` in the frontend.
- Expected revenue is not a listing attribute. It is shown only after profitability simulation, calculated from average order value, expected daily customers, and monthly open days.
- No API key is exposed in frontend code.
