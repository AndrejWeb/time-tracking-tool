import { Router } from 'express';
import { usersController } from './users.controller';
import { authenticate, authorize } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { updateUserSchema } from './users.schema';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN'), usersController.listUsers);
router.get('/:id', usersController.getUserById);
router.patch('/:id', validate({ body: updateUserSchema }), usersController.updateUser);

export default router;
