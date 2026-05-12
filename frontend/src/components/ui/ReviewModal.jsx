import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Loader2, MessageSquare, Award } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const StarRating = ({ value, onChange, readOnly = false }) => {
  const [hovered, setHovered] = useState(0);

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readOnly}
          onClick={() => !readOnly && onChange(star)}
          onMouseEnter={() => !readOnly && setHovered(star)}
          onMouseLeave={() => !readOnly && setHovered(0)}
          className={`transition-transform ${readOnly ? 'cursor-default' : 'hover:scale-125 cursor-pointer'}`}
        >
          <Star
            className={`w-8 h-8 transition-colors ${
              star <= (hovered || value)
                ? 'fill-amber-400 text-amber-400'
                : 'text-gray-300 fill-gray-100'
            }`}
          />
        </button>
      ))}
    </div>
  );
};

const ratingLabels = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Great',
  5: 'Excellent!',
};

const ReviewModal = ({ isOpen, onClose, session, currentUserId, onReviewSubmitted }) => {
  const [rating, setRating] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !session) return null;

  const reviewee = session.participants?.find((p) => p._id !== currentUserId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/reviews', {
        sessionId: session._id,
        revieweeId: reviewee?._id,
        rating,
        feedback,
      });

      toast.success('⭐ Review submitted! Thank you for your feedback.');
      onReviewSubmitted?.();
      onClose();
      setRating(0);
      setFeedback('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: 'spring', stiffness: 130, damping: 20 }}
            className="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            {/* Gradient Header */}
            <div className="bg-gradient-to-br from-amber-400 via-orange-400 to-pink-400 p-6 text-white text-center">
              <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center mx-auto mb-3">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-xl font-bold">Rate Your Session</h2>
              <p className="text-white/80 text-sm mt-1">
                with <span className="font-semibold">{reviewee?.name || 'your partner'}</span>
              </p>
              <p className="text-white/70 text-xs mt-1 font-medium">
                {session.skill}
              </p>
            </div>

            <div className="p-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Star Rating */}
                <div className="text-center">
                  <p className="text-sm font-semibold text-gray-600 mb-3">
                    How was your experience?
                  </p>
                  <div className="flex justify-center">
                    <StarRating value={rating} onChange={setRating} />
                  </div>
                  {rating > 0 && (
                    <motion.p
                      initial={{ opacity: 0, y: -5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-sm font-semibold text-amber-500 mt-2"
                    >
                      {ratingLabels[rating]}
                    </motion.p>
                  )}
                </div>

                {/* Feedback */}
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-700 mb-2">
                    <MessageSquare className="w-4 h-4 text-gray-400" />
                    Feedback <span className="text-gray-400 font-normal">(optional)</span>
                  </label>
                  <textarea
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="input-field resize-none text-sm"
                    rows={3}
                    placeholder="Share your experience — what went well, what could be better..."
                    maxLength={1000}
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right">{feedback.length}/1000</p>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 px-4 py-3 text-gray-600 font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors text-sm"
                  >
                    Skip for now
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || rating === 0}
                    className="flex-1 btn-primary text-sm !py-3 disabled:opacity-50"
                  >
                    {submitting ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Star className="w-4 h-4 fill-white" />
                        Submit Review
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export { StarRating };
export default ReviewModal;
