import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import UserCard from '../components/ui/UserCard';
import SendRequestModal from '../components/ui/SendRequestModal';
import UserProfileModal from '../components/ui/UserProfileModal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import { Search, SlidersHorizontal, Users, X } from 'lucide-react';
import toast from 'react-hot-toast';

const Explore = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({ skill: '', level: '', availability: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [profileUser, setProfileUser] = useState(null);

  const fetchUsers = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (filters.skill) params.set('skill', filters.skill);
      if (filters.level) params.set('level', filters.level);
      if (filters.availability) params.set('availability', filters.availability);
      params.set('page', page);
      params.set('limit', 12);

      const { data } = await api.get(`/users?${params.toString()}`);
      setUsers(data.data || []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      console.error('Failed to fetch users:', err);
    } finally {
      setLoading(false);
    }
  }, [search, filters]);

  useEffect(() => {
    const timer = setTimeout(() => fetchUsers(), 300);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const handleSendRequest = (targetUser) => {
    setSelectedUser(targetUser);
    setShowModal(true);
  };

  const clearFilters = () => {
    setSearch('');
    setFilters({ skill: '', level: '', availability: '' });
  };

  const hasActiveFilters = search || filters.skill || filters.level || filters.availability;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Explore Skill Partners</h1>
            <p className="text-gray-500 mt-1">Discover people who match your learning interests</p>
          </motion.div>

          {/* Search + Filter bar */}
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name or skill..."
                className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50"
              />
            </div>
            <button onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-5 py-3 rounded-xl border transition-colors font-medium text-sm ${
                showFilters ? 'bg-primary-50 border-primary-200 text-primary-600' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
              }`}>
              <SlidersHorizontal className="w-4 h-4" /> Filters
              {hasActiveFilters && <span className="w-2 h-2 rounded-full bg-primary-500" />}
            </button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              className="mt-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Skill</label>
                  <input type="text" value={filters.skill}
                    onChange={e => setFilters(prev => ({ ...prev, skill: e.target.value }))}
                    placeholder="e.g. React" className="input-field text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Level</label>
                  <select value={filters.level}
                    onChange={e => setFilters(prev => ({ ...prev, level: e.target.value }))}
                    className="input-field text-sm">
                    <option value="">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">Availability</label>
                  <select value={filters.availability}
                    onChange={e => setFilters(prev => ({ ...prev, availability: e.target.value }))}
                    className="input-field text-sm">
                    <option value="">Any Time</option>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                    <option value="flexible">Flexible</option>
                  </select>
                </div>
              </div>
              {hasActiveFilters && (
                <button onClick={clearFilters}
                  className="mt-3 text-sm text-red-500 hover:text-red-700 flex items-center gap-1 font-medium">
                  <X className="w-4 h-4" /> Clear all filters
                </button>
              )}
            </motion.div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!loading && (
          <p className="text-sm text-gray-500 mb-6">
            {pagination.total} user{pagination.total !== 1 ? 's' : ''} found
          </p>
        )}

        {loading ? (
          <LoadingSpinner text="Finding skill partners..." />
        ) : users.length > 0 ? (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {users.map(u => (
                <UserCard
                  key={u._id}
                  user={u}
                  onSendRequest={handleSendRequest}
                  onViewProfile={(user) => setProfileUser(user)}
                />
              ))}
            </div>

            {pagination.pages > 1 && (
              <div className="flex justify-center gap-2 mt-10">
                {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => fetchUsers(p)}
                    className={`w-10 h-10 rounded-xl text-sm font-medium transition-colors ${
                      p === pagination.page
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                    }`}>
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={Users}
            title="No users found"
            description="Try adjusting your search or filters to find skill partners."
          />
        )}
      </div>

      {/* Send Request Modal */}
      <SendRequestModal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setSelectedUser(null); }}
        targetUser={selectedUser}
      />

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

export default Explore;
