import prisma from '../../utils/prisma';

export class DashboardService {
  async getDashboard(userId: number) {
    const now = new Date();

    const todayStart = new Date(now);
    todayStart.setHours(0, 0, 0, 0);

    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [todayEntries, weekEntries, monthEntries, runningTimer, recentEntries] = await Promise.all([
      prisma.timeEntry.aggregate({
        where: { userId, startTime: { gte: todayStart }, duration: { not: null } },
        _sum: { duration: true },
      }),
      prisma.timeEntry.aggregate({
        where: { userId, startTime: { gte: weekStart }, duration: { not: null } },
        _sum: { duration: true },
      }),
      prisma.timeEntry.aggregate({
        where: { userId, startTime: { gte: monthStart }, duration: { not: null } },
        _sum: { duration: true },
      }),
      prisma.timeEntry.findFirst({
        where: { userId, endTime: null },
        include: {
          project: { select: { id: true, name: true, color: true } },
          tags: { select: { id: true, name: true, color: true } },
        },
      }),
      prisma.timeEntry.findMany({
        where: { userId },
        include: {
          project: { select: { id: true, name: true, color: true } },
          tags: { select: { id: true, name: true, color: true } },
        },
        orderBy: { startTime: 'desc' },
        take: 10,
      }),
    ]);

    // Project breakdown for pie chart (this month)
    const projectEntries = await prisma.timeEntry.findMany({
      where: { userId, startTime: { gte: monthStart }, duration: { not: null } },
      select: {
        duration: true,
        project: { select: { id: true, name: true, color: true } },
      },
    });

    const projectMap = new Map<number, { name: string; color: string; totalSeconds: number }>();
    for (const entry of projectEntries) {
      const existing = projectMap.get(entry.project.id) || {
        name: entry.project.name,
        color: entry.project.color,
        totalSeconds: 0,
      };
      existing.totalSeconds += entry.duration || 0;
      projectMap.set(entry.project.id, existing);
    }

    const projectBreakdown = Array.from(projectMap.entries()).map(([id, data]) => ({
      projectId: id,
      projectName: data.name,
      projectColor: data.color,
      totalSeconds: data.totalSeconds,
      totalHours: parseFloat((data.totalSeconds / 3600).toFixed(2)),
    })).sort((a, b) => b.totalSeconds - a.totalSeconds);

    // Weekly trend for bar chart (last 7 days)
    const weeklyTrend: { date: string; totalSeconds: number; totalHours: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(now);
      dayStart.setDate(now.getDate() - i);
      dayStart.setHours(0, 0, 0, 0);

      const dayEnd = new Date(dayStart);
      dayEnd.setHours(23, 59, 59, 999);

      const dayEntries = await prisma.timeEntry.aggregate({
        where: {
          userId,
          startTime: { gte: dayStart, lte: dayEnd },
          duration: { not: null },
        },
        _sum: { duration: true },
      });

      const totalSeconds = dayEntries._sum.duration || 0;
      weeklyTrend.push({
        date: dayStart.toISOString().split('T')[0],
        totalSeconds,
        totalHours: parseFloat((totalSeconds / 3600).toFixed(2)),
      });
    }

    return {
      todayHours: parseFloat(((todayEntries._sum.duration || 0) / 3600).toFixed(2)),
      weekHours: parseFloat(((weekEntries._sum.duration || 0) / 3600).toFixed(2)),
      monthHours: parseFloat(((monthEntries._sum.duration || 0) / 3600).toFixed(2)),
      runningTimer,
      recentEntries,
      projectBreakdown,
      weeklyTrend,
    };
  }
}

export const dashboardService = new DashboardService();
