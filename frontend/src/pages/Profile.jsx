import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore';
import api from '../utils/api';
import SkillBadge from '../components/ui/SkillBadge';
import { ReviewCard, ProfileStats } from '../components/ui/ReviewComponents';
import {
  User, Save, Plus, X, Loader2, ArrowLeft, BookOpen, Target, Clock, Star,
} from 'lucide-react';
import toast from 'react-hot-toast';

const SKILL_SUGGESTIONS = [
  'JavaScript', 'Python', 'React', 'Node.js', 'UI/UX Design', 'Data Science',
  'Machine Learning', 'Photography', 'Guitar', 'Public Speaking', 'Writing',
  'Marketing', 'Video Editing', 'Cooking', 'Spanish', 'Arabic', 'Figma',
  'TypeScript', 'GraphQL', 'Docker', 'Linux', 'Yoga', 'Chess', 'Piano',
];

const Profile = () => {
  const { user, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    availability: user?.availability || 'flexible',
    skillsOffered: user?.skillsOffered || [],
    skillsWanted: user?.skillsWanted || [],
  });
  const [offeredInput, setOfferedInput] = useState('');
  const [offeredLevel, setOfferedLevel] = useState('intermediate');
  const [wantedInput, setWantedInput] = useState('');
  const [wantedLevel, setWantedLevel] = useState('beginner');

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const { data } = await api.get(`/reviews/${user._id}`);
        setReviews(data.data || []);
      } catch (err) {
        console.error('Failed to load reviews:', err);
      } finally {
        setLoadingReviews(false);
      }
    };
    if (user?._id) fetchReviews();
  }, [user?._id]);

  const addSkill = (type, input, setInput, level) => {
    if (!input.trim()) return;
    if (formData[type].some(s => s.name.toLowerCase() === input.toLowerCase())) {
      toast.error('Skill already added');
      return;
    }
    setFormData(prev => ({
      ...prev,
      [type]: [...prev[type], { name: input.trim(), level }],
    }));
    setInput('');
  };

  const removeSkill = (type, index) => {
    setFormData(prev => ({
      ...prev,
      [type]: prev[type].filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', formData);
      updateUser(data.data);
      toast.success('Profile updated successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const getSuggestions = (input, existing) => {
    if (!input) return [];
    return SKILL_SUGGESTIONS.filter(
      s => s.toLowerCase().includes(input.toLowerCase()) &&
        !existing.some(e => e.name.toLowerCase() === s.toLowerCase())
    ).slice(0, 5);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3 mb-8">
          <button onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-white border border-gray-200 hover:bg-gray-50 transition-colors">
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Profile</h1>
            <p className="text-sm text-gray-500">Update your information and skills</p>
          </div>
        </motion.div>

        <div className="space-y-6">
          {/* Basic Info */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-primary-500" /> Basic Information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="input-field"
                  placeholder="Your name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio</label>
                <textarea
                  value={formData.bio}
                  onChange={e => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  className="input-field resize-none"
                  rows={3}
                  placeholder="Tell others about yourself..."
                  maxLength={500}
                />
                <p className="text-xs text-gray-400 mt-1">{formData.bio.length}/500</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-gray-400" /> Availability
                </label>
                <select
                  value={formData.availability}
                  onChange={e => setFormData(prev => ({ ...prev, availability: e.target.value }))}
                  className="input-field"
                >
                  <option value="flexible">Flexible</option>
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                </select>
              </div>
            </div>
          </motion.div>

          {/* Skills Offered */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-primary-500" /> Skills I Can Teach
            </h2>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={offeredInput}
                onChange={e => setOfferedInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill('skillsOffered', offeredInput, setOfferedInput, offeredLevel); }}}
                className="input-field flex-1"
                placeholder="Add a skill..."
              />
              <select value={offeredLevel} onChange={e => setOfferedLevel(e.target.value)}
                className="input-field !w-auto">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
              <button onClick={() => addSkill('skillsOffered', offeredInput, setOfferedInput, offeredLevel)}
                className="p-3 bg-primary-500 text-white rounded-xl hover:bg-primary-600 transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {offeredInput && getSuggestions(offeredInput, formData.skillsOffered).length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {getSuggestions(offeredInput, formData.skillsOffered).map(s => (
                  <button key={s} onClick={() => addSkill('skillsOffered', s, setOfferedInput, offeredLevel)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-gray-50 text-gray-600 hover:bg-primary-50 hover:text-primary-600 border border-gray-200 transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {formData.skillsOffered.map((skill, i) => (
                <SkillBadge key={i} name={skill.name} level={skill.level} variant="offered"
                  onRemove={() => removeSkill('skillsOffered', i)} />
              ))}
            </div>
          </motion.div>

          {/* Skills Wanted */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border border-gray-100 p-6">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-secondary-500" /> Skills I Want to Learn
            </h2>

            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={wantedInput}
                onChange={e => setWantedInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill('skillsWanted', wantedInput, setWantedInput, wantedLevel); }}}
                className="input-field flex-1"
                placeholder="What do you want to learn?"
              />
              <select value={wantedLevel} onChange={e => setWantedLevel(e.target.value)}
                className="input-field !w-auto">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
              <button onClick={() => addSkill('skillsWanted', wantedInput, setWantedInput, wantedLevel)}
                className="p-3 bg-secondary-500 text-white rounded-xl hover:bg-secondary-600 transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {wantedInput && getSuggestions(wantedInput, formData.skillsWanted).length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-3">
                {getSuggestions(wantedInput, formData.skillsWanted).map(s => (
                  <button key={s} onClick={() => addSkill('skillsWanted', s, setWantedInput, wantedLevel)}
                    className="text-xs px-2.5 py-1 rounded-lg bg-gray-50 text-gray-600 hover:bg-secondary-50 hover:text-secondary-600 border border-gray-200 transition-colors">
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {formData.skillsWanted.map((skill, i) => (
                <SkillBadge key={i} name={skill.name} level={skill.level} variant="wanted"
                  onRemove={() => removeSkill('skillsWanted', i)} />
              ))}
            </div>
          </motion.div>

          {/* Save */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="flex justify-end gap-3">
            <button onClick={() => navigate(-1)}
              className="px-6 py-3 text-gray-600 font-medium rounded-xl hover:bg-gray-100 transition-colors">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving}
              className="btn-primary !py-3 !px-8 disabled:opacity-50">
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save className="w-5 h-5" /> Save Changes</>}
            </button>
          </motion.div>

          {/* Stats */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <ProfileStats user={user} />
          </motion.div>

          {/* Reviews Section */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
            className="bg-white rounded-2xl border border-gray-100 p-6 pb-8">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              Reviews Received
              {reviews.length > 0 && (
                <span className="text-sm font-normal text-gray-400">({reviews.length})</span>
              )}
            </h2>

            {loadingReviews ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-primary-400" />
              </div>
            ) : reviews.length > 0 ? (
              <div className="space-y-3">
                {reviews.map((review) => (
                  <ReviewCard key={review._id} review={review} />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 flex items-center justify-center mx-auto mb-3">
                  <Star className="w-6 h-6 text-amber-300" />
                </div>
                <p className="text-sm text-gray-400">No reviews yet.</p>
                <p className="text-xs text-gray-300 mt-1">Complete sessions to start receiving reviews!</p>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
