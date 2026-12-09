from fastapi.testclient import TestClient

from app.analyzer import analyze
from app.main import app
from app.models import IncidentIn


def brute():
    return IncidentIn(eventType="BRUTE_FORCE", severity="HIGH", username="admin",
                      sourceIp="192.168.1.105", failedAttempts=15, timeWindowMinutes=2)


def test_brute_force_mentions_attack_and_scores_high():
    r = analyze(brute())
    assert "brute-force" in r.summary
    assert r.riskScore >= 80
    assert any("successful login" in a for a in r.recommendedActions)


def test_unknown_event_type_falls_back():
    r = analyze(IncidentIn(eventType="WEIRD_THING", severity="LOW"))
    assert r.source == "rules" and r.recommendedActions


def test_score_is_clamped():
    i = brute()
    i.details = {"followedBySuccess": True}
    i.sourceIp = "8.8.8.8"
    i.severity = "CRITICAL"
    assert analyze(i).riskScore == 100


def test_endpoint():
    c = TestClient(app)
    r = c.post("/investigate", json=brute().model_dump())
    assert r.status_code == 200
    assert r.json()["riskScore"] > 0
