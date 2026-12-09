import { useState } from 'react';
import {
  Alert, Box, Button, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Divider, LinearProgress, List, ListItem, ListItemText, MenuItem, Select, Stack, Typography,
} from '@mui/material';
import SeverityChip from './SeverityChip.jsx';
import { STATUSES } from '../constants.js';
import { investigateIncident, updateStatus } from '../api.js';

function Field({ label, value }) {
  if (value == null || value === '') return null;
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2">{String(value)}</Typography>
    </Box>
  );
}

export default function IncidentDialog({ incident, onClose, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!incident) return null;
  const inv = incident.investigation;

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      onChanged(await fn());
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        <Stack direction="row" spacing={2} alignItems="center">
          <SeverityChip severity={incident.severity} />
          <span>{incident.title}</span>
        </Stack>
      </DialogTitle>
      <DialogContent dividers>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
        <Typography variant="body2" color="text.secondary" gutterBottom>{incident.description}</Typography>

        <Stack direction="row" flexWrap="wrap" gap={3} my={2}>
          <Field label="Event type" value={incident.eventType} />
          <Field label="Username" value={incident.username} />
          <Field label="Source IP" value={incident.sourceIp} />
          <Field label="Failed attempts" value={incident.failedAttempts} />
          <Field label="Time window (min)" value={incident.timeWindowMinutes} />
          {Object.entries(incident.details || {}).map(([k, v]) => <Field key={k} label={k} value={v} />)}
        </Stack>

        <Stack direction="row" spacing={2} alignItems="center" mb={2}>
          <Typography variant="body2">Status</Typography>
          <Select size="small" value={incident.status} disabled={busy}
                  onChange={(e) => run(() => updateStatus(incident.id, e.target.value))}>
            {STATUSES.map((s) => <MenuItem key={s} value={s}>{s.replace('_', ' ')}</MenuItem>)}
          </Select>
        </Stack>

        <Divider sx={{ my: 2 }} />
        <Typography variant="h6" gutterBottom>AI investigation</Typography>

        {!inv ? (
          <Alert severity="info">No investigation yet. Click “Run AI investigation”.</Alert>
        ) : (
          <>
            <Stack direction="row" alignItems="center" spacing={2} mb={1}>
              <Typography variant="body2">Risk score</Typography>
              <LinearProgress variant="determinate" value={inv.riskScore} sx={{ flex: 1, height: 8, borderRadius: 4 }}
                              color={inv.riskScore >= 70 ? 'error' : inv.riskScore >= 40 ? 'warning' : 'success'} />
              <Typography variant="body2" fontWeight={700}>{inv.riskScore}/100</Typography>
            </Stack>
            <Typography variant="body1" paragraph>{inv.summary}</Typography>

            <Typography variant="subtitle2">Indicators</Typography>
            <List dense disablePadding>
              {inv.indicators?.map((t, i) => <ListItem key={i}><ListItemText primary={`• ${t}`} /></ListItem>)}
            </List>

            <Typography variant="subtitle2" mt={1}>Recommended actions</Typography>
            <List dense disablePadding>
              {inv.recommendedActions?.map((t, i) => <ListItem key={i}><ListItemText primary={`${i + 1}. ${t}`} /></ListItem>)}
            </List>
            <Typography variant="caption" color="text.secondary">
              Analysis source: {inv.source === 'llm' ? 'LLM-assisted' : 'rule engine'} ·{' '}
              {new Date(inv.investigatedAt).toLocaleString()}
            </Typography>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        <Button variant="contained" disabled={busy} onClick={() => run(() => investigateIncident(incident.id))}
                startIcon={busy ? <CircularProgress size={16} /> : null}>
          {inv ? 'Re-run AI investigation' : 'Run AI investigation'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
