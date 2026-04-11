import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Mic,
  History,
  Crown,
  ChevronDown,
  Sparkles,
  LayoutDashboard,
  Menu,
  X,
  LogOut,
  User,
  Settings
} from 'lucide-react';

const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  // Handle Scroll Effect
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle Click Outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node) &&
        !(event.target as Element).closest('button[aria-label="Toggle menu"]')) {
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close menus on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileOpen(false);
  }, [location]);

  if (location.pathname === '/interview') return null;

  const navLinks = [
    { to: "/", label: "Dashboard" },
    { to: "/voice-chat", label: "Interview" },
    { to: "/reviews", label: "Reviews" },
    { to: "/payment", label: "Pricing" },
    { to: "/resume-analysis", label: "Resume" }
  ];

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 100, damping: 20 }}
        className="sticky top-0 left-0 right-0 z-50 flex justify-center px-4 pt-4 pb-2 pointer-events-none"
      >
        {/* Main Glass Container */}
        <motion.div
          layout
          className={`pointer-events-auto w-full max-w-5xl backdrop-blur-xl border shadow-xl rounded-2xl transition-all duration-300 ease-in-out
            ${isScrolled
              ? 'bg-white/70 dark:bg-slate-900/90 border-slate-200/50 dark:border-slate-700/50 shadow-slate-200/50 py-2.5'
              : 'bg-white/70 dark:bg-slate-900/70 border-white/20 dark:border-white/10 shadow-black/10 py-3'
            }`}
        >
          <div className="flex justify-between items-center px-4">

            {/* 1. Logo Section */}
            <Link to="/" className="flex items-center space-x-2 group shrink-0 relative z-10">
              <div className="w-11 h-11 rounded-xl overflow-hidden bg-transparent dark:bg-slate-800 flex items-center justify-center">
                <img
                  src="/logo2 (1).png"
                  alt="Prepify Icon"
                  className="w-full h-full object-cover" // scale-150 zooms into the central icon part of your square image
                />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-lg text-slate-800 dark:text-white leading-none tracking-tight">
                  PrepifyX
                </span>

              </div>
            </Link>

            {/* 2. Desktop Navigation with Magic Motion */}
            {user && (
              <div className="hidden md:flex items-center space-x-1 relative z-10">
                {navLinks.map((link) => {
                  // const Icon = link.icon;
                  const isActive = location.pathname === link.to;
                  return (
                    <Link
                      key={link.to}
                      to={link.to}
                      className={`relative flex items-center space-x-1.5 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200
                        ${isActive ? 'text-blue-600 dark:text-blue-400' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'}
                      `}
                    >
                      {isActive && (
                        <motion.div
                          layoutId="activeTab"
                          className="absolute inset-0 bg-blue-50 dark:bg-blue-500/15 rounded-full"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                        />
                      )}
                      {/* <Icon className={`w-4 h-4 relative z-10 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} /> */}
                      <span className="relative z-10">{link.label}</span>
                    </Link>
                  );
                })}
              </div>
            )}

            {/* 3. Right Section */}
            <div className="flex items-center space-x-3 relative z-10">
              {user ? (
                <>
                  {/* Profile Dropdown */}
                  <div className="relative" ref={profileRef}>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setIsProfileOpen(!isProfileOpen)}
                      className="flex items-center space-x-2 p-1 rounded-full border border-transparent hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shadow-md shadow-blue-500/20 ring-2 ring-white dark:ring-slate-900">
                        {user.user_metadata?.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <motion.div
                        animate={{ rotate: isProfileOpen ? 180 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="hidden sm:block"
                      >
                        <ChevronDown className="w-4 h-4 text-slate-400" />
                      </motion.div>
                    </motion.button>

                    <AnimatePresence>
                      {isProfileOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 10, scale: 0.95 }}
                          transition={{ duration: 0.2 }}
                          className="absolute right-0 top-full mt-3 w-64 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden origin-top-right ring-1 ring-black/5"
                        >
                          <div className="px-5 py-4 bg-gradient-to-br from-slate-50 to-white dark:from-slate-800/50 dark:to-slate-900 border-b border-slate-100 dark:border-slate-700">
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-wider mb-1">Signed in as</p>
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user.email}</p>
                          </div>

                          <div className="p-2 space-y-1">
                            <Link to="/profile" className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors">
                              <User className="w-4 h-4 text-slate-400" />
                              <span>Your Profile</span>
                            </Link>
                            <Link to="/settings" className="flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors">
                              <Settings className="w-4 h-4 text-slate-400" />
                              <span>Settings</span>
                            </Link>
                            <div className="h-px bg-slate-100 dark:bg-slate-800 my-1" />
                            <button
                              onClick={logout}
                              className="w-full flex items-center space-x-3 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-colors group"
                            >
                              <LogOut className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                              <span>Sign Out</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Mobile Menu Toggle */}
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    aria-label="Toggle menu"
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                    className="md:hidden p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 rounded-xl transition-colors"
                  >
                    {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                  </motion.button>
                </>
              ) : (
                <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-600">
                  <button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="hover:text-blue-600 transition-colors">Platform</button>
                  <button onClick={() => navigate('/payment')} className="hover:text-blue-600 transition-colors">Pricing</button>
                  <div className="h-4 w-px bg-slate-300" />
                  <button onClick={() => navigate('/login')} className="text-slate-900 hover:text-blue-600 transition-colors">Log in</button>
                  <button onClick={() => navigate('/login')} className="h-10 px-6 rounded-xl bg-slate-900 text-white hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20 hover:shadow-xl hover:-translate-y-0.5">Start Practice</button>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.nav>


      {/* Mobile Menu Dropdown */}
      <AnimatePresence>
        {isMobileMenuOpen && user && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
            />
            {/* Menu */}
            <motion.div
              ref={mobileMenuRef}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="fixed top-24 left-4 right-4 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700 md:hidden overflow-hidden"
            >
              <div className="p-2 grid gap-1">
                {navLinks.map((link, index) => {
                  // const Icon = link.icon;
                  const isActive = location.pathname === link.to;
                  return (
                    <motion.div
                      key={link.to}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Link
                        to={link.to}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`flex items-center space-x-3 px-4 py-3.5 rounded-xl transition-all duration-200
                          ${isActive
                            ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400 font-semibold shadow-sm'
                            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                      >
                        {/* <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-2'}`} /> */}
                        <span>{link.label}</span>
                        {isActive && <motion.div layoutId="mobile-indicator" className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600" />}
                      </Link>
                    </motion.div>
                  );
                })}
              </div>
              <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <button
                  onClick={logout}
                  className="w-full flex items-center justify-center space-x-2 px-4 py-3 text-sm font-medium text-red-600 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-xl transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            </motion.div>
          </>
        )}
        {isMobileMenuOpen && !user && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden"
            />
            {/* Logged Out Menu */}
            <motion.div
              ref={mobileMenuRef}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              transition={{ type: "spring", duration: 0.4 }}
              className="fixed top-24 left-4 right-4 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 dark:border-slate-700 md:hidden overflow-hidden"
            >
              <div className="p-4 flex flex-col gap-4">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="flex items-center space-x-3 px-4 py-3.5 rounded-xl font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 w-full"
                >
                  Platform
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/payment');
                  }}
                  className="flex items-center space-x-3 px-4 py-3.5 rounded-xl font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 w-full"
                >
                  Pricing
                </button>
                <div className="h-px w-full bg-slate-200 dark:bg-slate-700 my-2" />
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/login');
                  }}
                  className="flex items-center justify-center space-x-3 px-4 py-3.5 rounded-xl font-semibold bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white w-full"
                >
                  Log in
                </button>
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    navigate('/login');
                  }}
                  className="flex items-center justify-center space-x-3 px-4 py-3.5 rounded-xl font-semibold bg-blue-600 text-white w-full"
                >
                  Start Practice
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navigation;