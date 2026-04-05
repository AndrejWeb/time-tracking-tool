import prisma from '../../utils/prisma';
import { Prisma } from '@prisma/client';
import { generateCsv, formatEntryForCsv } from '../../utils/csv';

interface ReportFilters {
  startDate?: string;
  endDate?: string;
  projectId?: number;
  clientId?: number;
  userId?: number;
  billable?: boolean;
}

function buildWhere(filters: ReportFilters): any {
  const where: any = {};

  if (filters.startDate || filters.endDate) {
    where.startTime = {};
    if (filters.startDate) where.startTime.gte = new Date(filters.startDate);
    if (filters.endDate) where.startTime.lte = new Date(filters.endDate);
  }

  if (filters.projectId) where.projectId = filters.projectId;
  if (filters.userId) where.userId = filters.userId;
  if (filters.billable !== undefined) where.billable = filters.billable;

  if (filters.clientId) {
    where.project = { clientId: filters.clientId };
  }

  return where;
}

export class ReportsService {
  async getSummary(filters: ReportFilters) {
    const where = buildWhere(filters);

    const [total, billable] = await Promise.all([
      prisma.timeEntry.aggregate({
        where: { ...where, duration: { not: null } },
        _sum: { duration: true },
        _count: true,
      }),
      prisma.timeEntry.aggregate({
        where: { ...where, billable: true, duration: { not: null } },
        _sum: { duration: true },
      }),
    ]);

    const totalSeconds = total._sum.duration || 0;
    const billableSeconds = billable._sum.duration || 0;
    const totalHours = totalSeconds / 3600;
    const billableHours = billableSeconds / 3600;

    // Estimate revenue from project hourly rates
    const billableEntries = await prisma.timeEntry.findMany({
      where: { ...where, billable: true, duration: { not: null } },
      select: {
        duration: true,
        project: { select: { hourlyRate: true } },
        user: { select: { hourlyRate: true } },
      },
    });

    let totalRevenue = 0;
    for (const entry of billableEntries) {
      const rate = entry.project.hourlyRate || entry.user.hourlyRate || new Prisma.Decimal(0);
      const hours = (entry.duration || 0) / 3600;
      totalRevenue += Number(rate) * hours;
    }

    return {
      totalHours: parseFloat(totalHours.toFixed(2)),
      billableHours: parseFloat(billableHours.toFixed(2)),
      nonBillableHours: parseFloat((totalHours - billableHours).toFixed(2)),
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      entriesCount: total._count,
    };
  }

  async getByProject(filters: ReportFilters) {
    const where = buildWhere(filters);

    const entries = await prisma.timeEntry.groupBy({
      by: ['projectId'],
      where: { ...where, duration: { not: null } },
      _sum: { duration: true },
      _count: true,
    });

    const projectIds = entries.map((e) => e.projectId);
    const projects = await prisma.project.findMany({
      where: { id: { in: projectIds } },
      select: { id: true, name: true, color: true, client: { select: { id: true, name: true } } },
    });

    const projectMap = new Map(projects.map((p) => [p.id, p]));

    return entries.map((e) => {
      const project = projectMap.get(e.projectId);
      return {
        projectId: e.projectId,
        projectName: project?.name || 'Unknown',
        projectColor: project?.color || '#6b7280',
        clientName: project?.client?.name || null,
        totalSeconds: e._sum.duration || 0,
        totalHours: parseFloat(((e._sum.duration || 0) / 3600).toFixed(2)),
        entriesCount: e._count,
      };
    }).sort((a, b) => b.totalSeconds - a.totalSeconds);
  }

  async getByClient(filters: ReportFilters) {
    const where = buildWhere(filters);

    const entries = await prisma.timeEntry.findMany({
      where: { ...where, duration: { not: null } },
      select: {
        duration: true,
        billable: true,
        project: {
          select: { clientId: true, client: { select: { id: true, name: true } } },
        },
      },
    });

    const clientMap = new Map<number | null, { name: string; totalSeconds: number; billableSeconds: number; count: number }>();

    for (const entry of entries) {
      const clientId = entry.project.clientId;
      const clientName = entry.project.client?.name || 'No Client';
      const existing = clientMap.get(clientId) || { name: clientName, totalSeconds: 0, billableSeconds: 0, count: 0 };
      existing.totalSeconds += entry.duration || 0;
      if (entry.billable) existing.billableSeconds += entry.duration || 0;
      existing.count += 1;
      clientMap.set(clientId, existing);
    }

    return Array.from(clientMap.entries()).map(([clientId, data]) => ({
      clientId,
      clientName: data.name,
      totalSeconds: data.totalSeconds,
      totalHours: parseFloat((data.totalSeconds / 3600).toFixed(2)),
      billableHours: parseFloat((data.billableSeconds / 3600).toFixed(2)),
      entriesCount: data.count,
    })).sort((a, b) => b.totalSeconds - a.totalSeconds);
  }

  async getByUser(filters: ReportFilters) {
    const where = buildWhere(filters);

    const entries = await prisma.timeEntry.groupBy({
      by: ['userId'],
      where: { ...where, duration: { not: null } },
      _sum: { duration: true },
      _count: true,
    });

    const userIds = entries.map((e) => e.userId);
    const users = await prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, firstName: true, lastName: true, email: true },
    });

    const userMap = new Map(users.map((u) => [u.id, u]));

    return entries.map((e) => {
      const user = userMap.get(e.userId);
      return {
        userId: e.userId,
        userName: user ? `${user.firstName} ${user.lastName}` : 'Unknown',
        userEmail: user?.email || '',
        totalSeconds: e._sum.duration || 0,
        totalHours: parseFloat(((e._sum.duration || 0) / 3600).toFixed(2)),
        entriesCount: e._count,
      };
    }).sort((a, b) => b.totalSeconds - a.totalSeconds);
  }

  async getByDay(filters: ReportFilters) {
    const where = buildWhere(filters);

    const entries = await prisma.timeEntry.findMany({
      where: { ...where, duration: { not: null } },
      select: { startTime: true, duration: true, billable: true },
      orderBy: { startTime: 'asc' },
    });

    const dayMap = new Map<string, { totalSeconds: number; billableSeconds: number; count: number }>();

    for (const entry of entries) {
      const day = entry.startTime.toISOString().split('T')[0];
      const existing = dayMap.get(day) || { totalSeconds: 0, billableSeconds: 0, count: 0 };
      existing.totalSeconds += entry.duration || 0;
      if (entry.billable) existing.billableSeconds += entry.duration || 0;
      existing.count += 1;
      dayMap.set(day, existing);
    }

    return Array.from(dayMap.entries()).map(([date, data]) => ({
      date,
      totalSeconds: data.totalSeconds,
      totalHours: parseFloat((data.totalSeconds / 3600).toFixed(2)),
      billableHours: parseFloat((data.billableSeconds / 3600).toFixed(2)),
      entriesCount: data.count,
    }));
  }

  async getTimesheet(filters: ReportFilters) {
    const where = buildWhere(filters);

    const entries = await prisma.timeEntry.findMany({
      where: { ...where, duration: { not: null } },
      select: {
        startTime: true,
        duration: true,
        userId: true,
        projectId: true,
        user: { select: { id: true, firstName: true, lastName: true } },
        project: { select: { id: true, name: true, color: true } },
      },
    });

    // Build grid: users × projects × days
    const grid = new Map<string, number>();
    const users = new Map<number, { id: number; firstName: string; lastName: string }>();
    const projects = new Map<number, { id: number; name: string; color: string }>();
    const days = new Set<string>();

    for (const entry of entries) {
      const day = entry.startTime.toISOString().split('T')[0];
      const key = `${entry.userId}:${entry.projectId}:${day}`;
      grid.set(key, (grid.get(key) || 0) + (entry.duration || 0));
      users.set(entry.userId, entry.user);
      projects.set(entry.projectId, entry.project);
      days.add(day);
    }

    const sortedDays = Array.from(days).sort();

    return {
      days: sortedDays,
      users: Array.from(users.values()),
      projects: Array.from(projects.values()),
      data: Array.from(grid.entries()).map(([key, seconds]) => {
        const [userId, projectId, day] = key.split(':');
        return {
          userId: parseInt(userId),
          projectId: parseInt(projectId),
          day,
          seconds,
          hours: parseFloat((seconds / 3600).toFixed(2)),
        };
      }),
    };
  }

  async exportCsv(filters: ReportFilters) {
    const where = buildWhere(filters);

    const entries = await prisma.timeEntry.findMany({
      where,
      include: {
        project: { include: { client: true } },
        user: { select: { firstName: true, lastName: true } },
        tags: { select: { name: true } },
      },
      orderBy: { startTime: 'desc' },
    });

    const rows = entries.map((entry) =>
      formatEntryForCsv({
        startTime: entry.startTime,
        endTime: entry.endTime,
        duration: entry.duration,
        description: entry.description,
        billable: entry.billable,
        project: { name: entry.project.name, client: entry.project.client },
        user: entry.user,
        tags: entry.tags,
      })
    );

    return generateCsv(rows);
  }
}

export const reportsService = new ReportsService();
