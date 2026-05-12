import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2 } from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0 },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.85, y: 30 },
  visible: {
    opacity: 1, scale: 1, y: 0,
    transition: { type: 'spring', stiffness: 120, damping: 18 },
  },
  exit: {
    opacity: 0, scale: 0.9, y: 20,
    transition: { duration: 0.2 },
  },
};

const SendRequestModal = ({ isOpen, onClose, targetUser }) => {
  const [skill, setSkill] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  if (!isOpen || !targetUser) return null;

  const availableSkills = targetUser.skillsOffered?.map(s => s.name) || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!skill) {
      toast.error('Please select a skill');
      return;
    }

    setSending(true);
    try {
      await api.post('/requests', {
        receiverId: targetUser._id,
        skill,
        message,
      });
      toast.success(`Request sent to ${targetUser.name}!`);
      onClose();
      setSkill('');
      setMessage('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    } finally {
      setSending(false);
    }
  };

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
            className="relative z-10 bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-md p-6 border border-slate-100"
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-lg font-bold text-gray-900">Send Swap Request</h2>
                <p className="text-sm text-gray-500 mt-0.5">to {targetUser.name}</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-400"
              >
                <X className="w-5 h-5" />
              </motion.button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Target User Info */}
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100"
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-sm shadow-md"
                >
                  {targetUser.name?.charAt(0)?.toUpperCase()}
                </motion.div>
                <div>
                  <p className="font-medium text-gray-900 text-sm">{targetUser.name}</p>
                  <p className="text-xs text-gray-500">
                    {targetUser.skillsOffered?.length || 0} skills offered
                  </p>
                </div>
              </motion.div>

              {/* Skill Selection */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Which skill do you want to learn?
                </label>
                {availableSkills.length > 0 ? (
                  <div className="space-y-2">
                    <select
                      value={skill}
                      onChange={e => setSkill(e.target.value)}
                      className="input-field"
                    >
                      <option value="">Select a skill...</option>
                      {availableSkills.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <input
                    type="text"
                    value={skill}
                    onChange={e => setSkill(e.target.value)}
                    className="input-field"
                    placeholder="Enter skill name..."
                  />
                )}
              </motion.div>

              {/* Message */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Message (optional)
                </label>
                <textarea
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  className="input-field resize-none"
                  rows={3}
                  placeholder="Hi! I'd love to swap skills with you..."
                  maxLength={500}
                />
              </motion.div>

              {/* Actions */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="flex gap-3 pt-4"
              >
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-3 text-gray-600 font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-all text-sm"
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  type="submit"
                  disabled={sending}
                  className="flex-1 btn-primary text-sm !py-3 disabled:opacity-50 !rounded-xl"
                >
                  {sending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <><Send className="w-4 h-4" /> Send Request</>
                  )}
                </motion.button>
              </motion.div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default SendRequestModal;
