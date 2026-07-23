import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { PLATFORM_NAME } from '../config';
import { useTranslation } from '../context/LanguageContext';

export default function Header() {
  const currentUser = useSelector(state => state.user.currentUser);
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();
  const { t } = useTranslation();

  useEffect(() => {
    // Check localStorage for user
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, [currentUser]);

  const handleLogout = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    window.location.href = '/';
  };

  const getMenuItems = () => {
    const publicMenu = [
      { name: 'Home', path: '/' },
      { name: 'About', path: '/about' },
      { name: 'Courses', path: '/courses' },
      { name: 'Instructors', path: '/teachers' },
      { name: 'Contact', path: '/contact' },
    ];

    if (user && user.role === 'admin') {
      return [
        { name: 'Home', path: '/' },
        { name: 'About', path: '/about' },
      ];
    }

    return publicMenu;
  };

  const menuItems = getMenuItems();

  // Render user section based on login status
  const renderUserSection = () => {
    if (user) {
      let dashboardPath = '/student/dashboard';
      if (user.role === 'admin') dashboardPath = '/admin/dashboard';
      if (user.role === 'instructor') dashboardPath = '/teacher/dashboard';

      return (
        <div className="flex items-center gap-4">
          <Link
            to={dashboardPath}
            className="hover:text-teal-400 font-medium transition-colors duration-300"
          >
            {t('dashboard')}
          </Link>
          <Link to={user.role === 'admin' ? '/admin/settings' : user.role === 'instructor' ? '/teacher/settings' : '/student/settings'} className="group">
            <div className="w-10 h-10 rounded-full bg-linear-to-r from-teal-400 to-purple-500 p-[2px] transition-transform group-hover:scale-110">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-white font-bold overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  user.username.charAt(0).toUpperCase()
                )}
              </div>
            </div>
          </Link>
          <button
            onClick={handleLogout}
            className="bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white px-4 py-2 rounded-full font-semibold transition-all duration-300"
          >
            {t('logout')}
          </button>
        </div>
      );
    }

    // Not logged in - show simple Login/Signup with animations
    return (
      <div className="flex items-center gap-4 hidden md:flex">
        <Link to="/signin" className="hover:text-teal-400 font-medium transition-colors duration-300">
          Login
        </Link>
        <Link
          to="/signup"
          className="bg-linear-to-r from-teal-500 to-purple-600 shadow-md hover:shadow-lg hover:shadow-purple-500/30 text-white px-6 py-2 rounded-full font-semibold transition-all duration-300 hover:scale-105"
        >
          Register
        </Link>
      </div>
    );
  };

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
      className="bg-header-bg backdrop-blur-md text-header-text shadow-xl sticky top-0 z-50 border-b border-border-main"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between h-20 items-center">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 bg-linear-to-br from-teal-400 to-purple-600 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
            <span className="font-bold text-xl">{PLATFORM_NAME.charAt(0)}</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight">
            <span className="text-header-text">{PLATFORM_NAME.slice(0, -3)}</span>
            <span className="bg-clip-text text-transparent bg-linear-to-r from-teal-400 to-purple-400">{PLATFORM_NAME.slice(-3)}</span>
          </h1>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden md:flex space-x-8 items-center">
          {menuItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="text-header-text/70 hover:text-teal-400 font-medium transition-colors duration-300 relative group"
            >
              {item.name}
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-teal-400 transition-all duration-300  group-hover:w-full"></span>
            </Link>
          ))}

          <div className="w-px h-6 bg-gray-700 mx-2"></div>

          {renderUserSection()}
        </div>

        {/* Mobile menu toggle */}
        <button
          className="md:hidden text-header-text p-2 rounded-md hover:bg-header-text/10 transition-colors"
          onClick={() => setIsOpen(!isOpen)}
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={isOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
          </svg>
        </button>
      </div>

      {/* Mobile Menu Dropdown with Framer Motion */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden bg-card-bg border-b border-border-main overflow-hidden"
          >
            <div className="px-4 pt-2 pb-6 space-y-2 flex flex-col">
              {menuItems.map((item) => (
                <Link
                  key={item.name}
                  to={item.path}
                  className="block px-3 py-3 text-base font-medium text-gray-300 hover:text-white hover:bg-slate-700 rounded-md transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  {item.name}
                </Link>
              ))}

              {!user && (
                <div className="mt-4 pt-4 border-t border-gray-700 flex flex-col gap-3">
                  <Link
                    to="/signin"
                    className="block text-center px-3 py-3 text-base font-medium text-white hover:bg-slate-700 rounded-md transition-colors"
                    onClick={() => setIsOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="block text-center px-3 py-3 text-base font-medium bg-linear-to-r from-teal-500 to-purple-600 text-white rounded-md shadow-md"
                    onClick={() => setIsOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
