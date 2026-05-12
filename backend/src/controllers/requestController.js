import Request from '../models/Request.js';
import Session from '../models/Session.js';
import ApiError from '../utils/apiError.js';
import { generateMeetLink } from '../utils/generateMeetLink.js';

/**
 * @desc    Send a skill swap request
 * @route   POST /api/requests
 * @access  Private
 */
export const sendRequest = async (req, res, next) => {
  try {
    const { receiverId, skill, message } = req.body;

    if (receiverId === req.user._id.toString()) {
      throw new ApiError(400, 'Cannot send a request to yourself');
    }

    // Check for existing pending request
    const existingRequest = await Request.findOne({
      sender: req.user._id,
      receiver: receiverId,
      skill,
      status: 'pending',
    });

    if (existingRequest) {
      throw new ApiError(400, 'You already have a pending request for this skill');
    }

    const request = await Request.create({
      sender: req.user._id,
      receiver: receiverId,
      skill,
      message: message || '',
    });

    const populatedRequest = await Request.findById(request._id)
      .populate('sender', 'name email avatar skillsOffered')
      .populate('receiver', 'name email avatar skillsOffered');

    res.status(201).json({
      success: true,
      message: 'Request sent successfully',
      data: populatedRequest,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all requests for the current user
 * @route   GET /api/requests
 * @access  Private
 */
export const getRequests = async (req, res, next) => {
  try {
    const { type = 'all' } = req.query; // 'sent', 'received', 'all'

    let query = {};
    if (type === 'sent') {
      query.sender = req.user._id;
    } else if (type === 'received') {
      query.receiver = req.user._id;
    } else {
      query.$or = [{ sender: req.user._id }, { receiver: req.user._id }];
    }

    const requests = await Request.find(query)
      .populate('sender', 'name email avatar skillsOffered rating')
      .populate('receiver', 'name email avatar skillsOffered rating')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update request status (accept/reject)
 * @route   PATCH /api/requests/:id
 * @access  Private
 */
export const updateRequestStatus = async (req, res, next) => {
  try {
    const { status } = req.body;

    if (!['accepted', 'rejected'].includes(status)) {
      throw new ApiError(400, 'Status must be "accepted" or "rejected"');
    }

    const request = await Request.findById(req.params.id);

    if (!request) {
      throw new ApiError(404, 'Request not found');
    }

    // Only the receiver can accept/reject
    if (request.receiver.toString() !== req.user._id.toString()) {
      throw new ApiError(403, 'Only the receiver can update the request status');
    }

    if (request.status !== 'pending') {
      throw new ApiError(400, 'This request has already been processed');
    }

    request.status = status;
    await request.save();

    // If accepted, create a session
    let session = null;
    if (status === 'accepted') {
      const meetingLink = generateMeetLink();
      session = await Session.create({
        participants: [request.sender, request.receiver],
        skill: request.skill,
        dateTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Default: 24h from now
        meetingLink,
        request: request._id,
      });

      session = await Session.findById(session._id)
        .populate('participants', 'name email avatar');
    }

    const populatedRequest = await Request.findById(request._id)
      .populate('sender', 'name email avatar')
      .populate('receiver', 'name email avatar');

    res.status(200).json({
      success: true,
      message: `Request ${status}`,
      data: {
        request: populatedRequest,
        session,
      },
    });
  } catch (error) {
    next(error);
  }
};
