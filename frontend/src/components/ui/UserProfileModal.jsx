import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { X, Star, Clock, BookOpen, Target, MessageCircle, Send, Loader2, MapPin } from 'lucide-react';
import SkillBadge from './SkillBadge';
import { ReviewCard } from './ReviewComponents';
import api from '../../utils/api';

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 40 },
  visible: {
    opacity: 1, scale: 1, y: 0,
    transition: { type: 'spring', stiffness: 120, damping: 20 },
  },
  exit: {
    opacity: 0, scale: 0.95, y: 20,
    transition: { duration: 0.2 },
  },
};

const UserProfileModal = ({ isOpen, onClose, user, onSendRequest }) => {
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpen || !user?._id) return;
    const fetchReviews = async () => {
      setLoadingReviews(true);
      try {
        const { data } = await api.get(`/reviews/${user._id}`);
        setReviews(data.data || []);
      } catch (err) {
        console.error('Failed to load reviews:', err);
      } finally {
        setLoadingReviews(false);
      }
    };
    fetchReviews();
  }, [isOpen, user?._id]);

  if (!isOpen || !user) return null;

  const initials = user.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="absolute inset-0 bg-black/40 backdrop-blur-md"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="relative z-10 bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col"
          >
            {/* Header with gradient */}
            <div className="bg-gradient-to-br from-primary-500 via-primary-600 to-secondary-500 px-6 pt-6 pb-6 text-white relative shrink-0">
              {/* Close button */}
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="absolute top-4 right-4 p-2 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm transition-colors"
              >
                <X className="w-5 h-5" />
              </motion.button>

              {/* User Info */}
              <div className="flex items-center gap-4">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                  className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-white font-bold text-2xl shadow-lg"
                >
                  {initials}
                </motion.div>
                <div>
                  <h2 className="text-xl font-bold">{user.name}</h2>
                  <div className="flex items-center gap-3 mt-1 text-white/80 text-sm">
                    {user.rating > 0 && (
                      <span className="flex items-center gap-1">
                        <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                        {user.rating.toFixed(1)}
                        {user.totalReviews > 0 && (
                          <span className="text-white/60">({user.totalReviews})</span>
                        )}
                      </span>
                    )}
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {user.availability || 'flexible'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-6 pb-6 pt-5">
              {/* Bio */}
              {user.bio && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5"
                >
                  <p className="text-sm text-gray-600 leading-relaxed">{user.bio}</p>
                </motion.div>
              )}

              {/* Skills Offered */}
              {user.skillsOffered?.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="mb-5"
                >
                  <h3 className="text-sm font-bold text-gray-700 mb-2.5 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-primary-500" /> Skills They Teach
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {user.skillsOffered.map((skill, i) => (
                      <SkillBadge key={i} name={skill.name} level={skill.level} variant="offered" />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Skills Wanted */}
              {user.skillsWanted?.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-5"
                >
                  <h3 className="text-sm font-bold text-gray-700 mb-2.5 flex items-center gap-2">
                    <Target className="w-4 h-4 text-secondary-500" /> Skills They Want to Learn
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {user.skillsWanted.map((skill, i) => (
                      <SkillBadge key={i} name={skill.name} level={skill.level} variant="wanted" />
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Reviews */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="mb-5"
              >
                <h3 className="text-sm font-bold text-gray-700 mb-2.5 flex items-center gap-2">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" /> Reviews
                  {reviews.length > 0 && (
                    <span className="text-xs font-normal text-gray-400">({reviews.length})</span>
                  )}
                </h3>

                {loadingReviews ? (
                  <div className="flex items-center justify-center py-6">
                    <Loader2 className="w-5 h-5 animate-spin text-primary-400" />
                  </div>
                ) : reviews.length > 0 ? (
                  <div className="space-y-3 max-h-48 overflow-y-auto">
                    {reviews.slice(0, 5).map((review) => (
                      <ReviewCard key={review._id} review={review} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-5 bg-gray-50 rounded-xl">
                    <p className="text-sm text-gray-400">No reviews yet</p>
                  </div>
                )}
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex gap-3 pt-2"
              >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    onClose();
                    navigate(`/chat?userId=${user._id}`);
                  }}
                  className="flex-1 px-4 py-3 text-gray-700 font-semibold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all text-sm flex items-center justify-center gap-2"
                >
                  <MessageCircle className="w-4 h-4" /> Message
                </motion.button>
                {onSendRequest && (
                  <motion.button
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      onClose();
                      onSendRequest(user);
                    }}
                    className="flex-1 btn-primary text-sm !py-3 !rounded-xl"
                  >
                    <Send className="w-4 h-4" /> Send Request
                  </motion.button>
                )}
              </motion.div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default UserProfileModal;
