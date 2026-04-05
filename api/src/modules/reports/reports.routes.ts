import { Router } from 'express';
import { reportsController } from './reports.controller';
import { authenticate } from '../../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/summary', reportsController.getSummary);
router.get('/by-project', reportsController.getByProject);
router.get('/by-client', reportsController.getByClient);
router.get('/by-user', reportsController.getByUser);
router.get('/by-day', reportsController.getByDay);
router.get('/timesheet', reportsController.getTimesheet);
router.get('/export/csv', reportsController.exportCsv);

export default router;
