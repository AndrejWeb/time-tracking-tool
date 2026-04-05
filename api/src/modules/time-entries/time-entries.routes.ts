import { Router } from 'express';
import { timeEntriesController } from './time-entries.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createTimeEntrySchema, startTimerSchema, updateTimeEntrySchema } from './time-entries.schema';

const router = Router();

router.use(authenticate);

router.get('/', timeEntriesController.listTimeEntries);
router.post('/', validate({ body: createTimeEntrySchema }), timeEntriesController.createTimeEntry);
router.post('/start', validate({ body: startTimerSchema }), timeEntriesController.startTimer);
router.get('/running', timeEntriesController.getRunningTimer);
router.patch('/:id/stop', timeEntriesController.stopTimer);
router.patch('/:id', validate({ body: updateTimeEntrySchema }), timeEntriesController.updateTimeEntry);
router.delete('/:id', timeEntriesController.deleteTimeEntry);

export default router;
