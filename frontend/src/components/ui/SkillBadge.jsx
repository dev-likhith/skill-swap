import { clsx } from 'clsx';
import { motion } from 'framer-motion';

const variants = {
  offered: 'bg-primary-50 text-primary-700 border-primary-200 hover:bg-primary-100',
  wanted: 'bg-secondary-50 text-secondary-700 border-secondary-200 hover:bg-secondary-100',
  neutral: 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100',
};

const levelColors = {
  beginner: 'bg-green-400',
  intermediate: 'bg-blue-400',
  advanced: 'bg-purple-400',
  expert: 'bg-amber-400',
};

const SkillBadge = ({ name, level, variant = 'neutral', showLevel = true, onRemove }) => {
  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05, y: -1 }}
      whileTap={{ scale: 0.95 }}
      layout
      className={clsx(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium border transition-all duration-200 cursor-default',
        variants[variant]
      )}
    >
      {showLevel && level && (
        <span className={clsx('w-2 h-2 rounded-full', levelColors[level])} title={level} />
      )}
      {name}
      {onRemove && (
        <motion.button
          whileHover={{ scale: 1.3, rotate: 90 }}
          whileTap={{ scale: 0.8 }}
          onClick={onRemove}
          className="ml-0.5 hover:opacity-70 transition-opacity text-current"
        >
          ×
        </motion.button>
      )}
    </motion.span>
  );
};

export default SkillBadge;
