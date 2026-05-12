import Session from '../models/Session.js';
import ApiError from '../utils/apiError.js';
import { generateMeetLink } from '../utils/generateMeetLink.js';

/**
 * @desc    Create a new session
 * @route   POST /api/sessions
 * @access  Private
 */
export const createSession = async (req, res, next) => {
  try {
    const { participantId, skill, dateTime, duration, notes } = req.body;

    if (!participantId || !skill || !dateTime) {
      throw new ApiError(400, 'Participant, skill, and dateTime are required');
    }

    const meetingLink = generateMeetLink();

    const session = await Session.create({
      participants: [req.user._id, participantId],
      skill,
      dateTime: new Date(dateTime),
      duration: duration || 60,
      meetingLink,
      notes: notes || '',
    });

    const populatedSession = await Session.findById(session._id)
      .populate('participants', 'name email avatar');

    res.status(201).json({
      success: true,
      message: 'Session created successfully',
      data: populatedSession,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all sessions for the current user
 * @route   GET /api/sessions
 * @access  Private
 */
export const getSessions = async (req, res, next) => {
  try {
    const { status, timeframe } = req.query;

    const query = { participants: req.user._id };

    if (status) {
      query.status = status;
    }

    if (timeframe === 'upcoming') {
      query.dateTime = { $gte: new Date() };
      query.status = 'scheduled';
    } else if (timeframe === 'past') {
      query.$or = [
        { dateTime: { $lt: new Date() } },
        { status: 'completed' },
      ];
    }

    const sessions = await Session.find(query)
      .populate('participants', 'name email avatar rating')
      .populate('request')
      .sort({ dateTime: -1 });

    res.status(200).json({
      success: true,
      data: sessions,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a session
 * @route   PATCH /api/sessions/:id
 * @access  Private
 */
export const updateSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.id);

    if (!session) {
      throw new ApiError(404, 'Session not found');
    }

    // Check if user is a participant
    const isParticipant = session.participants.some(
      (p) => p.toString() === req.user._id.toString()
    );

    if (!isParticipant) {
      throw new ApiError(403, 'You are not a participant in this session');
    }

    const allowedUpdates = ['dateTime', 'status', 'notes', 'duration'];
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        session[field] = req.body[field];
      }
    });

    await session.save();

    const populatedSession = await Session.findById(session._id)
      .populate('participants', 'name email avatar');

    res.status(200).json({
      success: true,
      message: 'Session updated successfully',
      data: populatedSession,
    });
  } catch (error) {
    next(error);
  }
};
