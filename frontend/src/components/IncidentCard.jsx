import { Card, CardActionArea, CardContent, Chip, Stack, Typography } from '@mui/material';
import SeverityChip from './SeverityChip.jsx';
import { SEVERITY_HEX } from '../constants.js';

export default function IncidentCard({ incident, onOpen }) {
  const risk = incident.investigation?.riskScore;
  return (
    <Card sx={{ borderLeft: 6, borderColor: SEVERITY_HEX[incident.severity] || 'grey.600' }}>
      <CardActionArea onClick={() => onOpen(incident)}>
        <CardContent>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
            <SeverityChip severity={incident.severity} />
            <Chip size="small" label={incident.status.replace('_', ' ')} />
          </Stack>
          <Typography variant="subtitle1" fontWeight={600} gutterBottom>{incident.title}</Typography>
          <Typography variant="body2" color="text.secondary" noWrap>
            {incident.eventType} {incident.username && `· ${incident.username}`} {incident.sourceIp && `· ${incident.sourceIp}`}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {incident.createdAt && new Date(incident.createdAt).toLocaleString()}
            {risk != null && ` · risk ${risk}/100`}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
}
