import { Router } from 'express';
import { projectsController } from './projects.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createProjectSchema, updateProjectSchema, addMembersSchema } from './projects.schema';

const router = Router();

router.use(authenticate);

router.get('/', projectsController.listProjects);
router.post('/', validate({ body: createProjectSchema }), projectsController.createProject);
router.get('/:id', projectsController.getProjectById);
router.patch('/:id', validate({ body: updateProjectSchema }), projectsController.updateProject);
router.delete('/:id', projectsController.deleteProject);
router.post('/:id/members', validate({ body: addMembersSchema }), projectsController.addMembers);
router.delete('/:id/members/:userId', projectsController.removeMember);

export default router;
