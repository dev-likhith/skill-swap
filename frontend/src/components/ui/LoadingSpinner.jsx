import { motion } from 'framer-motion';

const LoadingSpinner = ({ text = 'Loading...', className = '', fullScreen = false }) => {
  const content = (
    <div className={`flex flex-col items-center justify-center gap-4 ${fullScreen ? 'min-h-screen' : 'py-20'} ${className}`}>
      {/* Animated gradient ring */}
      <div className="relative w-14 h-14">
        <div className="absolute inset-0 rounded-full border-4 border-gray-100" />
        <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-primary-500 border-r-secondary-500 animate-spin" />
        <div className="absolute inset-1 rounded-full bg-gradient-to-br from-primary-50 to-secondary-50 flex items-center justify-center">
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
            className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400"
          />
        </div>
      </div>
      <motion.p
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
        className="text-sm text-gray-400 font-medium"
      >
        {text}
      </motion.p>
    </div>
  );

  return content;
};

export default LoadingSpinner;

