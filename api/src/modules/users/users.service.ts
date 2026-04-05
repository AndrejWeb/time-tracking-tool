import prisma from '../../utils/prisma';
import { UpdateUserInput } from './users.schema';

export class UsersService {
  async listUsers() {
    return prisma.user.findMany({
      where: { isActive: true },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        avatar: true,
        hourlyRate: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { firstName: 'asc' },
    });
  }

  async getUserById(id: number) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        avatar: true,
        hourlyRate: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        projects: {
          select: { id: true, name: true, color: true, status: true },
        },
        ownedProjects: {
          select: { id: true, name: true, color: true, status: true },
        },
      },
    });

    if (!user) {
      throw Object.assign(new Error('User not found'), { status: 404 });
    }

    return user;
  }

  async updateUser(id: number, data: UpdateUserInput) {
    const user = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        avatar: true,
        hourlyRate: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return user;
  }
}

export const usersService = new UsersService();
