# AI-Powered Security Incident Detection and Investigation Platform

Receives security incidents, stores them in MongoDB, and generates an AI-assisted investigation
(risk score, indicators, recommended actions) for each one.

```
React + MUI  ──REST──▶  Spring Boot  ──REST──▶  FastAPI AI service ──(optional)──▶ LLM API
 (frontend)              (backend)  │            (ai-service)
                                    ▼
                                 MongoDB
```

| Folder | What it is |
|---|---|
| `backend/` | Spring Boot 4 REST API + MongoDB (port 8080) |
| `ai-service/` | FastAPI investigation service (port 8000) |
| `frontend/` | React + Material UI dashboard (port 5173) |
| `sample-data/` | `security-events.json` + loader script |

## Run it (4 terminals)

Prerequisites: Java 17+, Node 18+, Python 3.10+, Docker (or a local MongoDB).

```bash
# 1. MongoDB
docker compose up -d

# 2. AI service
cd ai-service
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --port 8000

# 3. Backend
cd backend
./mvnw spring-boot:run                                 # Windows: mvnw.cmd spring-boot:run

# 4. Frontend
cd frontend
npm install
npm run dev                                            # open http://localhost:5173
```

Load demo data (optionally investigating every incident right away):

```bash
python sample-data/load_sample_data.py --investigate
```

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/incidents` | Create an incident |
| GET | `/api/incidents` | List incidents (newest first, optional `?severity=HIGH`) |
| GET | `/api/incidents/{id}` | Get one incident |
| POST | `/api/incidents/{id}/investigate` | Run AI investigation, store the result |
| PATCH | `/api/incidents/{id}/status` | Set status: `OPEN`, `INVESTIGATED`, `RESOLVED`, `FALSE_POSITIVE` |

Quick check:

```bash
curl -X POST localhost:8080/api/incidents -H 'Content-Type: application/json' -d '{
  "title":"Multiple failed login attempts","eventType":"BRUTE_FORCE","severity":"HIGH",
  "username":"admin","sourceIp":"192.168.1.105","failedAttempts":15,"timeWindowMinutes":2}'
curl -X POST localhost:8080/api/incidents/<id>/investigate
```

## How the AI investigation works

1. A **rule engine** (`ai-service/app/analyzer.py`) always runs. It scores risk 0-100 from severity,
   attempt rate, privileged accounts, external IPs etc. and produces indicators and actions for
   `BRUTE_FORCE`, `IMPOSSIBLE_TRAVEL`, `PRIVILEGE_ESCALATION`, `DATA_EXFILTRATION`, `PORT_SCAN`
   (anything else gets a generic report). It works offline with no API key.
2. If `ANTHROPIC_API_KEY` is set (copy `ai-service/.env.example`, export the variables before starting
   uvicorn), an **LLM** rewrites the summary, indicators and actions. The risk score stays
   rule-based so it is explainable. If the LLM call fails, the rule result is returned.

## Configuration (environment variables)

`MONGODB_URI` (default `mongodb://localhost:27017/security_platform`), `AI_SERVICE_URL`
(default `http://localhost:8000`), `CORS_ALLOWED_ORIGINS`, `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`.

## Tests

```bash
cd ai-service && pytest          # rule engine + endpoint
cd backend && ./mvnw test        # service unit test (+ context test needs MongoDB running)
```
