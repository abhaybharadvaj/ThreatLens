"""Deterministic rule engine. Always runs; the LLM (if configured) only improves the narrative."""
import ipaddress

from .models import IncidentIn, InvestigationOut

BASE_SCORE = {"LOW": 20, "MEDIUM": 40, "HIGH": 60, "CRITICAL": 80}
PRIVILEGED_USERS = {"admin", "administrator", "root", "sa", "superuser"}


def _is_internal(ip: str | None) -> bool | None:
    if not ip:
        return None
    try:
        return ipaddress.ip_address(ip).is_private
    except ValueError:
        return None


def _clamp(score: int) -> int:
    return max(0, min(100, score))


def _brute_force(i: IncidentIn):
    attempts = i.failedAttempts or 0
    window = i.timeWindowMinutes or 1
    rate = attempts / window
    score, ind = 0, []
    ind.append(f"{attempts} failed logins in {window} minute(s) (~{rate:.1f}/min)")
    if rate >= 5:
        score += 20
        ind.append("Attempt rate is far above normal human behaviour (automated tooling likely)")
    elif rate >= 2:
        score += 10
    if (i.username or "").lower() in PRIVILEGED_USERS:
        score += 10
        ind.append(f"Target account '{i.username}' is a privileged account")
    if i.details.get("followedBySuccess"):
        score += 20
        ind.append("A successful login followed the failures - possible account compromise")
    if attempts >= 10 or rate >= 2:
        summary = (
            f"An unusually high number of failed login attempts ({attempts} in {window} minute(s)) was "
            f"detected for the '{i.username}' account from {i.sourceIp}. This behaviour is consistent "
            f"with a potential brute-force attack."
        )
    else:
        summary = (
            f"A small burst of failed logins ({attempts} in {window} minute(s)) was seen for "
            f"'{i.username}' from {i.sourceIp}. This is low volume and may be a mistyped password, "
            f"but is worth a quick check."
        )
    actions = [
        f"Investigate the source IP {i.sourceIp} (reputation, ownership, other activity).",
        "Check whether a successful login followed the failures.",
        "Consider temporarily restricting the source IP after analyst verification.",
        f"Enforce MFA and consider a password reset for '{i.username}'.",
    ]
    return score, ind, summary, actions


def _impossible_travel(i: IncidentIn):
    d = i.details
    prev, cur = d.get("previousCountry", "unknown"), d.get("country", "unknown")
    hours = d.get("hoursBetween", "?")
    ind = [f"Login from {prev}, then from {cur} only {hours} hour(s) later"]
    score = 25
    if (i.username or "").lower() in PRIVILEGED_USERS:
        score += 10
        ind.append("Account is privileged")
    summary = (
        f"User '{i.username}' logged in from {prev} and then from {cur} within {hours} hour(s), "
        f"which is physically implausible. The credentials may be compromised or a VPN/proxy is in use."
    )
    actions = [
        "Contact the user to confirm both logins.",
        "Review the session and recent actions performed after the second login.",
        "Revoke active sessions and force re-authentication if the user denies one login.",
    ]
    return score, ind, summary, actions


def _privilege_escalation(i: IncidentIn):
    d = i.details
    ind = [f"Account '{i.username}' gained role '{d.get('newRole', 'elevated')}'"]
    score = 25
    if not d.get("approvedChange", False):
        score += 15
        ind.append("No approved change request is linked to this role change")
    summary = (
        f"A privilege change was detected for '{i.username}'"
        f"{' with no approved change request' if not d.get('approvedChange') else ''}. "
        "Unapproved escalation is a common step after account takeover."
    )
    actions = [
        "Verify the change with the account owner and the approving manager.",
        "Revert the role if the change cannot be justified.",
        "Audit actions performed with the elevated role.",
    ]
    return score, ind, summary, actions


def _data_exfiltration(i: IncidentIn):
    mb = float(i.details.get("megabytesTransferred", 0))
    dest = i.details.get("destination", "an external host")
    ind = [f"{mb:,.0f} MB sent to {dest}"]
    score = 20
    if mb >= 1000:
        score += 20
        ind.append("Transfer volume exceeds 1 GB")
    if i.details.get("offHours"):
        score += 10
        ind.append("Transfer occurred outside business hours")
    summary = (
        f"Unusually large outbound transfer ({mb:,.0f} MB) from '{i.username}' to {dest}. "
        "This may indicate data exfiltration or an unsanctioned backup."
    )
    actions = [
        "Identify exactly which files or databases were transferred.",
        f"Block or monitor traffic to {dest} pending review.",
        "Interview the user and review their recent access history.",
    ]
    return score, ind, summary, actions


def _port_scan(i: IncidentIn):
    ports = int(i.details.get("portsScanned", 0))
    ind = [f"{ports} distinct ports probed from {i.sourceIp}"]
    score = 10 + (15 if ports >= 100 else 5)
    summary = (
        f"Host {i.sourceIp} probed {ports} ports in a short period, which is typical reconnaissance "
        "activity ahead of an attack."
    )
    actions = [
        f"Check whether {i.sourceIp} is an authorised scanner.",
        "Review firewall logs for follow-up connection attempts to the open ports found.",
        "Block the IP at the perimeter if it is unauthorised.",
    ]
    return score, ind, summary, actions


def _generic(i: IncidentIn):
    ind = [f"Event type: {i.eventType}"]
    summary = i.description or f"A '{i.eventType}' security event was reported and needs analyst review."
    actions = [
        "Review the raw event and related logs.",
        "Correlate with other events from the same user and IP.",
        "Escalate to the security lead if the activity cannot be explained.",
    ]
    return 0, ind, summary, actions


HANDLERS = {
    "BRUTE_FORCE": _brute_force,
    "IMPOSSIBLE_TRAVEL": _impossible_travel,
    "PRIVILEGE_ESCALATION": _privilege_escalation,
    "DATA_EXFILTRATION": _data_exfiltration,
    "PORT_SCAN": _port_scan,
}


def analyze(incident: IncidentIn) -> InvestigationOut:
    handler = HANDLERS.get(incident.eventType.upper(), _generic)
    bonus, indicators, summary, actions = handler(incident)

    score = BASE_SCORE.get((incident.severity or "MEDIUM").upper(), 40) + bonus
    internal = _is_internal(incident.sourceIp)
    if internal is False:
        score += 10
        indicators.append(f"Source IP {incident.sourceIp} is external")
    elif internal is True:
        indicators.append(f"Source IP {incident.sourceIp} is internal - check for a compromised internal host")

    return InvestigationOut(
        summary=summary,
        riskScore=_clamp(score),
        indicators=indicators,
        recommendedActions=actions,
        source="rules",
    )
