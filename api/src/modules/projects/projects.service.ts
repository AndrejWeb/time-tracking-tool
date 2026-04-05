import prisma from '../../utils/prisma';
import { CreateProjectInput, UpdateProjectInput } from './projects.schema';

export class ProjectsService {
  async listProjects(filters: { status?: string; clientId?: number }) {
    const where: any = { isActive: true };

    if (filters.status) {
      where.status = filters.status;
    }
    if (filters.clientId) {
      where.clientId = filters.clientId;
    }

    return prisma.project.findMany({
      where,
      include: {
        client: { select: { id: true, name: true } },
        owner: { select: { id: true, firstName: true, lastName: true } },
        _count: { select: { timeEntries: true, members: true } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getProjectById(id: number) {
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        client: true,
        owner: { select: { id: true, firstName: true, lastName: true, email: true } },
        members: { select: { id: true, firstName: true, lastName: true, email: true, avatar: true } },
        tags: true,
        _count: { select: { timeEntries: true } },
      },
    });

    if (!project) {
      throw Object.assign(new Error('Project not found'), { status: 404 });
    }

    // Calculate time stats
    const timeStats = await prisma.timeEntry.aggregate({
      where: { projectId: id },
      _sum: { duration: true },
      _count: true,
    });

    const billableStats = await prisma.timeEntry.aggregate({
      where: { projectId: id, billable: true },
      _sum: { duration: true },
    });

    return {
      ...project,
      timeStats: {
        totalSeconds: timeStats._sum.duration || 0,
        totalHours: ((timeStats._sum.duration || 0) / 3600).toFixed(2),
        billableSeconds: billableStats._sum.duration || 0,
        billableHours: ((billableStats._sum.duration || 0) / 3600).toFixed(2),
        entriesCount: timeStats._count,
      },
    };
  }

  async createProject(data: CreateProjectInput, ownerId: number) {
    return prisma.project.create({
      data: {
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : null,
        endDate: data.endDate ? new Date(data.endDate) : null,
        ownerId,
        members: { connect: [{ id: ownerId }] },
      },
      include: {
        client: { select: { id: true, name: true } },
        owner: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async updateProject(id: number, data: UpdateProjectInput) {
    return prisma.project.update({
      where: { id },
      data: {
        ...data,
        startDate: data.startDate !== undefined ? (data.startDate ? new Date(data.startDate) : null) : undefined,
        endDate: data.endDate !== undefined ? (data.endDate ? new Date(data.endDate) : null) : undefined,
      },
      include: {
        client: { select: { id: true, name: true } },
        owner: { select: { id: true, firstName: true, lastName: true } },
      },
    });
  }

  async deleteProject(id: number) {
    return prisma.project.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async addMembers(projectId: number, userIds: number[]) {
    return prisma.project.update({
      where: { id: projectId },
      data: {
        members: {
          connect: userIds.map((id) => ({ id })),
        },
      },
      include: {
        members: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
  }

  async removeMember(projectId: number, userId: number) {
    return prisma.project.update({
      where: { id: projectId },
      data: {
        members: { disconnect: { id: userId } },
      },
      include: {
        members: { select: { id: true, firstName: true, lastName: true, email: true } },
      },
    });
  }
}

export const projectsService = new ProjectsService();
