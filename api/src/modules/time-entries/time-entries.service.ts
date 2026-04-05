import prisma from '../../utils/prisma';
import { CreateTimeEntryInput, StartTimerInput, UpdateTimeEntryInput } from './time-entries.schema';

function calculateDuration(startTime: Date, endTime: Date): number {
  return Math.floor((endTime.getTime() - startTime.getTime()) / 1000);
}

export class TimeEntriesService {
  async listTimeEntries(
    userId: number,
    userRole: string,
    filters: {
      projectId?: number;
      userId?: number;
      startDate?: string;
      endDate?: string;
      billable?: boolean;
      page?: number;
      limit?: number;
    }
  ) {
    const where: any = {};

    // Non-admins can only see their own entries
    if (userRole !== 'ADMIN') {
      where.userId = userId;
    } else if (filters.userId) {
      where.userId = filters.userId;
    }

    if (filters.projectId) {
      where.projectId = filters.projectId;
    }

    if (filters.billable !== undefined) {
      where.billable = filters.billable;
    }

    if (filters.startDate || filters.endDate) {
      where.startTime = {};
      if (filters.startDate) {
        where.startTime.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.startTime.lte = new Date(filters.endDate);
      }
    }

    const page = filters.page || 1;
    const limit = filters.limit || 50;
    const skip = (page - 1) * limit;

    const [entries, total] = await Promise.all([
      prisma.timeEntry.findMany({
        where,
        include: {
          project: { select: { id: true, name: true, color: true, client: { select: { id: true, name: true } } } },
          user: { select: { id: true, firstName: true, lastName: true } },
          tags: { select: { id: true, name: true, color: true } },
        },
        orderBy: { startTime: 'desc' },
        skip,
        take: limit,
      }),
      prisma.timeEntry.count({ where }),
    ]);

    return {
      data: entries,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async createTimeEntry(data: CreateTimeEntryInput, userId: number) {
    const startTime = new Date(data.startTime);
    const endTime = data.endTime ? new Date(data.endTime) : null;
    let duration = data.duration ?? null;

    if (startTime && endTime && !duration) {
      duration = calculateDuration(startTime, endTime);
    }

    return prisma.timeEntry.create({
      data: {
        description: data.description,
        startTime,
        endTime,
        duration,
        billable: data.billable ?? true,
        userId,
        projectId: data.projectId,
        tags: data.tagIds ? { connect: data.tagIds.map((id) => ({ id })) } : undefined,
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        user: { select: { id: true, firstName: true, lastName: true } },
        tags: { select: { id: true, name: true, color: true } },
      },
    });
  }

  async startTimer(data: StartTimerInput, userId: number) {
    // Check for existing running timer
    const running = await prisma.timeEntry.findFirst({
      where: { userId, endTime: null },
    });

    if (running) {
      throw Object.assign(new Error('You already have a running timer. Stop it first.'), { status: 400 });
    }

    return prisma.timeEntry.create({
      data: {
        description: data.description,
        startTime: new Date(),
        billable: data.billable ?? true,
        userId,
        projectId: data.projectId,
        tags: data.tagIds ? { connect: data.tagIds.map((id) => ({ id })) } : undefined,
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        user: { select: { id: true, firstName: true, lastName: true } },
        tags: { select: { id: true, name: true, color: true } },
      },
    });
  }

  async stopTimer(id: number, userId: number) {
    const entry = await prisma.timeEntry.findFirst({
      where: { id, userId, endTime: null },
    });

    if (!entry) {
      throw Object.assign(new Error('No running timer found with this ID'), { status: 404 });
    }

    const endTime = new Date();
    const duration = calculateDuration(entry.startTime, endTime);

    return prisma.timeEntry.update({
      where: { id },
      data: { endTime, duration },
      include: {
        project: { select: { id: true, name: true, color: true } },
        user: { select: { id: true, firstName: true, lastName: true } },
        tags: { select: { id: true, name: true, color: true } },
      },
    });
  }

  async getRunningTimer(userId: number) {
    return prisma.timeEntry.findFirst({
      where: { userId, endTime: null },
      include: {
        project: { select: { id: true, name: true, color: true } },
        tags: { select: { id: true, name: true, color: true } },
      },
    });
  }

  async updateTimeEntry(id: number, data: UpdateTimeEntryInput, userId: number, userRole: string) {
    const entry = await prisma.timeEntry.findUnique({ where: { id } });

    if (!entry) {
      throw Object.assign(new Error('Time entry not found'), { status: 404 });
    }

    if (userRole !== 'ADMIN' && entry.userId !== userId) {
      throw Object.assign(new Error('You can only edit your own entries'), { status: 403 });
    }

    const startTime = data.startTime ? new Date(data.startTime) : entry.startTime;
    const endTime = data.endTime !== undefined ? (data.endTime ? new Date(data.endTime) : null) : entry.endTime;
    let duration = data.duration !== undefined ? data.duration : entry.duration;

    if (startTime && endTime && (data.startTime || data.endTime)) {
      duration = calculateDuration(startTime, endTime);
    }

    return prisma.timeEntry.update({
      where: { id },
      data: {
        description: data.description !== undefined ? data.description : undefined,
        startTime: data.startTime ? startTime : undefined,
        endTime: data.endTime !== undefined ? endTime : undefined,
        duration,
        billable: data.billable,
        projectId: data.projectId,
        tags: data.tagIds ? { set: data.tagIds.map((tid) => ({ id: tid })) } : undefined,
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        user: { select: { id: true, firstName: true, lastName: true } },
        tags: { select: { id: true, name: true, color: true } },
      },
    });
  }

  async deleteTimeEntry(id: number, userId: number, userRole: string) {
    const entry = await prisma.timeEntry.findUnique({ where: { id } });

    if (!entry) {
      throw Object.assign(new Error('Time entry not found'), { status: 404 });
    }

    if (userRole !== 'ADMIN' && entry.userId !== userId) {
      throw Object.assign(new Error('You can only delete your own entries'), { status: 403 });
    }

    return prisma.timeEntry.delete({ where: { id } });
  }
}

export const timeEntriesService = new TimeEntriesService();
