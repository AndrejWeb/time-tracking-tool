import { Parser } from 'json2csv';

interface TimeEntryRow {
  Date: string;
  Project: string;
  Client: string;
  Description: string;
  'Start Time': string;
  'End Time': string;
  'Duration (hours)': string;
  Billable: string;
  Tags: string;
  User: string;
}

export function generateCsv(entries: TimeEntryRow[]): string {
  const fields = [
    'Date',
    'Project',
    'Client',
    'Description',
    'Start Time',
    'End Time',
    'Duration (hours)',
    'Billable',
    'Tags',
    'User',
  ];

  const parser = new Parser({ fields });
  return parser.parse(entries);
}

export function formatEntryForCsv(entry: {
  startTime: Date;
  endTime: Date | null;
  duration: number | null;
  description: string | null;
  billable: boolean;
  project: { name: string; client: { name: string } | null };
  user: { firstName: string; lastName: string };
  tags: { name: string }[];
}): TimeEntryRow {
  const durationHours = entry.duration
    ? (entry.duration / 3600).toFixed(2)
    : '';

  return {
    Date: entry.startTime.toISOString().split('T')[0],
    Project: entry.project.name,
    Client: entry.project.client?.name || '',
    Description: entry.description || '',
    'Start Time': entry.startTime.toISOString(),
    'End Time': entry.endTime ? entry.endTime.toISOString() : '',
    'Duration (hours)': durationHours,
    Billable: entry.billable ? 'Yes' : 'No',
    Tags: entry.tags.map((t) => t.name).join(', '),
    User: `${entry.user.firstName} ${entry.user.lastName}`,
  };
}
