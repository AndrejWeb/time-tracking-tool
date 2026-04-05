import { Request, Response, NextFunction } from 'express';
import { projectsService } from './projects.service';

export class ProjectsController {
  async listProjects(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { status, clientId } = req.query;
      const projects = await projectsService.listProjects({
        status: status as string | undefined,
        clientId: clientId ? parseInt(clientId as string) : undefined,
      });
      res.json(projects);
    } catch (error) {
      next(error);
    }
  }

  async getProjectById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const project = await projectsService.getProjectById(id);
      res.json(project);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async createProject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const project = await projectsService.createProject(req.body, req.user!.id);
      res.status(201).json(project);
    } catch (error) {
      next(error);
    }
  }

  async updateProject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      const project = await projectsService.updateProject(id, req.body);
      res.json(project);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async deleteProject(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = parseInt(req.params.id as string);
      await projectsService.deleteProject(id);
      res.status(204).send();
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async addMembers(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const projectId = parseInt(req.params.id as string);
      const project = await projectsService.addMembers(projectId, req.body.userIds);
      res.json(project);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }

  async removeMember(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const projectId = parseInt(req.params.id as string);
      const userId = parseInt(req.params.userId as string);
      const project = await projectsService.removeMember(projectId, userId);
      res.json(project);
    } catch (error: any) {
      if (error.status) {
        res.status(error.status).json({ error: error.message });
        return;
      }
      next(error);
    }
  }
}

export const projectsController = new ProjectsController();
