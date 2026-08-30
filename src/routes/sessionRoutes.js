import { Router } from 'express'; import { start, end, list } from '../controllers/sessionController.js'; import { protect } from '../middleware/auth.js';
const router = Router(); router.use(protect); router.get('/', list); router.post('/start', start); router.post('/:id/end', end); export default router;
