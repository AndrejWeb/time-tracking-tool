import { Router } from 'express';
import { tagsController } from './tags.controller';
import { authenticate } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createTagSchema, updateTagSchema } from './tags.schema';

const router = Router();

router.use(authenticate);

router.get('/', tagsController.listTags);
router.post('/', validate({ body: createTagSchema }), tagsController.createTag);
router.patch('/:id', validate({ body: updateTagSchema }), tagsController.updateTag);
router.delete('/:id', tagsController.deleteTag);

export default router;
