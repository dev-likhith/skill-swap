import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import SkillBadge from '../components/ui/SkillBadge';
import {
  Inbox, Send, CheckCircle2, XCircle, Clock, ArrowRight,
  Users, Filter, Loader2, MessageCircle, Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const statusConfig = {
  pending: { color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock, label: 'Pending' },
  accepted: { color: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircle2, label: 'Accepted' },
  rejected: { color: 'bg-red-50 text-red-700 border-red-200', icon: XCircle, label: 'Rejected' },
};

const Requests = () => {
  const { user } = useAuthStore();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'sent', 'received'
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/requests?type=${filter}`);
      setRequests(data.data || []);
    } catch (err) {
      console.error('Failed to fetch requests:', err);
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (requestId, status) => {
    setProcessingId(requestId);
    try {
      const { data } = await api.patch(`/requests/${requestId}`, { status });
      toast.success(
        status === 'accepted'
          ? '🎉 Request accepted! A session has been created.'
          : 'Request rejected.'
      );

      // Update local state
      setRequests(prev =>
        prev.map(r => (r._id === requestId ? { ...r, status } : r))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update request');
    } finally {
      setProcessingId(null);
    }
  };

  const isSender = (request) => request.sender?._id === user?._id;

  const filterTabs = [
    { key: 'all', label: 'All', icon: Filter },
    { key: 'received', label: 'Received', icon: Inbox },
    { key: 'sent', label: 'Sent', icon: Send },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Swap Requests</h1>
            <p className="text-gray-500 mt-1">Manage your incoming and outgoing skill swap requests</p>
          </motion.div>

          {/* Filter Tabs */}
          <div className="flex gap-2 mt-6">
            {filterTabs.map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  filter === tab.key
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <LoadingSpinner text="Loading requests..." />
        ) : requests.length > 0 ? (
          <div className="space-y-4">
            <AnimatePresence>
              {requests.map((request, index) => {
                const sender = isSender(request);
                const otherUser = sender ? request.receiver : request.sender;
                const status = statusConfig[request.status];
                const StatusIcon = status.icon;

                return (
                  <motion.div
                    key={request._id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-lg hover:shadow-gray-100 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                      {/* User Info */}
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-lg shadow-md">
                          {otherUser?.name?.charAt(0)?.toUpperCase() || '?'}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-semibold text-gray-900">{otherUser?.name || 'Unknown User'}</h3>
                            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${status.color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {status.label}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 text-sm text-gray-500 mt-1">
                            <span className="flex items-center gap-1">
                              {sender ? <Send className="w-3.5 h-3.5" /> : <Inbox className="w-3.5 h-3.5" />}
                              {sender ? 'You sent' : 'You received'}
                            </span>
                            <span>•</span>
                            <span>{format(new Date(request.createdAt), 'MMM d, yyyy')}</span>
                          </div>
                        </div>
                      </div>

                      {/* Skill */}
                      <div className="sm:text-right">
                        <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Skill</p>
                        <SkillBadge name={request.skill} variant="offered" showLevel={false} />
                      </div>
                    </div>

                    {/* Message */}
                    {request.message && (
                      <div className="mt-3 p-3 rounded-xl bg-gray-50 border border-gray-100">
                        <p className="text-sm text-gray-600 flex items-start gap-2">
                          <MessageCircle className="w-4 h-4 text-gray-400 mt-0.5 shrink-0" />
                          {request.message}
                        </p>
                      </div>
                    )}

                    {/* Actions for received pending requests */}
                    {!sender && request.status === 'pending' && (
                      <div className="mt-4 flex gap-2 pt-3 border-t border-gray-50">
                        <button
                          onClick={() => handleUpdateStatus(request._id, 'rejected')}
                          disabled={processingId === request._id}
                          className="flex-1 px-4 py-2.5 text-sm font-medium text-red-600 bg-red-50 border border-red-100 rounded-xl hover:bg-red-100 transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
                        >
                          {processingId === request._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <><XCircle className="w-4 h-4" /> Reject</>
                          )}
                        </button>
                        <button
                          onClick={() => handleUpdateStatus(request._id, 'accepted')}
                          disabled={processingId === request._id}
                          className="flex-1 px-4 py-2.5 text-sm font-medium text-white bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-1.5 disabled:opacity-50 shadow-lg shadow-green-500/20"
                        >
                          {processingId === request._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <><CheckCircle2 className="w-4 h-4" /> Accept & Create Session</>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Accepted state - show session info */}
                    {request.status === 'accepted' && (
                      <div className="mt-3 p-3 rounded-xl bg-green-50 border border-green-100 flex items-center justify-between">
                        <p className="text-sm text-green-700 flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Session created! Check your Sessions page.
                        </p>
                        <a href="/sessions"
                          className="text-sm font-medium text-green-700 hover:text-green-900 flex items-center gap-1">
                          View <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title={filter === 'sent' ? 'No requests sent yet' : filter === 'received' ? 'No requests received yet' : 'No requests yet'}
            description="Start by exploring users and sending swap requests to begin your learning journey!"
            action={
              <a href="/explore" className="btn-primary text-sm !py-2.5 !px-5">
                <Users className="w-4 h-4" /> Explore Users
              </a>
            }
          />
        )}
      </div>
    </div>
  );
};

export default Requests;
