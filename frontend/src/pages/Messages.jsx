import { useEffect, useState, useRef, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../utils/api';
import { useAuthStore } from '../store/useAuthStore';
import { useSocketStore } from '../store/useSocketStore';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import {
  Send, Search, MessageCircle, ArrowLeft, Circle, Loader2,
  Smile, MoreHorizontal, Phone, Video, ChevronLeft,
} from 'lucide-react';
import { format, isToday, isYesterday } from 'date-fns';
import toast from 'react-hot-toast';

// ─── Helpers ────────────────────────────────────────────────────────────────
const formatMessageTime = (dateStr) => {
  const date = new Date(dateStr);
  if (isToday(date)) return format(date, 'h:mm a');
  if (isYesterday(date)) return `Yesterday ${format(date, 'h:mm a')}`;
  return format(date, 'MMM d, h:mm a');
};

const formatConvTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isToday(date)) return format(date, 'h:mm a');
  if (isYesterday(date)) return 'Yesterday';
  return format(date, 'MMM d');
};

// ─── Message Bubble ──────────────────────────────────────────────────────────
const MessageBubble = ({ message, isMine, showAvatar }) => (
  <div className={`flex items-end gap-2 ${isMine ? 'flex-row-reverse' : 'flex-row'}`}>
    {/* Avatar placeholder for other user */}
    {!isMine && (
      <div className="w-7 h-7 shrink-0 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-xs font-bold">
        {showAvatar ? message.sender?.name?.charAt(0)?.toUpperCase() : ''}
      </div>
    )}
    <div
      className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
        isMine
          ? 'bg-gradient-to-br from-primary-500 to-secondary-500 text-white rounded-br-sm shadow-lg shadow-primary-500/20'
          : 'bg-white text-gray-800 rounded-bl-sm border border-gray-100 shadow-sm'
      }`}
    >
      <p>{message.text}</p>
      <p
        className={`text-xs mt-1 ${
          isMine ? 'text-white/60' : 'text-gray-400'
        }`}
      >
        {formatMessageTime(message.createdAt)}
      </p>
    </div>
  </div>
);

// ─── Conversation list item ───────────────────────────────────────────────────
const ConvItem = ({ conv, isActive, onClick, isOnline }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all text-left ${
      isActive
        ? 'bg-gradient-to-r from-primary-50 to-secondary-50 border border-primary-100'
        : 'hover:bg-gray-50'
    }`}
  >
    {/* Avatar */}
    <div className="relative shrink-0">
      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold text-sm shadow-md">
        {conv.user?.name?.charAt(0)?.toUpperCase() || '?'}
      </div>
      {isOnline && (
        <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white" />
      )}
    </div>

    {/* Info */}
    <div className="flex-1 min-w-0">
      <div className="flex items-center justify-between">
        <p className={`font-semibold text-sm truncate ${isActive ? 'text-primary-700' : 'text-gray-900'}`}>
          {conv.user?.name || 'Unknown'}
        </p>
        <span className="text-xs text-gray-400 ml-2 shrink-0">
          {formatConvTime(conv.lastMessageAt)}
        </span>
      </div>
      <div className="flex items-center justify-between mt-0.5">
        <p className="text-xs text-gray-500 truncate">{conv.lastMessage || 'No messages yet'}</p>
        {conv.unreadCount > 0 && (
          <span className="ml-2 shrink-0 w-5 h-5 rounded-full bg-primary-500 text-white text-xs flex items-center justify-center font-bold">
            {conv.unreadCount}
          </span>
        )}
      </div>
    </div>
  </button>
);

// ─── Main Messages Component ─────────────────────────────────────────────────
const Messages = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuthStore();
  const { socket, connect, isUserOnline, clearUnread } = useSocketStore();

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeUserId, setActiveUserId] = useState(searchParams.get('userId') || null);
  const [activeUser, setActiveUser] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [convSearch, setConvSearch] = useState('');
  const [showMobileChat, setShowMobileChat] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const inputRef = useRef(null);

  // Connect socket on mount
  useEffect(() => {
    connect();
    clearUnread();
  }, [connect, clearUnread]);

  // Scroll to bottom on new messages
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Fetch conversations list
  const fetchConversations = useCallback(async () => {
    try {
      const { data } = await api.get('/messages');
      setConversations(data.data || []);
    } catch (err) {
      console.error('Failed to load conversations:', err);
    } finally {
      setLoadingConvs(false);
    }
  }, []);

  useEffect(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Fetch messages for active conversation
  const fetchMessages = useCallback(async (userId) => {
    if (!userId) return;
    setLoadingMessages(true);
    try {
      const { data } = await api.get(`/messages/${userId}`);
      setMessages(data.data || []);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  // Select conversation
  const selectConversation = useCallback(async (userId) => {
    setActiveUserId(userId);
    setSearchParams({ userId });
    setShowMobileChat(true);

    // Find user info from conversations
    const conv = conversations.find((c) => c._id === userId || c.user?._id === userId);
    if (conv?.user) {
      setActiveUser(conv.user);
    } else {
      // Fetch user info if not in conversations
      try {
        const { data } = await api.get(`/users/${userId}`);
        setActiveUser(data.data);
      } catch (err) {
        console.error('Failed to fetch user:', err);
      }
    }

    fetchMessages(userId);

    // Join socket room
    if (socket && user) {
      socket.emit('join_chat', { userId: user._id, otherUserId: userId });
    }
  }, [conversations, socket, user, fetchMessages, setSearchParams]);

  // Load conversation from URL param on init
  useEffect(() => {
    const urlUserId = searchParams.get('userId');
    if (urlUserId && conversations.length >= 0) {
      selectConversation(urlUserId);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversations.length]);

  // Socket: receive messages in real-time
  useEffect(() => {
    if (!socket) return;

    const handleReceive = (msg) => {
      // Only add if it's for the active conversation
      const isRelevant =
        (msg.sender === activeUserId && msg.receiver === user?._id) ||
        (msg.sender === user?._id && msg.receiver === activeUserId);

      if (isRelevant) {
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.some((m) => m._id === msg._id)) return prev;
          return [...prev, msg];
        });
      }

      // Refresh conversation list to update last message
      fetchConversations();
    };

    const handleTyping = (typingUserId) => {
      if (typingUserId === activeUserId) setIsTyping(true);
    };

    const handleStopTyping = (typingUserId) => {
      if (typingUserId === activeUserId) setIsTyping(false);
    };

    socket.on('receive_message', handleReceive);
    socket.on('user_typing', handleTyping);
    socket.on('user_stop_typing', handleStopTyping);

    return () => {
      socket.off('receive_message', handleReceive);
      socket.off('user_typing', handleTyping);
      socket.off('user_stop_typing', handleStopTyping);
    };
  }, [socket, activeUserId, user, fetchConversations]);

  // Send a message
  const handleSend = async (e) => {
    e?.preventDefault();
    if (!text.trim() || !activeUserId || sending) return;

    const msgText = text.trim();
    setText('');
    setSending(true);

    // Optimistic update
    const tempId = `temp-${Date.now()}`;
    const optimistic = {
      _id: tempId,
      sender: { _id: user._id, name: user.name, avatar: user.avatar },
      receiver: { _id: activeUserId },
      text: msgText,
      createdAt: new Date().toISOString(),
      read: false,
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const { data } = await api.post('/messages', {
        receiverId: activeUserId,
        text: msgText,
      });

      const savedMessage = data.data;

      // Replace optimistic with real
      setMessages((prev) =>
        prev.map((m) => (m._id === tempId ? savedMessage : m))
      );

      // Emit via socket for real-time delivery
      if (socket) {
        socket.emit('send_message', {
          ...savedMessage,
          sender: user._id,
          receiver: activeUserId,
        });
      }

      fetchConversations();
    } catch (err) {
      // Remove optimistic on error
      setMessages((prev) => prev.filter((m) => m._id !== tempId));
      toast.error('Failed to send message');
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  // Typing indicator
  const handleTypingInput = (e) => {
    setText(e.target.value);
    if (socket && user && activeUserId) {
      socket.emit('typing', { userId: user._id, otherUserId: activeUserId });
      clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        socket.emit('stop_typing', { userId: user._id, otherUserId: activeUserId });
      }, 1500);
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.user?.name?.toLowerCase().includes(convSearch.toLowerCase())
  );

  return (
    <div className="h-[calc(100vh-4rem)] flex bg-gray-50 overflow-hidden">
      {/* ── Sidebar (Conversation List) ── */}
      <div
        className={`${
          showMobileChat ? 'hidden md:flex' : 'flex'
        } md:flex flex-col w-full md:w-80 lg:w-96 bg-white border-r border-gray-100 shrink-0`}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900 mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={convSearch}
              onChange={(e) => setConvSearch(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-gray-50 border border-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent transition-all"
            />
          </div>
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto p-2">
          {loadingConvs ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="w-6 h-6 animate-spin text-primary-400" />
            </div>
          ) : filteredConversations.length > 0 ? (
            <div className="space-y-1">
              {filteredConversations.map((conv) => (
                <ConvItem
                  key={conv._id}
                  conv={conv}
                  isActive={activeUserId === conv._id || activeUserId === conv.user?._id}
                  isOnline={isUserOnline(conv._id)}
                  onClick={() => selectConversation(conv._id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-center px-6">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-3">
                <MessageCircle className="w-7 h-7 text-gray-300" />
              </div>
              <p className="text-sm font-medium text-gray-500">No conversations yet</p>
              <p className="text-xs text-gray-400 mt-1">
                Accept a request to start chatting
              </p>
              <Link to="/requests" className="mt-4 text-xs font-semibold text-primary-500 hover:underline">
                View Requests →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* ── Chat Window ── */}
      <div
        className={`${
          showMobileChat ? 'flex' : 'hidden md:flex'
        } flex-1 flex-col overflow-hidden`}
      >
        {activeUserId && activeUser ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-3.5 flex items-center gap-4 shadow-sm">
              {/* Mobile back */}
              <button
                className="md:hidden p-1.5 -ml-1 text-gray-500 hover:text-gray-800 hover:bg-gray-100 rounded-lg transition-colors"
                onClick={() => setShowMobileChat(false)}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Avatar & User */}
              <div className="relative shrink-0">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white font-bold shadow-md">
                  {activeUser.name?.charAt(0)?.toUpperCase()}
                </div>
                {isUserOnline(activeUserId) && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full border-2 border-white" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-gray-900 text-base leading-tight">
                  {activeUser.name}
                </h3>
                <p className="text-xs text-gray-400">
                  {isTyping ? (
                    <span className="text-primary-500 font-medium">typing...</span>
                  ) : isUserOnline(activeUserId) ? (
                    <span className="text-green-500">● Online</span>
                  ) : (
                    'Offline'
                  )}
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <Link
                  to="/sessions"
                  title="View sessions"
                  className="p-2 rounded-lg text-gray-400 hover:text-primary-500 hover:bg-primary-50 transition-colors"
                >
                  <Video className="w-5 h-5" />
                </Link>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-3 bg-gray-50">
              {loadingMessages ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-6 h-6 animate-spin text-primary-400" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center mb-4">
                    <MessageCircle className="w-10 h-10 text-primary-400" />
                  </div>
                  <p className="text-gray-600 font-semibold">Start the conversation!</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Send a message to {activeUser.name}
                  </p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {messages.map((msg, idx) => {
                    const isMine =
                      msg.sender?._id === user?._id ||
                      msg.sender === user?._id;
                    const prevMsg = messages[idx - 1];
                    const showAvatar =
                      !prevMsg ||
                      prevMsg.sender?._id !== msg.sender?._id ||
                      prevMsg.sender !== msg.sender?._id;

                    return (
                      <motion.div
                        key={msg._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.15 }}
                      >
                        <MessageBubble
                          message={msg}
                          isMine={isMine}
                          showAvatar={showAvatar}
                        />
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}

              {/* Typing indicator */}
              <AnimatePresence>
                {isTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="flex items-center gap-2"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-xs font-bold">
                      {activeUser.name?.charAt(0)?.toUpperCase()}
                    </div>
                    <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
                      <div className="flex gap-1">
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                        <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-white border-t border-gray-100 px-4 sm:px-6 py-4">
              <form
                onSubmit={handleSend}
                className="flex items-center gap-3"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={text}
                  onChange={handleTypingInput}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder={`Message ${activeUser.name}...`}
                  className="flex-1 px-5 py-3 rounded-2xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300 focus:border-transparent transition-all bg-gray-50 placeholder:text-gray-400"
                  autoFocus
                />
                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  className="w-12 h-12 shrink-0 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 text-white flex items-center justify-center shadow-lg shadow-primary-500/30 hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sending ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Send className="w-5 h-5" />
                  )}
                </button>
              </form>
              <p className="text-xs text-gray-400 mt-2 text-center">
                Press Enter to send · Conversations are end-to-end
              </p>
            </div>
          </>
        ) : (
          /* Empty state - no conversation selected */
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="w-28 h-28 rounded-3xl bg-gradient-to-br from-primary-100 to-secondary-100 flex items-center justify-center mb-6 shadow-xl shadow-primary-500/10"
            >
              <MessageCircle className="w-14 h-14 text-primary-400" />
            </motion.div>
            <h3 className="text-2xl font-bold text-gray-800">Your Messages</h3>
            <p className="text-gray-500 mt-2 max-w-sm">
              Select a conversation from the list or start a new one by connecting
              with skill partners.
            </p>
            <Link to="/explore" className="mt-6 btn-primary text-sm !py-3 !px-6">
              Find Skill Partners
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Messages;
