import User from '../models/User.js';
import ApiError from '../utils/apiError.js';

/**
 * @desc    Get all users (with optional search/filter)
 * @route   GET /api/users
 * @access  Private
 */
export const getUsers = async (req, res, next) => {
  try {
    const { skill, level, availability, search, page = 1, limit = 12 } = req.query;

    const query = { _id: { $ne: req.user._id } }; // Exclude current user

    // Filter by skill offered
    if (skill) {
      query['skillsOffered.name'] = { $regex: skill, $options: 'i' };
    }

    // Filter by level
    if (level) {
      query['skillsOffered.level'] = level;
    }

    // Filter by availability
    if (availability) {
      query.availability = availability;
    }

    // Search by name or skill
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { 'skillsOffered.name': { $regex: search, $options: 'i' } },
        { 'skillsWanted.name': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query)
      .sort({ rating: -1, createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get recommended users based on skill matching
 * @route   GET /api/users/recommendations
 * @access  Private
 */
export const getRecommendations = async (req, res, next) => {
  try {
    const currentUser = await User.findById(req.user._id);

    const wantedSkillNames = currentUser.skillsWanted.map((s) => s.name.toLowerCase());
    const offeredSkillNames = currentUser.skillsOffered.map((s) => s.name.toLowerCase());

    if (wantedSkillNames.length === 0 && offeredSkillNames.length === 0) {
      // If user has no skills set, return highest-rated users
      const users = await User.find({ _id: { $ne: req.user._id } })
        .sort({ rating: -1 })
        .limit(10);

      return res.status(200).json({ success: true, data: users });
    }

    // Find users who offer skills that the current user wants
    // OR who want skills that the current user offers
    const recommendations = await User.aggregate([
      { $match: { _id: { $ne: currentUser._id } } },
      {
        $addFields: {
          matchScore: {
            $add: [
              // Score for users who offer what I want
              {
                $size: {
                  $filter: {
                    input: { $ifNull: ['$skillsOffered', []] },
                    as: 'skill',
                    cond: {
                      $in: [{ $toLower: '$$skill.name' }, wantedSkillNames],
                    },
                  },
                },
              },
              // Score for users who want what I offer
              {
                $size: {
                  $filter: {
                    input: { $ifNull: ['$skillsWanted', []] },
                    as: 'skill',
                    cond: {
                      $in: [{ $toLower: '$$skill.name' }, offeredSkillNames],
                    },
                  },
                },
              },
            ],
          },
        },
      },
      { $match: { matchScore: { $gt: 0 } } },
      { $sort: { matchScore: -1, rating: -1 } },
      { $limit: 10 },
      {
        $project: {
          password: 0,
          refreshToken: 0,
          __v: 0,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: recommendations,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single user by ID
 * @route   GET /api/users/:id
 * @access  Private
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
export const updateProfile = async (req, res, next) => {
  try {
    const allowedFields = ['name', 'bio', 'skillsOffered', 'skillsWanted', 'availability', 'avatar'];
    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
