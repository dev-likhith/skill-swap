import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/useAuthStore';
import { useSocketStore } from '../../store/useSocketStore';
import { LogOut, Menu, X, Sparkles, MessageCircle, Bell } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const navLinkClass = ({ isActive }) =>
  `relative font-medium text-sm transition-all duration-200 nav-link-animated ${
    isActive ? 'text-primary-600' : 'text-gray-500 hover:text-primary-600'
  }`;

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { unreadCount, clearUnread } = useSocketStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-50 glass-panel border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <motion.div
              whileHover={{ rotate: [0, -10, 10, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
              className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:shadow-primary-500/40 transition-shadow"
            >
              <Sparkles className="w-5 h-5 text-white" />
            </motion.div>
            <span className="text-xl font-bold gradient-text">
              SkillSwap
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {isAuthenticated ? (
              <>
                <NavLink to="/dashboard" className={navLinkClass}>Dashboard</NavLink>
                <NavLink to="/explore" className={navLinkClass}>Explore</NavLink>
                <NavLink to="/requests" className={navLinkClass}>Requests</NavLink>
                <NavLink to="/sessions" className={navLinkClass}>Sessions</NavLink>

                {/* Chat with unread badge */}
                <NavLink
                  to="/chat"
                  onClick={clearUnread}
                  className={({ isActive }) =>
                    `relative font-medium text-sm transition-all duration-200 nav-link-animated ${
                      isActive ? 'text-primary-600' : 'text-gray-500 hover:text-primary-600'
                    }`
                  }
                >
                  <span className="flex items-center gap-1.5">
                    <MessageCircle className="w-4 h-4" />
                    Chat
                  </span>
                  {unreadCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                      className="absolute -top-1.5 -right-2 w-4 h-4 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center shadow animate-glow-pulse"
                    >
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </motion.span>
                  )}
                </NavLink>

                <div className="flex items-center gap-3 ml-2 pl-4 border-l border-gray-200">
                  <NavLink to="/profile" className="flex items-center gap-2 text-gray-700 hover:text-primary-600 transition-colors group">
                    <motion.div
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-sm font-bold shadow-md group-hover:shadow-lg transition-shadow"
                    >
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </motion.div>
                    <span className="text-sm font-medium hidden lg:block">{user?.name}</span>
                  </NavLink>
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={handleLogout}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </motion.button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-500 hover:text-primary-600 transition-colors font-medium text-sm">
                  Log in
                </Link>
                <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                  <Link to="/register" className="btn-primary text-sm !py-2 !px-5">
                    Get Started
                  </Link>
                </motion.div>
              </>
            )}
          </div>

          {/* Mobile: unread badge + toggle */}
          <div className="md:hidden flex items-center gap-2">
            {isAuthenticated && unreadCount > 0 && (
              <Link to="/chat" onClick={clearUnread} className="relative p-2">
                <MessageCircle className="w-5 h-5 text-gray-600" />
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-primary-500 text-white text-[10px] font-bold flex items-center justify-center"
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </motion.span>
              </Link>
            )}
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="p-2 text-gray-600"
              onClick={() => setMobileOpen(!mobileOpen)}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="md:hidden overflow-hidden bg-white/95 backdrop-blur-xl border-t border-gray-100"
          >
            <motion.div
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ delay: 0.05 }}
              className="px-4 py-4 space-y-1"
            >
              {isAuthenticated ? (
                <>
                  {[
                    { to: '/dashboard', label: 'Dashboard' },
                    { to: '/explore', label: 'Explore' },
                    { to: '/requests', label: 'Requests' },
                    { to: '/sessions', label: 'Sessions' },
                  ].map((item, i) => (
                    <motion.div
                      key={item.to}
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Link to={item.to} onClick={() => setMobileOpen(false)} className="flex items-center px-4 py-2.5 rounded-xl text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-all font-medium">{item.label}</Link>
                    </motion.div>
                  ))}
                  <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.2 }}>
                    <Link
                      to="/chat"
                      onClick={() => { setMobileOpen(false); clearUnread(); }}
                      className="flex items-center justify-between px-4 py-2.5 rounded-xl text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-all font-medium"
                    >
                      <span className="flex items-center gap-2"><MessageCircle className="w-4 h-4" /> Chat</span>
                      {unreadCount > 0 && (
                        <span className="w-5 h-5 rounded-full bg-primary-500 text-white text-xs font-bold flex items-center justify-center">
                          {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                      )}
                    </Link>
                  </motion.div>
                  <hr className="my-2 border-gray-100" />
                  <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.25 }}>
                    <Link to="/profile" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-all font-medium">
                      <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary-400 to-secondary-400 flex items-center justify-center text-white text-xs font-bold">
                        {user?.name?.charAt(0)?.toUpperCase()}
                      </div>
                      Profile
                    </Link>
                  </motion.div>
                  <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.3 }}>
                    <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="w-full text-left px-4 py-2.5 rounded-xl text-red-600 hover:bg-red-50 transition-all font-medium">
                      <span className="flex items-center gap-2"><LogOut className="w-4 h-4" /> Logout</span>
                    </button>
                  </motion.div>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-all font-medium">Log in</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-white bg-gradient-to-r from-primary-500 to-secondary-500 text-center font-semibold shadow-lg shadow-primary-500/20">Get Started</Link>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
