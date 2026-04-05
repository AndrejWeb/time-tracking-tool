import { Request, Response, NextFunction } from 'express';
import { dashboardService } from './dashboard.service';

export class DashboardController {
  async getDashboard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await dashboardService.getDashboard(req.user!.id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export const dashboardController = new DashboardController();
