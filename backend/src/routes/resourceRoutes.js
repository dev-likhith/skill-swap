import express from 'express';
import { uploadResources, getSessionResources, deleteResource } from '../controllers/resourceController.js';
import { protect } from '../middleware/auth.js';
import { upload, handleUploadError } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.post('/', upload.array('files', 5), handleUploadError, uploadResources);
router.get('/:sessionId', getSessionResources);
router.delete('/:id', deleteResource);

export default router;
