import express from 'express';
import { sendRequest, getRequests, updateRequestStatus } from '../controllers/requestController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', sendRequest);
router.get('/', getRequests);
router.patch('/:id', updateRequestStatus);

export default router;
