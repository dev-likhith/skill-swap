import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema(
  {
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
      },
    ],
    skill: {
      type: String,
      required: [true, 'Skill/topic is required'],
      trim: true,
    },
    dateTime: {
      type: Date,
      required: [true, 'Date and time is required'],
    },
    duration: {
      type: Number, // duration in minutes
      default: 60,
    },
    meetingLink: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['scheduled', 'completed', 'cancelled'],
      default: 'scheduled',
    },
    notes: {
      type: String,
      default: '',
    },
    request: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Request',
    },
  },
  {
    timestamps: true,
  }
);

sessionSchema.index({ participants: 1, dateTime: 1 });

const Session = mongoose.model('Session', sessionSchema);
export default Session;
