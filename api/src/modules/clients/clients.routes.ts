import { Router } from 'express';
import { clientsController } from './clients.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createClientSchema, updateClientSchema } from './clients.schema';

const router = Router();

router.use(authenticate);

router.get('/', clientsController.listClients);
router.post('/', validate({ body: createClientSchema }), clientsController.createClient);
router.get('/:id', clientsController.getClientById);
router.patch('/:id', validate({ body: updateClientSchema }), clientsController.updateClient);
router.delete('/:id', clientsController.deleteClient);

export default router;
