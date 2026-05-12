import { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import ReviewModal from '../components/ui/ReviewModal';
import ResourceUploader, { ResourceItem } from '../components/ui/ResourceUploader';
import {
  Calendar, Clock, Video, Users, CheckCircle2, XCircle,
  ExternalLink, MessageCircle, Star, ChevronDown, ChevronUp,
  Paperclip, Upload, Loader2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { format, isPast, formatDistanceToNow } from 'date-fns';

// ─── Status Config ────────────────────────────────────────────────────────────
const statusConfig = {
  scheduled: { color: 'bg-blue-50 text-blue-700 border-blue-200', icon: Clock, label: 'Scheduled' },
  completed: { color: 'bg-green-50 text-green-700 border-green-200', icon: CheckCircle2, label: 'Completed' },
  cancelled: { color: 'bg-red-50 text-red-700 border-red-200', icon: XCircle, label: 'Cancelled' },
};

// ─── Session Card ─────────────────────────────────────────────────────────────
const SessionCard = ({ session, currentUserId, onUpdate, onReview }) => {
  const [actionLoading, setActionLoading] = useState(null); // null | 'complete' | 'cancel'
  const [expanded, setExpanded] = useState(false);
  const [resources, setResources] = useState([]);
  const [loadingResources, setLoadingResources] = useState(false);
  const [showUploader, setShowUploader] = useState(false);
  const [hasReviewed, setHasReviewed] = useState(false);

  const otherParticipant = session.participants?.find((p) => p._id !== currentUserId);
  const status = statusConfig[session.status] || statusConfig.scheduled;
  const StatusIcon = status.icon;
  const sessionDate = new Date(session.dateTime);
  const isPastSession = isPast(sessionDate);
  const isUpcoming = !isPastSession && session.status === 'scheduled';
  const isCompleted = session.status === 'completed';

  // Check if user already reviewed this session
  useEffect(() => {
    if (!isCompleted) return;
    const checkReview = async () => {
      try {
        const { data } = await api.get(`/reviews/${session._id}/check`);
        if (data.hasReviewed) setHasReviewed(true);
      } catch {
        // If endpoint doesn't exist or fails, just ignore
      }
    };
    checkReview();
  }, [isCompleted, session._id]);

  const fetchResources = useCallback(async () => {
    if (!expanded) return;
    setLoadingResources(true);
    try {
      const { data } = await api.get(`/resources/${session._id}`);
      setResources(data.data || []);
    } catch (err) {
      console.error('Failed to load resources:', err);
    } finally {
      setLoadingResources(false);
    }
  }, [expanded, session._id]);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  const handleAction = async (newStatus) => {
    setActionLoading(newStatus);
    try {
      await api.patch(`/sessions/${session._id}`, { status: newStatus });
      toast.success(
        newStatus === 'completed' ? '✅ Session marked as completed!' : '❌ Session cancelled.'
      );
      onUpdate();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update session');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-xl hover:shadow-gray-100/60 transition-all duration-300"
    >
      {/* Status bar */}
      <div className={`h-1 w-full ${
        isUpcoming ? 'bg-gradient-to-r from-primary-400 to-secondary-400'
        : isCompleted ? 'bg-gradient-to-r from-emerald-400 to-green-500'
        : 'bg-gray-200'
      }`} />

      <div className="p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          {/* Avatar */}
          <div className="relative shrink-0">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-400 to-secondary-500 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-primary-500/20">
              {otherParticipant?.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            {isUpcoming && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-white" />
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{otherParticipant?.name || 'Unknown'}</h3>
                <p className="text-sm text-primary-600 font-semibold mt-0.5">{session.skill}</p>
              </div>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${status.color}`}>
                <StatusIcon className="w-3.5 h-3.5" />
                {status.label}
              </span>
            </div>

            {/* Date / Time / Duration */}
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-500">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-gray-400" />
                {format(sessionDate, 'EEE, MMM d, yyyy')}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gray-400" />
                {format(sessionDate, 'h:mm a')}
                {isUpcoming && (
                  <span className="text-primary-500 font-medium">
                    · {formatDistanceToNow(sessionDate, { addSuffix: true })}
                  </span>
                )}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-gray-400" />
                {session.duration} min
              </span>
            </div>

            {session.notes && (
              <p className="mt-2 text-sm text-gray-400 italic line-clamp-1">"{session.notes}"</p>
            )}
          </div>
        </div>

        {/* ── Action Row ── */}
        <div className="mt-5 pt-4 border-t border-gray-50 flex flex-wrap items-center gap-2">
          {/* Join Meeting */}
          <a
            href={session.meetingLink}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              isUpcoming
                ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg shadow-primary-500/25 hover:opacity-90'
                : 'bg-gray-100 text-gray-400 pointer-events-none'
            }`}
          >
            <Video className="w-4 h-4" />
            {isUpcoming ? 'Join Meeting' : 'Meeting Link'}
            <ExternalLink className="w-3 h-3" />
          </a>

          {/* Message */}
          {otherParticipant && (
            <Link
              to={`/chat?userId=${otherParticipant._id}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 bg-gray-50 hover:bg-primary-50 hover:text-primary-600 border border-gray-100 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              Message
            </Link>
          )}

          {/* Resources toggle */}
          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-500 bg-gray-50 hover:bg-gray-100 border border-gray-100 transition-colors"
          >
            <Paperclip className="w-4 h-4" />
            Resources
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {/* Upcoming actions */}
          {isUpcoming && (
            <div className="ml-auto flex gap-2">
              <button
                onClick={() => handleAction('cancelled')}
                disabled={!!actionLoading}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-red-500 bg-red-50 hover:bg-red-100 border border-red-100 transition-colors disabled:opacity-50"
              >
                {actionLoading === 'cancelled' ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Cancel'}
              </button>
              <button
                onClick={() => handleAction('completed')}
                disabled={!!actionLoading}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 transition-colors disabled:opacity-50"
              >
                {actionLoading === 'completed' ? <Loader2 className="w-4 h-4 animate-spin" /> : '✓ Complete'}
              </button>
            </div>
          )}

          {/* Review button for completed sessions */}
          {isCompleted && (
            <button
              onClick={() => {
                if (!hasReviewed) {
                  onReview(session);
                  // Mark as reviewed after modal closes (optimistic)
                  setTimeout(() => setHasReviewed(true), 500);
                }
              }}
              disabled={hasReviewed}
              className={`ml-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                hasReviewed
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-amber-400 to-orange-400 text-white hover:opacity-90 shadow-lg shadow-amber-400/20'
              }`}
            >
              <Star className={`w-4 h-4 ${hasReviewed ? 'fill-gray-400' : 'fill-white'}`} />
              {hasReviewed ? 'Review Submitted' : 'Leave Review'}
            </button>
          )}
        </div>

        {/* ── Expandable Resources Panel ── */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-gray-50 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
                    <Paperclip className="w-4 h-4 text-gray-400" />
                    Session Resources
                    {resources.length > 0 && (
                      <span className="text-xs text-gray-400">({resources.length})</span>
                    )}
                  </h4>
                  <button
                    onClick={() => setShowUploader(!showUploader)}
                    className="text-xs font-medium text-primary-500 hover:text-primary-700 flex items-center gap-1"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {showUploader ? 'Hide uploader' : 'Upload files'}
                  </button>
                </div>

                {/* Uploader */}
                <AnimatePresence>
                  {showUploader && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                    >
                      <ResourceUploader
                        sessionId={session._id}
                        currentUserId={currentUserId}
                        onUploaded={(newResources) => {
                          setResources((prev) => [...newResources, ...prev]);
                          setShowUploader(false);
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Resource list */}
                {loadingResources ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="w-5 h-5 animate-spin text-primary-400" />
                  </div>
                ) : resources.length > 0 ? (
                  <div className="space-y-2">
                    <AnimatePresence>
                      {resources.map((resource) => (
                        <ResourceItem
                          key={resource._id}
                          resource={resource}
                          currentUserId={currentUserId}
                          onDelete={(id) => setResources((prev) => prev.filter((r) => r._id !== id))}
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                ) : (
                  <p className="text-sm text-gray-400 text-center py-4">
                    No resources shared yet. Upload files to share with your partner.
                  </p>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ─── Sessions Page ────────────────────────────────────────────────────────────
const Sessions = () => {
  const { user } = useAuthStore();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('upcoming');
  const [reviewSession, setReviewSession] = useState(null);

  const fetchSessions = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/sessions?timeframe=${tab}`);
      setSessions(data.data || []);
    } catch (err) {
      console.error('Failed to fetch sessions:', err);
      toast.error('Failed to load sessions');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  const tabs = [
    { key: 'upcoming', label: 'Upcoming', icon: Calendar },
    { key: 'past', label: 'Past', icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">My Sessions</h1>
            <p className="text-gray-500 mt-1">View, manage and share resources from your skill-swap sessions</p>
          </motion.div>

          {/* Tabs */}
          <div className="flex gap-2 mt-6">
            {tabs.map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    tab === t.key
                      ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-lg shadow-primary-500/25'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {t.label}
                  {t.key === 'upcoming' && sessions.length > 0 && tab === 'upcoming' && (
                    <span className="w-5 h-5 rounded-full bg-white/20 text-white text-xs font-bold flex items-center justify-center">
                      {sessions.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <LoadingSpinner text="Loading sessions..." />
        ) : sessions.length > 0 ? (
          <AnimatePresence mode="popLayout">
            <div className="space-y-4">
              {sessions.map((session) => (
                <SessionCard
                  key={session._id}
                  session={session}
                  currentUserId={user?._id}
                  onUpdate={fetchSessions}
                  onReview={(s) => setReviewSession(s)}
                />
              ))}
            </div>
          </AnimatePresence>
        ) : (
          <EmptyState
            icon={Calendar}
            title={tab === 'upcoming' ? 'No upcoming sessions' : 'No past sessions'}
            description={
              tab === 'upcoming'
                ? 'Accept a skill swap request to automatically schedule a session with a Google Meet link.'
                : 'Your completed and cancelled sessions will appear here.'
            }
            action={
              tab === 'upcoming' && (
                <Link to="/requests" className="btn-primary text-sm !py-2.5 !px-5">
                  <Users className="w-4 h-4" />
                  View Requests
                </Link>
              )
            }
          />
        )}
      </div>

      {/* Review Modal */}
      <ReviewModal
        isOpen={!!reviewSession}
        session={reviewSession}
        currentUserId={user?._id}
        onClose={() => setReviewSession(null)}
        onReviewSubmitted={fetchSessions}
      />
    </div>
  );
};

export default Sessions;
