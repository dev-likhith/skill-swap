import { Star, Clock, ArrowRight } from 'lucide-react';
import SkillBadge from './SkillBadge';
import { motion } from 'framer-motion';

const UserCard = ({ user, onViewProfile, onSendRequest, matchScore }) => {
  const initials = user.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 120, damping: 18 }}
      className="bg-white rounded-3xl border border-gray-100 p-6 hover:shadow-2xl hover:shadow-primary-500/8 transition-all duration-500 group relative overflow-hidden"
    >
      {/* Subtle gradient overlay on hover */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary-50/0 to-secondary-50/0 group-hover:from-primary-50/30 group-hover:to-secondary-50/20 transition-all duration-500 rounded-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-primary-500/20"
            >
              {initials}
            </motion.div>
            <div>
              <h3 className="font-semibold text-gray-900 group-hover:text-primary-700 transition-colors">{user.name}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                {user.rating > 0 && (
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    {user.rating.toFixed(1)}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {user.availability}
                </span>
              </div>
            </div>
          </div>

          {matchScore > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
              className="px-2.5 py-1 rounded-lg bg-green-50 text-green-700 text-xs font-semibold border border-green-200"
            >
              {matchScore} match{matchScore > 1 ? 'es' : ''}
            </motion.span>
          )}
        </div>

        {/* Bio */}
        {user.bio && (
          <p className="text-sm text-gray-500 mb-4 line-clamp-2">{user.bio}</p>
        )}

        {/* Skills Offered */}
        {user.skillsOffered?.length > 0 && (
          <div className="mb-3">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Can Teach</p>
            <div className="flex flex-wrap gap-1.5">
              {user.skillsOffered.slice(0, 4).map((skill, i) => (
                <SkillBadge key={i} name={skill.name} level={skill.level} variant="offered" />
              ))}
              {user.skillsOffered.length > 4 && (
                <span className="text-xs text-gray-400 self-center">+{user.skillsOffered.length - 4} more</span>
              )}
            </div>
          </div>
        )}

        {/* Skills Wanted */}
        {user.skillsWanted?.length > 0 && (
          <div className="mb-4">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Wants to Learn</p>
            <div className="flex flex-wrap gap-1.5">
              {user.skillsWanted.slice(0, 4).map((skill, i) => (
                <SkillBadge key={i} name={skill.name} level={skill.level} variant="wanted" />
              ))}
              {user.skillsWanted.length > 4 && (
                <span className="text-xs text-gray-400 self-center">+{user.skillsWanted.length - 4} more</span>
              )}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t border-gray-50">
          {onViewProfile && (
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => onViewProfile(user)}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-600 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all text-center"
            >
              View Profile
            </motion.button>
          )}
          {onSendRequest && (
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => onSendRequest(user)}
              className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl hover:from-primary-600 hover:to-primary-700 transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-primary-500/20 hover:shadow-xl hover:shadow-primary-500/30 group/btn"
            >
              Connect <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default UserCard;
