import { Request, Response, NextFunction } from 'express';
import { timeEntriesService } from './time-entries.service';

export class TimeEntriesController {
  async listTimeEntries(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await timeEntriesService.listTimeEntries(
        req.user!.id,
        req.user!.role,
        {
          projectId: req.query.projectId ? parseInt(req.query.projectId as string) : undefined,
          userId: req.query.userId ? parseInt(req.query.userId as string) : undefined,
          startDate: req.query.startDate as string | undefined,
          endDate: req.query.endDate as string | undefined,
          billable: req.query.billable !== undefined ? req.query.billable === 'true' : undefined,
          page: req.query.page ? parseInt(req.query.page as string) : undefined,
          limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        }
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async createTimeEntry(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const entry = await timeEntriesService.createTimeEntry(req.body, req.user!.id);
      res.status(201).json(entry);
    } catch (error) {
      next(error);
    }
  }

  async startTimer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const entry = await timeEntriesService.startTimer(req.body, req.user!.id);
      res.status(201).json(entry);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async stopTimer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const entry = await timeEntriesService.stopTimer(id, req.user!.id);
      res.json(entry);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async getRunningTimer(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const entry = await timeEntriesService.getRunningTimer(req.user!.id);
      res.json(entry);
    } catch (error) {
      next(error);
    }
  }

  async updateTimeEntry(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const entry = await timeEntriesService.updateTimeEntry(id, req.body, req.user!.id, req.user!.role);
      res.json(entry);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async deleteTimeEntry(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      await timeEntriesService.deleteTimeEntry(id, req.user!.id, req.user!.role);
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

export const timeEntriesController = new TimeEntriesController();
