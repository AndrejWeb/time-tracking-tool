import { Request, Response, NextFunction } from 'express';
import { usersService } from './users.service';

export class UsersController {
  async listUsers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const users = await usersService.listUsers();
      res.json(users);
    } catch (error) {
      next(error);
    }
  }

  async getUserById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const user = await usersService.getUserById(id);
      res.json(user);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async updateUser(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);

      // Non-admin users can only update themselves
      if (req.user!.role !== 'ADMIN' && req.user!.id !== id) {
        res.status(403).json({ error: 'You can only update your own profile' });
        return;
      }

      const user = await usersService.updateUser(id, req.body);
      res.json(user);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }
}

export const usersController = new UsersController();
