import mongoose from 'mongoose';

const requestSchema = new mongoose.Schema(
  {
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Sender is required'],
    },
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Receiver is required'],
    },
    skill: {
      type: String,
      required: [true, 'Skill is required'],
      trim: true,
    },
    message: {
      type: String,
      maxlength: [500, 'Message cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate active requests between same users for same skill
requestSchema.index({ sender: 1, receiver: 1, skill: 1, status: 1 });

const Request = mongoose.model('Request', requestSchema);
export default Request;
