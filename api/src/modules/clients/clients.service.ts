import prisma from '../../utils/prisma';
import { CreateClientInput, UpdateClientInput } from './clients.schema';

export class ClientsService {
  async listClients(search?: string) {
    const where: any = { isActive: true };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
        { email: { contains: search, mode: 'insensitive' } },
      ];
    }

    return prisma.client.findMany({
      where,
      include: {
        projects: {
          where: { isActive: true },
          select: { id: true, name: true, status: true },
        },
        _count: { select: { projects: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getClientById(id: number) {
    const client = await prisma.client.findUnique({
      where: { id },
      include: {
        projects: {
          where: { isActive: true },
          include: {
            _count: { select: { timeEntries: true } },
          },
        },
      },
    });

    if (!client) {
      throw Object.assign(new Error('Client not found'), { status: 404 });
    }

    return client;
  }

  async createClient(data: CreateClientInput) {
    return prisma.client.create({ data });
  }

  async updateClient(id: number, data: UpdateClientInput) {
    return prisma.client.update({
      where: { id },
      data,
    });
  }

  async deleteClient(id: number) {
    return prisma.client.update({
      where: { id },
      data: { isActive: false },
    });
  }
}

export const clientsService = new ClientsService();
