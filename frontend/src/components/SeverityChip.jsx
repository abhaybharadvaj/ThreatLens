import { Chip } from '@mui/material';
import { SEVERITY_COLOR, SEVERITY_HEX } from '../constants.js';

export default function SeverityChip({ severity }) {
  return (
    <Chip
      size="small"
      label={severity}
      color={SEVERITY_COLOR[severity] || 'default'}
      variant={severity === 'CRITICAL' ? 'filled' : 'outlined'}
      sx={severity === 'CRITICAL' ? { bgcolor: SEVERITY_HEX.CRITICAL, color: '#fff' } : undefined}
    />
  );
}
