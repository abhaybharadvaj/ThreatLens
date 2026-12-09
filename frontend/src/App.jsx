import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert, AppBar, Box, Button, Card, CardContent, Container, Grid, Stack, Tab, Tabs, Toolbar, Typography,
} from '@mui/material';
import ShieldIcon from '@mui/icons-material/Shield';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import IncidentCard from './components/IncidentCard.jsx';
import IncidentDialog from './components/IncidentDialog.jsx';
import CreateIncidentDialog from './components/CreateIncidentDialog.jsx';
import { SEVERITIES, SEVERITY_HEX } from './constants.js';
import { listIncidents } from './api.js';

export default function App() {
  const [incidents, setIncidents] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setIncidents(await listIncidents());
      setError('');
    } catch (e) {
      setError(`Cannot reach the backend (${e.message}). Is Spring Boot running on port 8080?`);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const counts = useMemo(
    () => Object.fromEntries(SEVERITIES.map((s) => [s, incidents.filter((i) => i.severity === s).length])),
    [incidents]
  );
  const visible = filter === 'ALL' ? incidents : incidents.filter((i) => i.severity === filter);

  const upsert = (inc) => {
    setIncidents((prev) => (prev.some((p) => p.id === inc.id)
      ? prev.map((p) => (p.id === inc.id ? inc : p))
      : [inc, ...prev]));
    setSelected((s) => (s && s.id === inc.id ? inc : s));
  };

  return (
    <>
      <AppBar position="static" color="default" elevation={1}>
        <Toolbar>
          <ShieldIcon color="primary" sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>Security Incident Platform</Typography>
          <Button startIcon={<RefreshIcon />} onClick={load}>Refresh</Button>
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreating(true)} sx={{ ml: 1 }}>
            New incident
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 3 }}>
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Grid container spacing={2} mb={3}>
          {SEVERITIES.map((s) => (
            <Grid key={s} size={{ xs: 6, md: 3 }}>
              <Card sx={{ borderTop: 4, borderColor: SEVERITY_HEX[s] }}>
                <CardContent>
                  <Typography variant="h4">{counts[s]}</Typography>
                  <Typography variant="body2" color="text.secondary">{s}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Tabs value={filter} onChange={(_, v) => setFilter(v)} sx={{ mb: 2 }}>
          <Tab value="ALL" label={`All (${incidents.length})`} />
          {SEVERITIES.slice().reverse().map((s) => <Tab key={s} value={s} label={s} />)}
        </Tabs>

        {visible.length === 0 ? (
          <Box textAlign="center" py={6}>
            <Typography color="text.secondary">
              No incidents. Create one, or run <code>python sample-data/load_sample_data.py</code>.
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1.5}>
            {visible.map((i) => <IncidentCard key={i.id} incident={i} onOpen={setSelected} />)}
          </Stack>
        )}
      </Container>

      <IncidentDialog incident={selected} onClose={() => setSelected(null)} onChanged={upsert} />
      <CreateIncidentDialog open={creating} onClose={() => setCreating(false)} onCreated={upsert} />
    </>
  );
}
