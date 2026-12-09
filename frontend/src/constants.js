export const SEVERITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const STATUSES = ['OPEN', 'INVESTIGATED', 'RESOLVED', 'FALSE_POSITIVE'];
export const EVENT_TYPES = [
  'BRUTE_FORCE', 'IMPOSSIBLE_TRAVEL', 'PRIVILEGE_ESCALATION',
  'DATA_EXFILTRATION', 'PORT_SCAN', 'OTHER',
];
export const SEVERITY_COLOR = {
  LOW: 'success', MEDIUM: 'warning', HIGH: 'error', CRITICAL: 'error',
};
export const SEVERITY_HEX = {
  LOW: '#66bb6a', MEDIUM: '#ffa726', HIGH: '#ef5350', CRITICAL: '#b71c1c',
};
