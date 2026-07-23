import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector } from 'react-redux';
import * as HiIcons from "react-icons/hi2";
import { useTranslation } from '../context/LanguageContext';

export default function DashboardLayout({ role, menuItems }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const currentUser = useSelector((state) => state.user.currentUser);
  const { t } = useTranslation();

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth <= 768);
      if (window.innerWidth > 768) setSidebarOpen(true);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = '/';
  };

  return (
    <div className="flex h-screen bg-bg-main overflow-hidden font-sans">
      
      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-20"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar with slide-in animation */}
      <motion.aside 
        initial={isMobile ? { x: -300 } : { x: 0 }} 
        animate={{ x: sidebarOpen ? 0 : -300 }} 
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed md:relative w-72 h-full bg-slate-900 text-white flex flex-col justify-between shadow-2xl z-30"
      >
        <div>
          <div className="h-20 flex items-center justify-between px-6 border-b border-white/10">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 flex items-center justify-center bg-linear-to-br from-teal-400 to-purple-600 rounded">
                <span className="font-bold">L</span>
              </div>
              <span className="text-xl font-bold tracking-tight">
                Learn<span className="text-teal-400">ify</span>
              </span>
            </Link>
            <button className="md:hidden text-gray-400 hover:text-white" onClick={() => setSidebarOpen(false)}>
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div className="px-6 py-4">
            <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-4">
              {role} Panel
            </p>
            <nav className="flex flex-col gap-2">
              {menuItems.map((item, idx) => {
                const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
                return (
                  <Link 
                    key={idx} 
                    to={item.path} 
                    onClick={() => {
                      if (window.innerWidth <= 768) setSidebarOpen(false);
                    }}
                    className={`px-4 py-3 rounded-xl transition-all duration-300 flex items-center gap-3 relative overflow-hidden group
                      ${isActive 
                        ? 'text-white font-medium shadow-lg' 
                        : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                  >
                    {isActive && (
                      <motion.div 
                        layoutId="activeTab" 
                        className="absolute inset-0 bg-linear-to-r from-teal-500 to-purple-600 opacity-90"
                        initial={false}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                      />
                    )}
                    <span className="relative z-10">{item.icon}</span>
                    <span className="relative z-10">{t(item.label.toLowerCase().replace(/\s+/g, '_'))}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
        
        <div className="p-6 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white py-3 rounded-xl font-medium transition-all duration-300"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Log Out
          </button>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Top Header */}
        <header className="h-20 bg-card-bg border-b border-border-main px-6 flex items-center justify-between z-10">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden p-2 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          
          <div className="hidden md:flex items-center text-sm text-slate-500 font-medium">
            <Link 
              to={`/${role}/dashboard`} 
              className="capitalize hover:text-teal-600 transition-colors duration-200 flex items-center gap-1.5 group"
            >
              <HiIcons.HiHome className="text-slate-400 group-hover:text-teal-600 transition-colors" />
              {role} Dashboard
            </Link>
            <span className="mx-3 text-slate-300">/</span>
            <span className="text-text-main font-black tracking-tight">
              {menuItems.find(item => location.pathname.includes(item.path))?.label || 'Overview'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-full bg-linear-to-r from-teal-400 to-purple-500 p-[2px]">
              <div className="w-full h-full rounded-full bg-bg-main flex items-center justify-center text-text-main font-bold overflow-hidden">
                {(currentUser?.avatar || currentUser?.profilePicture) ? (
                  <img src={currentUser.avatar || currentUser.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  role.charAt(0).toUpperCase()
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Outlet Area */}
        <main className="flex-1 overflow-y-auto p-2 md:p-8 relative">
          <AnimatePresence mode="wait">
            <motion.div
               key={location.pathname}
               initial={{ opacity: 0, y: 15 }}
               animate={{ opacity: 1, y: 0 }}
               exit={{ opacity: 0, y: -15 }}
               transition={{ duration: 0.3, ease: "easeOut" }}
               className="bg-card-bg rounded-2xl shadow-xl border border-border-main p-3 md:p-6 min-h-[calc(100vh-12rem)]"
            >
              <Outlet /> 
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
