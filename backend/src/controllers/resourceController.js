import Resource from '../models/Resource.js';
import Session from '../models/Session.js';
import ApiError from '../utils/apiError.js';
import fs from 'fs';
import path from 'path';

/**
 * @desc    Upload resources for a session
 * @route   POST /api/resources
 * @access  Private
 */
export const uploadResources = async (req, res, next) => {
  try {
    const { sessionId, description } = req.body;

    if (!req.files || req.files.length === 0) {
      throw new ApiError(400, 'No files uploaded');
    }

    if (!sessionId) {
      throw new ApiError(400, 'Session ID is required');
    }

    // Verify session exists and user is a participant
    const session = await Session.findById(sessionId);
    if (!session) {
      throw new ApiError(404, 'Session not found');
    }

    const isParticipant = session.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      throw new ApiError(403, 'You are not a participant in this session');
    }

    const baseUrl = `${req.protocol}://${req.get('host')}`;

    const resources = await Promise.all(
      req.files.map((file) =>
        Resource.create({
          uploader: req.user._id,
          session: sessionId,
          originalName: file.originalname,
          fileName: file.filename,
          fileUrl: `${baseUrl}/uploads/${file.filename}`,
          mimeType: file.mimetype,
          size: file.size,
          description: description || '',
        })
      )
    );

    const populated = await Resource.find({
      _id: { $in: resources.map((r) => r._id) },
    }).populate('uploader', 'name avatar');

    res.status(201).json({
      success: true,
      message: `${resources.length} file(s) uploaded successfully`,
      data: populated,
    });
  } catch (error) {
    // Clean up uploaded files on error
    if (req.files) {
      req.files.forEach((f) => {
        try { fs.unlinkSync(f.path); } catch (_) {}
      });
    }
    next(error);
  }
};

/**
 * @desc    Get resources for a session
 * @route   GET /api/resources/:sessionId
 * @access  Private
 */
export const getSessionResources = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findById(sessionId);
    if (!session) {
      throw new ApiError(404, 'Session not found');
    }

    const isParticipant = session.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );
    if (!isParticipant) {
      throw new ApiError(403, 'You are not a participant in this session');
    }

    const resources = await Resource.find({ session: sessionId })
      .populate('uploader', 'name avatar')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: resources,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a resource
 * @route   DELETE /api/resources/:id
 * @access  Private
 */
export const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findById(req.params.id);

    if (!resource) {
      throw new ApiError(404, 'Resource not found');
    }

    if (resource.uploader.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'You can only delete your own resources');
    }

    // Delete physical file
    const filePath = path.join(process.env.UPLOAD_DIR || 'uploads', resource.fileName);
    try {
      fs.unlinkSync(filePath);
    } catch (_) {
      // File might not exist on disk; proceed anyway
    }

    await resource.deleteOne();

    res.status(200).json({
      success: true,
      message: 'Resource deleted',
    });
  } catch (error) {
    next(error);
  }
};
