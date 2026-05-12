import express from 'express';
import { getUsers, getRecommendations, getUserById, updateProfile } from '../controllers/userController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // All user routes are protected

router.get('/', getUsers);
router.get('/recommendations', getRecommendations);
router.get('/:id', getUserById);
router.put('/profile', updateProfile);

export default router;
