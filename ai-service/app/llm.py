"""Optional LLM enrichment. Falls back silently to rule output on any problem."""
import json
import logging
import os

import httpx

from .models import IncidentIn, InvestigationOut

log = logging.getLogger("ai-service")

SYSTEM = (
    "You are a SOC analyst assistant. Given a security incident and preliminary automated findings, "
    "write a concise investigation. Respond with ONLY a JSON object with keys: "
    '"summary" (2-3 sentences), "indicators" (list of short strings), '
    '"recommendedActions" (3-5 short, analyst-verified steps). Do not claim certainty you do not have; '
    "recommend containment only after analyst verification."
)


async def enrich(incident: IncidentIn, baseline: InvestigationOut) -> InvestigationOut:
    api_key = os.getenv("ANTHROPIC_API_KEY")
    if not api_key:
        return baseline
    model = os.getenv("ANTHROPIC_MODEL", "claude-sonnet-4-6")
    user = json.dumps(
        {"incident": incident.model_dump(), "preliminaryFindings": baseline.model_dump()}, default=str
    )
    try:
        async with httpx.AsyncClient(timeout=30) as client:
            r = await client.post(
                "https://api.anthropic.com/v1/messages",
                headers={
                    "x-api-key": api_key,
                    "anthropic-version": "2023-06-01",
                    "content-type": "application/json",
                },
                json={
                    "model": model,
                    "max_tokens": 800,
                    "system": SYSTEM,
                    "messages": [{"role": "user", "content": user}],
                },
            )
            r.raise_for_status()
        text = "".join(b.get("text", "") for b in r.json()["content"] if b.get("type") == "text")
        data = json.loads(text.strip().removeprefix("```json").removesuffix("```").strip())
        return InvestigationOut(
            summary=str(data["summary"]),
            riskScore=baseline.riskScore,  # score stays deterministic and explainable
            indicators=[str(x) for x in data["indicators"]],
            recommendedActions=[str(x) for x in data["recommendedActions"]],
            source="llm",
        )
    except Exception as exc:  # network, auth, bad JSON, missing keys...
        log.warning("LLM enrichment failed, using rule-based result: %s", exc)
        return baseline
