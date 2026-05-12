import Review from '../models/Review.js';
import User from '../models/User.js';
import Session from '../models/Session.js';
import ApiError from '../utils/apiError.js';

/**
 * @desc    Create a review for a session
 * @route   POST /api/reviews
 * @access  Private
 */
export const createReview = async (req, res, next) => {
  try {
    const { sessionId, revieweeId, rating, feedback } = req.body;

    // Validate session exists and user is participant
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

    // Check for existing review
    const existingReview = await Review.findOne({
      reviewer: req.user._id,
      session: sessionId,
    });
    if (existingReview) {
      throw new ApiError(400, 'You have already reviewed this session');
    }

    const review = await Review.create({
      reviewer: req.user._id,
      reviewee: revieweeId,
      session: sessionId,
      rating,
      feedback: feedback || '',
    });

    // Update reviewee's average rating
    const allReviews = await Review.find({ reviewee: revieweeId });
    const avgRating =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await User.findByIdAndUpdate(revieweeId, {
      rating: Math.round(avgRating * 10) / 10,
      totalReviews: allReviews.length,
    });

    // Mark session as completed
    session.status = 'completed';
    await session.save();

    const populatedReview = await Review.findById(review._id)
      .populate('reviewer', 'name avatar')
      .populate('reviewee', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: populatedReview,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get reviews for a user
 * @route   GET /api/reviews/:userId
 * @access  Private
 */
export const getUserReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ reviewee: req.params.userId })
      .populate('reviewer', 'name avatar')
      .populate('session', 'skill dateTime')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: reviews,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Check if current user has reviewed a session
 * @route   GET /api/reviews/:sessionId/check
 * @access  Private
 */
export const checkSessionReview = async (req, res, next) => {
  try {
    const existing = await Review.findOne({
      reviewer: req.user._id,
      session: req.params.sessionId,
    });

    res.status(200).json({
      success: true,
      hasReviewed: !!existing,
    });
  } catch (error) {
    next(error);
  }
};
