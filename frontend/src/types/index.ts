export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  role: 'ADMIN' | 'MEMBER';
  avatar?: string;
  hourlyRate?: number;
  isActive: boolean;
  createdAt: string;
}

export interface Client {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  company?: string;
  address?: string;
  notes?: string;
  isActive: boolean;
  projects?: Project[];
  createdAt: string;
}

export interface Project {
  id: number;
  name: string;
  description?: string;
  color: string;
  status: 'ACTIVE' | 'ARCHIVED' | 'COMPLETED';
  budgetHours?: number;
  hourlyRate?: number;
  startDate?: string;
  endDate?: string;
  client?: Client;
  clientId?: number;
  owner?: User;
  members?: User[];
  isActive: boolean;
  createdAt: string;
}

export interface TimeEntry {
  id: number;
  description?: string;
  startTime: string;
  endTime?: string;
  duration?: number;
  billable: boolean;
  user?: User;
  userId: number;
  project?: Project;
  projectId: number;
  tags?: Tag[];
  createdAt: string;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DashboardData {
  todayHours: number;
  weekHours: number;
  monthHours: number;
  runningTimer: TimeEntry | null;
  recentEntries: TimeEntry[];
  projectBreakdown: { name: string; hours: number; color: string }[];
  weeklyTrend: { day: string; hours: number }[];
}

export interface ReportData {
  totalHours: number;
  billableHours: number;
  revenue: number;
  entriesCount: number;
  byProject: { projectId: number; projectName: string; color: string; hours: number; billableHours: number; revenue: number }[];
  byClient: { clientId: number; clientName: string; hours: number; billableHours: number; revenue: number }[];
  byDay: { date: string; hours: number; billableHours: number }[];
}

export interface TimesheetEntry {
  projectId: number;
  projectName: string;
  color: string;
  entries: Record<string, number>;
  total: number;
}
