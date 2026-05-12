import { motion } from 'framer-motion';
import { Star, TrendingUp, Users, MessageCircle } from 'lucide-react';
import { StarRating } from './ReviewModal';

// ─── User Rating Display ──────────────────────────────────────────────────────
export const UserRating = ({ rating = 0, totalReviews = 0, size = 'sm' }) => {
  const starSize = size === 'lg' ? 'w-5 h-5' : 'w-3.5 h-3.5';
  const textSize = size === 'lg' ? 'text-base' : 'text-sm';

  if (totalReviews === 0) {
    return (
      <span className="text-xs text-gray-400 italic">No reviews yet</span>
    );
  }

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`${starSize} transition-colors ${
              star <= Math.round(rating)
                ? 'fill-amber-400 text-amber-400'
                : 'text-gray-200 fill-gray-100'
            }`}
          />
        ))}
      </div>
      <span className={`font-bold text-gray-800 ${textSize}`}>{rating.toFixed(1)}</span>
      <span className="text-gray-400 text-xs">({totalReviews})</span>
    </div>
  );
};

// ─── Review Card ──────────────────────────────────────────────────────────────
export const ReviewCard = ({ review }) => {
  if (!review) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-2xl border border-gray-100 p-4 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-3">
        {/* Reviewer Avatar */}
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-sm shrink-0">
          {review.reviewer?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <p className="font-semibold text-gray-900 text-sm">{review.reviewer?.name || 'Anonymous'}</p>
            <StarRating value={review.rating} readOnly />
          </div>

          {review.session?.skill && (
            <p className="text-xs text-primary-500 font-medium mt-0.5">{review.session.skill}</p>
          )}

          {review.feedback && (
            <p className="text-sm text-gray-600 mt-2 leading-relaxed italic">
              "{review.feedback}"
            </p>
          )}

          <p className="text-xs text-gray-400 mt-2">
            {new Date(review.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Stats Row ────────────────────────────────────────────────────────────────
export const ProfileStats = ({ user }) => {
  const stats = [
    {
      icon: Star,
      label: 'Rating',
      value: user?.totalReviews > 0 ? `${user.rating?.toFixed(1)} ★` : '—',
      color: 'text-amber-500 bg-amber-50',
    },
    {
      icon: Users,
      label: 'Reviews',
      value: user?.totalReviews || 0,
      color: 'text-blue-500 bg-blue-50',
    },
    {
      icon: TrendingUp,
      label: 'Skills',
      value: user?.skillsOffered?.length || 0,
      color: 'text-purple-500 bg-purple-50',
    },
    {
      icon: MessageCircle,
      label: 'Wanted',
      value: user?.skillsWanted?.length || 0,
      color: 'text-green-500 bg-green-50',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {stats.map(({ icon: Icon, label, value, color }) => (
        <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
          <div className={`w-9 h-9 rounded-xl ${color} flex items-center justify-center mx-auto mb-2`}>
            <Icon className="w-4 h-4" />
          </div>
          <p className="text-lg font-bold text-gray-900">{value}</p>
          <p className="text-xs text-gray-400">{label}</p>
        </div>
      ))}
    </div>
  );
};
