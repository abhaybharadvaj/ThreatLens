async function request(path, options = {}) {
  const res = await fetch(`/api/incidents${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    let message = `${res.status} ${res.statusText}`;
    try {
      const body = await res.json();
      message = body.message || body.error || message;
    } catch { /* ignore */ }
    throw new Error(message);
  }
  return res.json();
}

export const listIncidents = (severity) =>
  request(severity && severity !== 'ALL' ? `?severity=${severity}` : '');
export const createIncident = (body) => request('', { method: 'POST', body: JSON.stringify(body) });
export const investigateIncident = (id) => request(`/${id}/investigate`, { method: 'POST' });
export const updateStatus = (id, status) =>
  request(`/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
