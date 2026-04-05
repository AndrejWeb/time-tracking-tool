import { Request, Response, NextFunction } from 'express';
import { reportsService } from './reports.service';

function extractFilters(query: any) {
  return {
    startDate: query.startDate as string | undefined,
    endDate: query.endDate as string | undefined,
    projectId: query.projectId ? parseInt(query.projectId as string) : undefined,
    clientId: query.clientId ? parseInt(query.clientId as string) : undefined,
    userId: query.userId ? parseInt(query.userId as string) : undefined,
    billable: query.billable !== undefined ? query.billable === 'true' : undefined,
  };
}

export class ReportsController {
  async getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await reportsService.getSummary(extractFilters(req.query));
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getByProject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await reportsService.getByProject(extractFilters(req.query));
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getByClient(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await reportsService.getByClient(extractFilters(req.query));
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getByUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.user!.role !== 'ADMIN') {
        res.status(403).json({ error: 'Admin access required' });
        return;
      }
      const result = await reportsService.getByUser(extractFilters(req.query));
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getByDay(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await reportsService.getByDay(extractFilters(req.query));
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getTimesheet(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await reportsService.getTimesheet(extractFilters(req.query));
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async exportCsv(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const csv = await reportsService.exportCsv(extractFilters(req.query));
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=time-entries.csv');
      res.send(csv);
    } catch (error) {
      next(error);
    }
  }
}

export const reportsController = new ReportsController();
