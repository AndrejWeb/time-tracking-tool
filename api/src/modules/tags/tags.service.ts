import prisma from '../../utils/prisma';
import { CreateTagInput, UpdateTagInput } from './tags.schema';

export class TagsService {
  async listTags() {
    return prisma.tag.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { timeEntries: true, projects: true } },
      },
    });
  }

  async createTag(data: CreateTagInput) {
    return prisma.tag.create({ data });
  }

  async updateTag(id: number, data: UpdateTagInput) {
    return prisma.tag.update({
      where: { id },
      data,
    });
  }

  async deleteTag(id: number) {
    return prisma.tag.delete({ where: { id } });
  }
}

export const tagsService = new TagsService();
