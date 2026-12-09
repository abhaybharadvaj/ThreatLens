import { useState } from 'react';
import {
  Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField,
} from '@mui/material';
import { EVENT_TYPES, SEVERITIES } from '../constants.js';
import { createIncident } from '../api.js';

const EMPTY = {
  title: '', description: '', username: '', sourceIp: '', eventType: 'BRUTE_FORCE',
  severity: 'MEDIUM', failedAttempts: '', timeWindowMinutes: '',
};

export default function CreateIncidentDialog({ open, onClose, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async () => {
    try {
      const body = { ...form };
      ['failedAttempts', 'timeWindowMinutes'].forEach((k) => {
        body[k] = body[k] === '' ? null : Number(body[k]);
      });
      Object.keys(body).forEach((k) => body[k] === '' && delete body[k]);
      onCreated(await createIncident(body));
      setForm(EMPTY);
      setError('');
      onClose();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Report security incident</DialogTitle>
      <DialogContent>
        <Stack spacing={2} mt={1}>
          {error && <Alert severity="error">{error}</Alert>}
          <TextField label="Title" required value={form.title} onChange={set('title')} />
          <TextField label="Description" multiline minRows={2} value={form.description} onChange={set('description')} />
          <Stack direction="row" spacing={2}>
            <TextField select fullWidth label="Event type" value={form.eventType} onChange={set('eventType')}>
              {EVENT_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            <TextField select fullWidth label="Severity" value={form.severity} onChange={set('severity')}>
              {SEVERITIES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </TextField>
          </Stack>
          <Stack direction="row" spacing={2}>
            <TextField fullWidth label="Username" value={form.username} onChange={set('username')} />
            <TextField fullWidth label="Source IP" value={form.sourceIp} onChange={set('sourceIp')} />
          </Stack>
          <Stack direction="row" spacing={2}>
            <TextField fullWidth type="number" label="Failed attempts" value={form.failedAttempts} onChange={set('failedAttempts')} />
            <TextField fullWidth type="number" label="Time window (min)" value={form.timeWindowMinutes} onChange={set('timeWindowMinutes')} />
          </Stack>
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={submit} disabled={!form.title}>Create</Button>
      </DialogActions>
    </Dialog>
  );
}
