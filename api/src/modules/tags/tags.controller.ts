import { Request, Response, NextFunction } from 'express';
import { tagsService } from './tags.service';

export class TagsController {
  async listTags(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tags = await tagsService.listTags();
      res.json(tags);
    } catch (error) {
      next(error);
    }
  }

  async createTag(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const tag = await tagsService.createTag(req.body);
      res.status(201).json(tag);
    } catch (error) {
      next(error);
    }
  }

  async updateTag(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const tag = await tagsService.updateTag(id, req.body);
      res.json(tag);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async deleteTag(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      await tagsService.deleteTag(id);
      res.status(204).send();
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }
}

export const tagsController = new TagsController();
