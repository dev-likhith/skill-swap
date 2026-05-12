import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore';
import { Mail, Lock, Eye, EyeOff, User, Sparkles, ArrowRight, Loader2, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';

const SKILL_SUGGESTIONS = [
  'JavaScript', 'Python', 'React', 'Node.js', 'UI/UX Design', 'Data Science',
  'Machine Learning', 'Photography', 'Guitar', 'Public Speaking', 'Writing',
  'Marketing', 'Video Editing', 'Cooking', 'Spanish', 'Arabic', 'Figma',
  'TypeScript', 'GraphQL', 'Docker', 'Linux', 'Yoga', 'Chess', 'Piano',
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 14 } },
};

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    bio: '',
    skillsOffered: [],
    skillsWanted: [],
    availability: 'flexible',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [wantedSkillInput, setWantedSkillInput] = useState('');
  const { register, isLoading } = useAuthStore();
  const navigate = useNavigate();

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addSkillOffered = (skillName) => {
    const name = skillName || skillInput;
    if (!name.trim()) return;
    if (formData.skillsOffered.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      toast.error('Skill already added');
      return;
    }
    updateField('skillsOffered', [...formData.skillsOffered, { name: name.trim(), level: 'intermediate' }]);
    setSkillInput('');
  };

  const addSkillWanted = (skillName) => {
    const name = skillName || wantedSkillInput;
    if (!name.trim()) return;
    if (formData.skillsWanted.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      toast.error('Skill already added');
      return;
    }
    updateField('skillsWanted', [...formData.skillsWanted, { name: name.trim(), level: 'beginner' }]);
    setWantedSkillInput('');
  };

  const removeSkill = (type, index) => {
    updateField(type, formData[type].filter((_, i) => i !== index));
  };

  const handleStep1 = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.password) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.skillsOffered.length === 0 || formData.skillsWanted.length === 0) {
      toast.error('Please add at least one skill you offer and one you want to learn');
      return;
    }

    try {
      const { confirmPassword, ...data } = formData;
      await register(data);
      toast.success('Account created successfully! 🎉');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.message);
    }
  };

  const filteredSuggestions = (input, existingSkills) => {
    if (!input) return [];
    return SKILL_SUGGESTIONS.filter(
      (s) =>
        s.toLowerCase().includes(input.toLowerCase()) &&
        !existingSkills.some((existing) => existing.name.toLowerCase() === s.toLowerCase())
    ).slice(0, 5);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative bg-slate-50 py-10 px-4 overflow-hidden">
      {/* Background orbs */}
      <motion.div
        animate={{ scale: [1, 1.15, 1], opacity: [0.12, 0.25, 0.12] }}
        transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-10 -right-20 w-96 h-96 rounded-full bg-gradient-to-br from-primary-300/40 to-secondary-300/20 blur-3xl"
      />
      <motion.div
        animate={{ scale: [1.1, 1, 1.1], opacity: [0.08, 0.2, 0.08] }}
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
        className="absolute bottom-10 -left-20 w-80 h-80 rounded-full bg-gradient-to-br from-secondary-300/30 to-primary-300/15 blur-3xl"
      />

      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20, mass: 0.8 }}
        className="relative z-10 w-full max-w-lg mx-4"
      >
        <div className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-3xl p-8 shadow-xl shadow-slate-200/40">
          {/* Header */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="text-center mb-6"
          >
            <motion.div variants={itemVariants} className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary-100 to-primary-50 flex items-center justify-center shadow-inner">
              <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}>
                <Sparkles className="w-8 h-8 text-primary-600" />
              </motion.div>
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-2xl font-extrabold text-slate-900">
              {step === 1 ? 'Create Your Account' : 'Set Up Your Skills'}
            </motion.h1>
            <motion.p variants={itemVariants} className="text-slate-500 mt-2 text-sm font-medium">
              {step === 1 ? 'Start your skill-swapping journey today' : 'Tell us what you teach and want to learn'}
            </motion.p>

            {/* Step Indicator */}
            <motion.div variants={itemVariants} className="flex items-center justify-center gap-3 mt-5">
              <motion.div
                animate={{ scale: step >= 1 ? [1, 1.1, 1] : 1 }}
                transition={{ duration: 0.5 }}
                className={`h-2 w-14 rounded-full transition-all duration-500 ${step >= 1 ? 'bg-gradient-to-r from-primary-500 to-primary-400' : 'bg-slate-200'}`}
              />
              <motion.div
                animate={{ scale: step >= 2 ? [1, 1.1, 1] : 1 }}
                transition={{ duration: 0.5 }}
                className={`h-2 w-14 rounded-full transition-all duration-500 ${step >= 2 ? 'bg-gradient-to-r from-primary-400 to-secondary-500' : 'bg-slate-200'}`}
              />
            </motion.div>
          </motion.div>

          {/* Step 1: Account Info */}
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.form
                key="step1"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: -50, transition: { duration: 0.2 } }}
                onSubmit={handleStep1}
                className="space-y-4"
              >
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Full Name</label>
                  <div className="relative group">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                    <input
                      id="register-name"
                      type="text"
                      value={formData.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      placeholder="John Doe"
                      className="input-field pl-10"
                    />
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Email</label>
                  <div className="relative group">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                    <input
                      id="register-email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      placeholder="you@example.com"
                      className="input-field pl-10"
                    />
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                    <input
                      id="register-password"
                      type={showPassword ? 'text' : 'password'}
                      value={formData.password}
                      onChange={(e) => updateField('password', e.target.value)}
                      placeholder="Min 6 characters"
                      className="input-field pl-10 pr-11"
                    />
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </motion.button>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Confirm Password</label>
                  <div className="relative group">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-primary-500 transition-colors" />
                    <input
                      id="register-confirm-password"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(e) => updateField('confirmPassword', e.target.value)}
                      placeholder="••••••••"
                      className="input-field pl-10"
                    />
                  </div>
                </motion.div>

                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Bio (optional)</label>
                  <textarea
                    id="register-bio"
                    value={formData.bio}
                    onChange={(e) => updateField('bio', e.target.value)}
                    placeholder="Tell us a bit about yourself..."
                    rows={3}
                    className="input-field resize-none"
                  />
                </motion.div>

                <motion.div variants={itemVariants}>
                  <motion.button
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit"
                    className="w-full py-3.5 btn-primary flex items-center justify-center gap-2 text-base"
                  >
                    Continue <ArrowRight className="w-4 h-4" />
                  </motion.button>
                </motion.div>
              </motion.form>
            )}

            {/* Step 2: Skills Setup */}
            {step === 2 && (
              <motion.form
                key="step2"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                exit={{ opacity: 0, x: 50, transition: { duration: 0.2 } }}
                onSubmit={handleSubmit}
                className="space-y-5"
              >
                {/* Skills Offered */}
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Skills You Can Teach</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkillOffered(); }}}
                      placeholder="e.g. JavaScript"
                      className="input-field flex-1"
                    />
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="button" onClick={() => addSkillOffered()} className="px-4 bg-primary-100 text-primary-600 rounded-xl hover:bg-primary-200 transition-colors">
                      <Plus className="w-5 h-5" />
                    </motion.button>
                  </div>
                  {/* Suggestions */}
                  <AnimatePresence>
                    {skillInput && filteredSuggestions(skillInput, formData.skillsOffered).length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 flex flex-wrap gap-1.5 overflow-hidden"
                      >
                        {filteredSuggestions(skillInput, formData.skillsOffered).map((s) => (
                          <motion.button
                            key={s}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => addSkillOffered(s)}
                            className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                          >
                            {s}
                          </motion.button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  {/* Tags */}
                  <div className="mt-2 flex flex-wrap gap-2">
                    <AnimatePresence>
                      {formData.skillsOffered.map((skill, i) => (
                        <motion.span
                          key={skill.name}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          layout
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-50 text-primary-700 text-sm border border-primary-200 font-medium"
                        >
                          {skill.name}
                          <motion.button whileHover={{ scale: 1.2 }} type="button" onClick={() => removeSkill('skillsOffered', i)} className="text-primary-400 hover:text-primary-700">
                            <X className="w-3 h-3" />
                          </motion.button>
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                </motion.div>

                {/* Skills Wanted */}
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Skills You Want to Learn</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={wantedSkillInput}
                      onChange={(e) => setWantedSkillInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkillWanted(); }}}
                      placeholder="e.g. Photography"
                      className="input-field flex-1"
                    />
                    <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} type="button" onClick={() => addSkillWanted()} className="px-4 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-colors">
                      <Plus className="w-5 h-5" />
                    </motion.button>
                  </div>
                  <AnimatePresence>
                    {wantedSkillInput && filteredSuggestions(wantedSkillInput, formData.skillsWanted).length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 flex flex-wrap gap-1.5 overflow-hidden"
                      >
                        {filteredSuggestions(wantedSkillInput, formData.skillsWanted).map((s) => (
                          <motion.button
                            key={s}
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            type="button"
                            onClick={() => addSkillWanted(s)}
                            className="text-xs px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                          >
                            {s}
                          </motion.button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <AnimatePresence>
                      {formData.skillsWanted.map((skill, i) => (
                        <motion.span
                          key={skill.name}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          layout
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 text-sm border border-blue-200 font-medium"
                        >
                          {skill.name}
                          <motion.button whileHover={{ scale: 1.2 }} type="button" onClick={() => removeSkill('skillsWanted', i)} className="text-blue-400 hover:text-blue-700">
                            <X className="w-3 h-3" />
                          </motion.button>
                        </motion.span>
                      ))}
                    </AnimatePresence>
                  </div>
                </motion.div>

                {/* Availability */}
                <motion.div variants={itemVariants}>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Availability</label>
                  <select
                    id="register-availability"
                    value={formData.availability}
                    onChange={(e) => updateField('availability', e.target.value)}
                    className="input-field appearance-none cursor-pointer"
                  >
                    <option value="flexible">Flexible</option>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                  </select>
                </motion.div>

                {/* Buttons */}
                <motion.div variants={itemVariants} className="flex gap-3">
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    type="button" onClick={() => setStep(1)}
                    className="flex-1 py-3.5 btn-outline">
                    Back
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" disabled={isLoading}
                    className="flex-1 py-3.5 btn-primary flex items-center justify-center gap-2 disabled:opacity-50">
                    {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Create Account <ArrowRight className="w-4 h-4" /></>}
                  </motion.button>
                </motion.div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Footer */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-6 text-center"
          >
            <p className="text-slate-500 text-sm font-medium">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-bold transition-colors hover:underline">
                Sign in
              </Link>
            </p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
