from fastapi import FastAPI

from .analyzer import analyze
from .llm import enrich
from .models import IncidentIn, InvestigationOut

app = FastAPI(title="Security Incident AI Service", version="0.1.0")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/investigate", response_model=InvestigationOut)
async def investigate(incident: IncidentIn) -> InvestigationOut:
    baseline = analyze(incident)
    return await enrich(incident, baseline)
