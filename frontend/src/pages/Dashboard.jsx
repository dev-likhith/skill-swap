import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuthStore } from '../store/useAuthStore';
import api from '../utils/api';
import SkillBadge from '../components/ui/SkillBadge';
import UserCard from '../components/ui/UserCard';
import UserProfileModal from '../components/ui/UserProfileModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import {
  Star, BookOpen, Target, Users, Calendar, TrendingUp,
  ArrowRight, Edit3, Sparkles, Clock, Award, Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 14 } },
};

const StatCard = ({ icon: Icon, label, value, colorClass, delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -6, scale: 1.03 }}
    transition={{ type: 'spring', stiffness: 120, damping: 14, delay }}
    className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all cursor-pointer group relative overflow-hidden"
  >
    {/* Subtle gradient on hover */}
    <div className="absolute inset-0 bg-gradient-to-br from-primary-50/0 to-secondary-50/0 group-hover:from-primary-50/40 group-hover:to-secondary-50/20 transition-all duration-500 rounded-2xl" />
    <div className="relative z-10 flex items-center gap-4">
      <motion.div
        whileHover={{ rotate: [0, -10, 10, 0] }}
        transition={{ duration: 0.5 }}
        className={`w-12 h-12 rounded-xl flex items-center justify-center text-white ${colorClass} shadow-lg`}
      >
        <Icon className="w-6 h-6 text-white" />
      </motion.div>
      <div>
        <p className="text-3xl font-black text-slate-900">{value}</p>
        <p className="text-sm font-bold text-slate-500">{label}</p>
      </div>
    </div>
  </motion.div>
);

const Dashboard = () => {
  const { user } = useAuthStore();
  const [recommendations, setRecommendations] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profileUser, setProfileUser] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [recsRes, sessionsRes, requestsRes] = await Promise.allSettled([
        api.get('/users/recommendations'),
        api.get('/sessions?timeframe=upcoming'),
        api.get('/requests?type=received'),
      ]);

      if (recsRes.status === 'fulfilled') setRecommendations(recsRes.value.data.data || []);
      if (sessionsRes.status === 'fulfilled') setSessions(sessionsRes.value.data.data || []);
      if (requestsRes.status === 'fulfilled') setRequests(requestsRes.value.data.data?.filter(r => r.status === 'pending') || []);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (targetUser) => {
    try {
      const skill = targetUser.skillsOffered?.[0]?.name || 'General';
      await api.post('/requests', {
        receiverId: targetUser._id,
        skill,
        message: `Hi! I'd love to swap skills with you.`,
      });
      toast.success(`Request sent to ${targetUser.name}!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send request');
    }
  };

  if (loading) return <LoadingSpinner text="Loading your dashboard..." />;

  const pendingRequestCount = requests.length;
  const upcomingSessionCount = sessions.length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <div className="bg-primary-700 relative overflow-hidden">
        {/* Animated accent circles */}
        <motion.div
          animate={{ scale: [1, 1.1, 1], x: [0, 10, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -top-24 -right-24 w-96 h-96 bg-primary-600 rounded-full opacity-50"
        />
        <motion.div
          animate={{ scale: [1.1, 1, 1.1], y: [0, -15, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -bottom-20 -left-20 w-64 h-64 bg-primary-500/30 rounded-full"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col md:flex-row items-start md:items-center gap-6"
          >
            {/* Avatar */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
              whileHover={{ scale: 1.05, rotate: 3 }}
              className="w-20 h-20 rounded-2xl bg-white text-primary-700 flex items-center justify-center text-2xl font-black shadow-lg"
            >
              {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="flex-1"
            >
              <h1 className="text-3xl font-extrabold text-white">
                Welcome back, {user?.name?.split(' ')[0]}!
              </h1>
              <p className="text-primary-100 mt-1 font-medium text-lg">
                {user?.bio || 'Ready to swap some skills today?'}
              </p>
              <div className="flex items-center gap-4 mt-3">
                {user?.rating > 0 && (
                  <span className="flex items-center gap-1.5 text-amber-300 font-bold text-sm">
                    <Star className="w-4 h-4 fill-amber-300" /> {user.rating.toFixed(1)} rating
                  </span>
                )}
                <span className="flex items-center gap-1.5 text-primary-200 font-bold text-sm">
                  <Clock className="w-4 h-4" /> {user?.availability} schedule
                </span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Link to="/profile"
                className="px-5 py-2.5 bg-white text-primary-700 font-bold rounded-xl hover:bg-slate-50 border border-slate-200 transition-all flex items-center gap-2 text-sm shadow-sm hover:shadow-md">
                <Edit3 className="w-4 h-4" /> Edit Profile
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 -mt-10 relative z-20 mb-10">
          <StatCard icon={BookOpen} label="Skills Offered" value={user?.skillsOffered?.length || 0} colorClass="bg-gradient-to-br from-primary-600 to-primary-500" delay={0} />
          <StatCard icon={Target} label="Skills Wanted" value={user?.skillsWanted?.length || 0} colorClass="bg-gradient-to-br from-blue-500 to-blue-400" delay={0.05} />
          <StatCard icon={Calendar} label="Upcoming Sessions" value={upcomingSessionCount} colorClass="bg-gradient-to-br from-emerald-500 to-emerald-400" delay={0.1} />
          <StatCard icon={Users} label="Pending Requests" value={pendingRequestCount} colorClass="bg-gradient-to-br from-amber-500 to-amber-400" delay={0.15} />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Col - Skills & Profile */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="lg:col-span-1 space-y-6"
          >
            {/* Skills Offered */}
            <motion.div variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              className="bg-white rounded-3xl border border-gray-100 p-6 hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary-500" /> Skills I Teach
                </h2>
                <Link to="/profile" className="text-sm font-medium text-primary-500 hover:text-primary-600 hover:bg-primary-50 px-3 py-1.5 rounded-full transition-all">Edit</Link>
              </div>
              {user?.skillsOffered?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {user.skillsOffered.map((skill, i) => (
                    <SkillBadge key={i} name={skill.name} level={skill.level} variant="offered" />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">No skills listed yet. <Link to="/profile" className="text-primary-500 hover:underline">Add some!</Link></p>
              )}
            </motion.div>

            {/* Skills Wanted */}
            <motion.div variants={itemVariants}
              whileHover={{ scale: 1.01 }}
              className="bg-white rounded-3xl border border-gray-100 p-6 hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Target className="w-5 h-5 text-secondary-500" /> Skills I Want
                </h2>
                <Link to="/profile" className="text-sm font-medium text-primary-500 hover:text-primary-600 hover:bg-primary-50 px-3 py-1.5 rounded-full transition-all">Edit</Link>
              </div>
              {user?.skillsWanted?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {user.skillsWanted.map((skill, i) => (
                    <SkillBadge key={i} name={skill.name} level={skill.level} variant="wanted" />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-400">What do you want to learn? <Link to="/profile" className="text-primary-500 hover:underline">Tell us!</Link></p>
              )}
            </motion.div>

            {/* Quick Actions */}
            <motion.div variants={itemVariants}
              className="bg-white rounded-3xl border border-gray-100 p-6 hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-300">
              <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-500" /> Quick Actions
              </h2>
              <div className="space-y-3">
                {[
                  { to: '/explore', icon: Users, label: 'Explore Users', hoverBg: 'hover:bg-primary-50', hoverBorder: 'hover:border-primary-100', hoverText: 'hover:text-primary-700', iconColor: 'text-primary-500' },
                  { to: '/sessions', icon: Calendar, label: 'My Sessions', hoverBg: 'hover:bg-emerald-50', hoverBorder: 'hover:border-emerald-100', hoverText: 'hover:text-emerald-700', iconColor: 'text-emerald-500' },
                  { to: '/requests', icon: Award, label: 'Swap Requests', hoverBg: 'hover:bg-secondary-50', hoverBorder: 'hover:border-secondary-100', hoverText: 'hover:text-secondary-700', iconColor: 'text-secondary-500' },
                ].map((item) => (
                  <motion.div key={item.to} whileHover={{ x: 4, scale: 1.01 }} whileTap={{ scale: 0.98 }}>
                    <Link to={item.to}
                      className={`flex items-center justify-between p-3.5 rounded-2xl bg-gray-50 ${item.hoverBg} border border-transparent ${item.hoverBorder} transition-all text-sm font-medium text-gray-700 ${item.hoverText} group shadow-sm hover:shadow-md`}>
                      <span className="flex items-center gap-2"><item.icon className={`w-4 h-4 ${item.iconColor}`} /> {item.label}</span>
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                    </Link>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Right Col - Recommendations */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary-500" /> Recommended For You
                </h2>
                <Link to="/explore"
                  className="text-primary-600 text-sm font-medium hover:underline flex items-center gap-1 group">
                  View All <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>

              {recommendations.length > 0 ? (
                <div className="grid sm:grid-cols-2 gap-4">
                  {recommendations.slice(0, 6).map((recUser) => (
                    <UserCard
                      key={recUser._id}
                      user={recUser}
                      matchScore={recUser.matchScore}
                      onSendRequest={handleSendRequest}
                      onViewProfile={(user) => setProfileUser(user)}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={Users}
                  title="No recommendations yet"
                  description="Add more skills to your profile to get personalized recommendations from our matching engine."
                  action={
                    <Link to="/explore" className="btn-primary text-sm !py-2.5 !px-5">
                      <Users className="w-4 h-4" /> Browse All Users
                    </Link>
                  }
                />
              )}
            </motion.div>

            {/* Pending Requests */}
            {pendingRequestCount > 0 && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="mt-8">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-amber-500" /> Pending Requests
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 400 }}
                      className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-bold"
                    >
                      {pendingRequestCount}
                    </motion.span>
                  </h2>
                  <Link to="/requests" className="text-sm font-medium text-primary-500 hover:text-primary-600 hover:bg-primary-50 px-3 py-1.5 rounded-full transition-all flex items-center gap-1 group">
                    Manage All <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>

                <div className="space-y-3">
                  {requests.slice(0, 3).map((request, i) => (
                    <motion.div
                      key={request._id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.08 }}
                      whileHover={{ x: 4 }}
                      className="bg-white rounded-xl border border-gray-100 p-4 flex items-center justify-between hover:shadow-lg transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
                          {request.sender?.name?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900 text-sm">{request.sender?.name}</p>
                          <p className="text-xs text-gray-500">wants to swap: <span className="font-medium text-primary-600">{request.skill}</span></p>
                        </div>
                      </div>
                      <Link to="/requests"
                        className="text-xs font-medium text-primary-600 hover:underline flex items-center gap-1 group">
                        Respond <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* User Profile Modal */}
      <UserProfileModal
        isOpen={!!profileUser}
        onClose={() => setProfileUser(null)}
        user={profileUser}
        onSendRequest={handleSendRequest}
      />
    </div>
  );
};

export default Dashboard;
