import express from 'express';
import { createReview, getUserReviews, checkSessionReview } from '../controllers/reviewController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', createReview);
router.get('/:sessionId/check', checkSessionReview);
router.get('/:userId', getUserReviews);

export default router;
